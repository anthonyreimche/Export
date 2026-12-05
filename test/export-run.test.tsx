// The panel's export run over the fake API: which photos it exports, the
// delivery choices and the folder picker, the settings it hands to core's
// exportPhotos, what it shows when the run ends, and the sections extensions
// contribute (export processors, filename templates).

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExportPanel } from "../src/ExportPanel";
import { React, initRuntime } from "../src/rt";
import type { AppSettings, CatalogPhoto, ExportResult, RegistryState } from "../src/safelight";
import { RESULT, fakeApi, fakeDir, photo, type Rig } from "./support/fake-api";

afterEach(cleanup);

const A = photo("a");
const B = photo("b");
const C = photo("c");

function mount(
  opts: { photos?: CatalogPhoto[]; selected?: string[]; active?: string | null; prefs?: Partial<AppSettings> } = {},
): Rig {
  const rig = fakeApi({ photos: [A, B, C], ...opts });
  initRuntime(rig.api);
  render(<ExportPanel />);
  return rig;
}

const button = (name: string) => screen.getByRole("button", { name });
const exportButton = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Export( \d+)?$/ });
const status = () => screen.getByRole("status").textContent;

async function runExport() {
  await act(async () => {
    fireEvent.click(exportButton());
  });
}

describe("what the panel exports", () => {
  it("asks for a selection while there is none", () => {
    mount();
    expect(screen.getByText("Select one or more photos in the Library to export.")).not.toBeNull();
    expect(exportButton().textContent).toBe("Export");
    expect(exportButton().disabled).toBe(true);
  });

  it("exports the selection, in catalogue order", async () => {
    const rig = mount({ selected: ["c", "a"] });
    expect(screen.getByText("2 photos ready as JPEG.")).not.toBeNull();
    expect(exportButton().textContent).toBe("Export 2");

    rig.pickQueue.push(fakeDir("Out"));
    await runExport();
    expect(rig.exports.map((e) => e.photos)).toEqual([[A, C]]);
  });

  it("counts only the photos whose original is there, naming the missing ones in a tooltip", async () => {
    const gone = { ...photo("d"), filename: "DSC_1.NEF", missing: true as const };
    const rig = mount({ photos: [A, B, gone], selected: ["a", "b", "d"] });
    expect(screen.getByText("2 photos ready as JPEG.")).not.toBeNull();
    expect(exportButton().textContent).toBe("Export 2");
    const missing = screen.getByText("1 missing.");
    expect(missing.title).toBe("Originals missing, so not exported: DSC_1.NEF");

    rig.pickQueue.push(fakeDir("Out"));
    await runExport();
    expect(rig.exports.map((e) => e.photos)).toEqual([[A, B, gone]]);
  });

  it("can't export a selection whose originals are all missing", () => {
    mount({ photos: [{ ...photo("d"), missing: true }], selected: ["d"] });
    expect(screen.getByText("No photo ready: the selected photo's original is missing.")).not.toBeNull();
    expect(exportButton().textContent).toBe("Export");
    expect(exportButton().disabled).toBe(true);
  });

  it("falls back to the active photo with nothing selected", async () => {
    const rig = mount({ active: "b" });
    expect(screen.getByText("1 photo ready as JPEG.")).not.toBeNull();
    await runExport();
    expect(rig.exports.map((e) => e.photos)).toEqual([[B]]);
  });

  it("follows the selection as it changes", () => {
    const rig = mount({ selected: ["a"] });
    act(() => rig.catalog.setState({ selectedIds: new Set(["a", "b", "c"]) }));
    expect(exportButton().textContent).toBe("Export 3");
  });
});

describe("delivery", () => {
  it("offers ZIP, Files and Folder for several photos, Folder first", () => {
    mount({ selected: ["a", "b"] });
    expect(button("Folder").title).toBe("A folder picker opens on export.");
    expect(button("ZIP").title).toBe("All photos in a single ZIP download.");
    expect(button("Files").title).toBe("One download prompt per photo.");
    expect(screen.queryByText("A folder picker will open on export.")).toBeNull();
  });

  it("offers only Files for a single photo", () => {
    mount({ selected: ["a"] });
    expect(screen.queryByRole("button", { name: "ZIP" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Folder" })).toBeNull();
    expect(button("Files").title).toBe("One download prompt per photo.");
  });

  it("opens the folder picker on export and sends the files into the folder picked", async () => {
    const rig = mount({ selected: ["a", "b"] });
    const out = fakeDir("Out");
    rig.pickQueue.push(out);
    await runExport();

    expect(rig.picks).toEqual(["safelight-export"]);
    expect(rig.exports[0].destDir).toBe(out);
    expect(rig.exports[0].settings).toMatchObject({ delivery: "folder", bundle: false });
    expect(screen.getByText("Out")).not.toBeNull();
  });

  it("exports nothing when the folder picker is cancelled", async () => {
    const rig = mount({ selected: ["a", "b"] });
    await runExport();
    expect(rig.picks).toHaveLength(1);
    expect(rig.exports).toEqual([]);
  });

  it("keeps the picked folder for the next export, and changes it from the note", async () => {
    const rig = mount({ selected: ["a", "b"] });
    rig.pickQueue.push(fakeDir("Out"));
    await runExport();
    await runExport();
    expect(rig.picks).toHaveLength(1);

    rig.pickQueue.push(fakeDir("Elsewhere"));
    await act(async () => {
      fireEvent.click(button("Change..."));
    });
    expect(screen.getByText("Elsewhere")).not.toBeNull();
    await runExport();
    expect(rig.exports[2].destDir?.name).toBe("Elsewhere");
  });

  it("sends a ZIP as one bundle, with no folder", async () => {
    const rig = mount({ selected: ["a", "b"] });
    fireEvent.click(button("ZIP"));
    await runExport();
    expect(rig.picks).toEqual([]);
    expect(rig.exports[0].destDir).toBeUndefined();
    expect(rig.exports[0].settings).toMatchObject({ delivery: "zip", bundle: true });
  });
});

describe("the settings an export runs with", () => {
  it("takes the Preferences defaults, quality as 0..1, and the metadata opt-ins", async () => {
    const rig = mount({
      active: "a",
      prefs: {
        exportQuality: 80,
        exportLongEdge: 2048,
        exportColorSpace: "display-p3",
        exportIncludeMetadata: true,
        exportIncludeLocation: true,
      },
    });
    await runExport();
    expect(rig.exports[0].settings).toEqual({
      format: "image/jpeg",
      tiffBitDepth: 16,
      pngBitDepth: 8,
      quality: 0.8,
      longEdge: 2048,
      bundle: false,
      delivery: "files",
      colorSpace: "display-p3",
      processorSettings: {},
      filenameTemplateId: undefined,
      sharpenAmount: 0,
      sharpenRadius: 1,
      includeMetadata: true,
      includeLocation: true,
    });
  });

  it("takes the panel's own choices", async () => {
    const rig = mount({ active: "a" });
    fireEvent.click(button("TIFF"));
    fireEvent.click(button("8-bit"));
    fireEvent.click(button("2048 px"));
    fireEvent.click(button("Output Sharpening"));
    fireEvent.change(screen.getByRole("slider", { name: "Amount" }), { target: { value: "40" } });
    await runExport();
    expect(rig.exports[0].settings).toMatchObject({
      format: "image/tiff",
      tiffBitDepth: 8,
      longEdge: 2048,
      sharpenAmount: 40,
    });
  });

  it("hides Quality for the lossless formats", () => {
    mount();
    expect(screen.queryByRole("button", { name: "Quality" })).not.toBeNull();
    fireEvent.click(button("PNG"));
    expect(screen.queryByRole("button", { name: "Quality" })).toBeNull();
  });

  it("says in the summary's tooltip what the Preferences let through, with no Privacy section", () => {
    const rig = mount();
    const summary = () => screen.getByText("Select one or more photos in the Library to export.");
    const local = " Everything is rendered locally; nothing leaves your device.";
    expect(screen.queryByRole("button", { name: "Privacy" })).toBeNull();
    expect(summary().title).toBe(
      "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences ▸ Export." + local,
    );
    act(() => rig.settings.setState({ exportIncludeMetadata: true }));
    expect(summary().title).toBe(
      "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences ▸ Export." +
        local,
    );
    act(() => rig.settings.setState({ exportIncludeLocation: true }));
    expect(summary().title).toBe(
      "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences ▸ Export." + local,
    );
  });
});

describe("the end of a run", () => {
  it("shows progress while it runs and the status line after", async () => {
    const rig = mount({ selected: ["a", "b"] });
    fireEvent.click(button("Files"));
    let finish: (r: ExportResult) => void = () => {};
    rig.nextExport.pending = new Promise((resolve) => (finish = resolve));
    await runExport();
    expect(exportButton).toThrow();
    expect(button("Exporting 0/2...").hasAttribute("disabled")).toBe(true);
    act(() => rig.exports[0].onProgress?.({ done: 1, total: 2, filename: "a.RAF" }));
    expect(button("Exporting 1/2...")).not.toBeNull();

    await act(async () => finish({ ...RESULT, exported: 1, failed: ["b.RAF"], failures: [{ filename: "b.RAF", reason: "The original isn't available." }] }));
    expect(status()).toBe("described: 1 exported, 1 failed");
    expect(screen.getByRole("listitem").textContent).toBe("b.RAF: The original isn't available.");
    expect(exportButton().textContent).toBe("Export 2");
  });

  it("cancels a run from its Cancel button and says how many it exported", async () => {
    const rig = mount({ selected: ["a", "b", "c"] });
    fireEvent.click(button("Files"));
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    let finish: (r: ExportResult) => void = () => {};
    rig.nextExport.pending = new Promise((resolve) => (finish = resolve));
    await runExport();

    const signal = rig.exports[0].signal;
    expect(signal?.aborted).toBe(false);
    fireEvent.click(button("Cancel"));
    expect(signal?.aborted).toBe(true);
    expect(button("Cancel").hasAttribute("disabled")).toBe(true);

    await act(async () => finish({ ...RESULT, exported: 1, cancelled: true }));
    expect(status()).toBe("described: 1 exported, 0 failed");
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  });

  it("hands each run a fresh signal", async () => {
    const rig = mount({ active: "a" });
    await runExport();
    await runExport();
    expect(rig.exports[0].signal).toBeInstanceOf(AbortSignal);
    expect(rig.exports[1].signal).not.toBe(rig.exports[0].signal);
    expect(rig.exports[1].signal?.aborted).toBe(false);
  });

  it("says why a run stopped early and how many it wrote", async () => {
    const rig = mount({ selected: ["a", "b", "c"] });
    fireEvent.click(button("Files"));
    rig.nextExport.result = { ...RESULT, exported: 2, failed: ["c.RAF"], stopped: "the disk is full" };
    await runExport();
    expect(status()).toBe("described: 2 exported, 1 failed");
  });

  it("words the result with core's describeResult, not its own copy", async () => {
    const rig = mount({ selected: ["a", "b"] });
    fireEvent.click(button("Files"));
    rig.nextExport.result = { ...RESULT, exported: 2, degradedTo8Bit: 1 };
    await runExport();
    expect(status()).toBe("described: 2 exported, 0 failed");
  });

  it("says why when the export throws", async () => {
    const rig = mount({ active: "a" });
    rig.nextExport.error = new Error("WebGL is unavailable");
    await runExport();
    expect(status()).toBe("Export failed: WebGL is unavailable");
  });

  it("offers Open Folder after a desktop folder export, revealing that path", async () => {
    const rig = mount({ selected: ["a", "b"] });
    rig.pickQueue.push(fakeDir("Out", "D:\\Photos\\Out"));
    await runExport();
    await act(async () => {
      fireEvent.click(button("Open Folder"));
    });
    expect(rig.reveals).toEqual(["D:\\Photos\\Out"]);
  });

  it("offers no Open Folder where the folder has no path, or nothing landed", async () => {
    const rig = mount({ selected: ["a", "b"] });
    rig.pickQueue.push(fakeDir("Out"));
    await runExport();
    expect(screen.queryByRole("button", { name: "Open Folder" })).toBeNull();

    cleanup();
    const rig2 = mount({ selected: ["a", "b"] });
    rig2.pickQueue.push(fakeDir("Out", "D:\\Out"));
    rig2.nextExport.result = { ...RESULT, exported: 0, failed: ["a.RAF", "b.RAF"] };
    await runExport();
    expect(screen.queryByRole("button", { name: "Open Folder" })).toBeNull();
    expect(rig.reveals).toEqual([]);
  });
});

describe("presets", () => {
  it("deletes a preset through the app settings", () => {
    const keep = { name: "Keep", format: "image/png" as const, quality: 90, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: 0, sharpenRadius: 1 };
    const drop = { ...keep, name: "Drop" };
    const rig = mount({ prefs: { exportPresets: [keep, drop] } });
    fireEvent.click(screen.getAllByTitle("Delete preset")[1]);
    expect(rig.updates).toEqual([{ exportPresets: [keep] }]);
    expect(screen.queryByRole("button", { name: "Drop" })).toBeNull();
  });

  it("replaces a preset saved under the same name", () => {
    const old = { name: "Web", format: "image/png" as const, quality: 90, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: 0, sharpenRadius: 1 };
    const rig = mount({ prefs: { exportPresets: [old] } });
    fireEvent.click(button("Save..."));
    const name = screen.getByRole("textbox", { name: "Export preset name" });
    expect(button("Save").hasAttribute("disabled")).toBe(true);
    fireEvent.change(name, { target: { value: "  Web " } });
    fireEvent.click(button("Save"));
    expect(rig.settings.getState().exportPresets).toEqual([
      { ...old, format: "image/jpeg", tiffBitDepth: 16, pngBitDepth: 8 },
    ]);
    expect(button("Save...")).not.toBeNull();
  });

  it("closes the name field from its ✕ without saving, and starts empty next time", () => {
    const rig = mount();
    fireEvent.click(button("Save..."));
    fireEvent.change(screen.getByRole("textbox", { name: "Export preset name" }), { target: { value: "Web" } });
    fireEvent.click(screen.getByTitle("Cancel"));
    expect(screen.queryByRole("textbox", { name: "Export preset name" })).toBeNull();
    expect(rig.updates).toEqual([]);
    fireEvent.click(button("Save..."));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Export preset name" }).value).toBe("");
  });

  it("closes the name field on Escape without saving", () => {
    const rig = mount();
    fireEvent.click(button("Save..."));
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Export preset name" }), { key: "Escape" });
    expect(button("Save...")).not.toBeNull();
    expect(rig.updates).toEqual([]);
  });
});

describe("what extensions contribute", () => {
  const processors: RegistryState["exportProcessors"] = {
    "ext.mark": {
      id: "ext.mark",
      label: "Watermark",
      extensionId: "ext",
      order: 1,
      settings: [
        { key: "text", label: "Text", type: "string", default: "©", placeholder: "Your name" },
        { key: "enabled", label: "Enabled", type: "boolean", default: false },
        { key: "corner", label: "Corner", type: "select", default: "br", options: [{ value: "br", label: "Bottom right" }, { value: "tl", label: "Top left" }] },
        { key: "size", label: "Size", type: "number", default: 10, min: 1, max: 50 },
      ],
    },
    "ext.first": { id: "ext.first", label: "Runs First", extensionId: "ext", order: 0 },
  };

  it("gives each export processor a section, in run order, enabled toggle first", () => {
    const rig = mount({ active: "a" });
    act(() => rig.registry.setState({ exportProcessors: processors }));
    const titles = screen.getAllByRole("button", { expanded: false }).map((b) => b.textContent);
    expect(titles.indexOf("Runs First")).toBeLessThan(titles.indexOf("Watermark"));

    fireEvent.click(button("Runs First"));
    expect(screen.getByText("No settings.")).not.toBeNull();

    fireEvent.click(button("Watermark"));
    const section = screen.getByRole("region", { name: "Watermark" });
    expect(within(section).getByRole("switch", { name: "Enabled" })).not.toBeNull();
    expect(section.textContent).toMatch(/^Watermark.*Enabled.*Text.*Corner/);
    expect(screen.getByRole("slider", { name: "Size" })).not.toBeNull();
  });

  it("sends the processor fields the person set", async () => {
    const rig = mount({ active: "a" });
    act(() => rig.registry.setState({ exportProcessors: processors }));
    fireEvent.click(button("Watermark"));
    fireEvent.click(screen.getByRole("switch", { name: "Enabled" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Text" }), { target: { value: "AR" } });
    fireEvent.click(button("Top left"));
    fireEvent.change(screen.getByRole("slider", { name: "Size" }), { target: { value: "20" } });
    expect(button("Top left").getAttribute("aria-pressed")).toBe("true");
    expect(button("Bottom right").getAttribute("aria-pressed")).toBe("false");

    await runExport();
    expect(rig.exports[0].settings.processorSettings).toEqual({
      "ext.mark": { enabled: true, text: "AR", corner: "tl", size: 20 },
    });
  });

  it("offers the filename templates, showing the one picked, and forgets it when it goes", async () => {
    const rig = mount({ active: "a" });
    expect(screen.queryByRole("button", { name: "Filename" })).toBeNull();
    act(() =>
      rig.registry.setState({
        filenameTemplates: { "ext.date": { id: "ext.date", label: "By date", template: "{year}-{month}-{filename}", extensionId: "ext" } },
      }),
    );
    fireEvent.click(button("Filename"));
    fireEvent.click(button("By date"));
    expect(button("By date").title).toBe("{year}-{month}-{filename}");
    await runExport();
    expect(rig.exports[0].settings.filenameTemplateId).toBe("ext.date");

    act(() => rig.registry.setState({ filenameTemplates: {} }));
    await runExport();
    expect(rig.exports[1].settings.filenameTemplateId).toBeUndefined();
  });
});

describe("Preferences changed while the panel is open", () => {
  it("exports in the colour space Preferences now set, and warns about 8 bits", async () => {
    const rig = mount({ active: "a" });
    act(() => rig.settings.setState({ exportColorSpace: "prophoto-rgb" }));
    expect(screen.queryByText("ProPhoto at 8 bits can band in smooth gradients.")).not.toBeNull();
    await runExport();
    expect(rig.exports[0].settings.colorSpace).toBe("prophoto-rgb");
  });

  it("takes each changed export default", async () => {
    const rig = mount({ active: "a" });
    act(() =>
      rig.settings.setState({
        exportFormat: "image/png",
        exportQuality: 70,
        exportLongEdge: 2048,
        exportTiffBitDepth: 8,
        exportPngBitDepth: 16,
      }),
    );
    await runExport();
    expect(rig.exports[0].settings).toMatchObject({
      format: "image/png",
      quality: 0.7,
      longEdge: 2048,
      tiffBitDepth: 8,
      pngBitDepth: 16,
    });
  });

  it("keeps the panel's own choice when a different Preference changes", async () => {
    const rig = mount({ active: "a" });
    fireEvent.click(button("PNG"));
    act(() => rig.settings.setState({ exportQuality: 70 }));
    await runExport();
    expect(rig.exports[0].settings.format).toBe("image/png");
  });
});

describe("the Quality slider", () => {
  const qualityBox = () => screen.getByRole("textbox", { name: "Quality value" });

  it("is named Quality", () => {
    mount({ active: "a" });
    expect(screen.getByRole("slider", { name: "Quality" })).not.toBeNull();
  });

  it("clamps a typed quality to 1..100", async () => {
    const rig = mount({ active: "a" });
    fireEvent.change(qualityBox(), { target: { value: "150" } });
    expect((qualityBox() as HTMLInputElement).value).toBe("100");
    await runExport();
    fireEvent.change(qualityBox(), { target: { value: "-20" } });
    expect((qualityBox() as HTMLInputElement).value).toBe("1");
    await runExport();
    expect(rig.exports.map((e) => e.settings.quality)).toEqual([1, 0.01]);
  });

  it("ignores a value box that isn't a number", async () => {
    const rig = mount({ active: "a", prefs: { exportQuality: 80 } });
    fireEvent.change(qualityBox(), { target: { value: "abc" } });
    await runExport();
    expect(rig.exports[0].settings.quality).toBe(0.8);
  });

  it("clamps an out-of-range quality from Preferences or a preset", async () => {
    const preset = { name: "Hot", format: "image/jpeg" as const, quality: -5, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: 0, sharpenRadius: 1 };
    const rig = mount({ active: "a", prefs: { exportQuality: 150, exportPresets: [preset] } });
    await runExport();
    fireEvent.click(button("Hot"));
    await runExport();
    expect(rig.exports.map((e) => e.settings.quality)).toEqual([1, 0.01]);
  });
});

// Core blurs by the radius, and a blur of 0px or less does nothing, so a radius
// below the slider's floor silently drops the sharpening. Above the slider's
// top is a stronger, working setting, so it stays.
describe("the Output Sharpening Radius", () => {
  const radiusBox = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Radius value" });
  const openSharpening = () => fireEvent.click(button("Output Sharpening"));

  it("raises a typed radius at or below zero to the slider's floor", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(screen.getByRole("slider", { name: "Amount" }), { target: { value: "150" } });
    fireEvent.change(radiusBox(), { target: { value: "0" } });
    expect(radiusBox().value).toBe("0.3");
    await runExport();
    fireEvent.change(radiusBox(), { target: { value: "-1" } });
    expect(radiusBox().value).toBe("0.3");
    await runExport();
    expect(rig.exports.map((e) => e.settings.sharpenRadius)).toEqual([0.3, 0.3]);
  });

  it("keeps a typed radius above the slider's top", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(radiusBox(), { target: { value: "5" } });
    await runExport();
    expect(rig.exports[0].settings.sharpenRadius).toBe(5);
  });

  it("ignores a value box that isn't a number", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(radiusBox(), { target: { value: "abc" } });
    await runExport();
    expect(rig.exports[0].settings.sharpenRadius).toBe(1);
  });

  it("raises a preset's radius at or below zero to the floor", async () => {
    const preset = { name: "Flat", format: "image/jpeg" as const, quality: 90, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: 150, sharpenRadius: 0 };
    const rig = mount({ active: "a", prefs: { exportPresets: [preset] } });
    fireEvent.click(button("Flat"));
    await runExport();
    expect(rig.exports[0].settings).toMatchObject({ sharpenAmount: 150, sharpenRadius: 0.3 });
  });
});

// Amount 0 means no sharpening, and a negative amount exports the same as 0,
// so the floor is 0. The value box prints the amount raw, so it is snapped to
// the slider's whole-number step. Above the slider's top still sharpens.
describe("the Output Sharpening Amount", () => {
  const amountBox = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Amount value" });
  const openSharpening = () => fireEvent.click(button("Output Sharpening"));

  it("snaps a typed amount to whole numbers", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(amountBox(), { target: { value: "75.6" } });
    expect(amountBox().value).toBe("76");
    await runExport();
    expect(rig.exports[0].settings.sharpenAmount).toBe(76);
  });

  it("raises a typed amount below zero to zero", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(amountBox(), { target: { value: "-10" } });
    expect(amountBox().value).toBe("0");
    await runExport();
    expect(rig.exports[0].settings.sharpenAmount).toBe(0);
  });

  it("keeps a typed amount above the slider's top", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(amountBox(), { target: { value: "200" } });
    await runExport();
    expect(rig.exports[0].settings.sharpenAmount).toBe(200);
  });

  it("ignores a value box that isn't a number", async () => {
    const rig = mount({ active: "a" });
    openSharpening();
    fireEvent.change(amountBox(), { target: { value: "40" } });
    fireEvent.change(amountBox(), { target: { value: "abc" } });
    await runExport();
    expect(rig.exports[0].settings.sharpenAmount).toBe(40);
  });

  it("clamps and snaps a preset's amount", async () => {
    const neg = { name: "Neg", format: "image/jpeg" as const, quality: 90, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: -50, sharpenRadius: 1 };
    const frac = { name: "Frac", format: "image/jpeg" as const, quality: 90, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: 12.6, sharpenRadius: 1 };
    const rig = mount({ active: "a", prefs: { exportPresets: [neg, frac] } });
    fireEvent.click(button("Neg"));
    await runExport();
    fireEvent.click(button("Frac"));
    await runExport();
    expect(rig.exports.map((e) => e.settings.sharpenAmount)).toEqual([0, 13]);
  });
});

describe("the preset × buttons", () => {
  it("name each delete button after its preset", () => {
    const keep = { name: "Keep", format: "image/png" as const, quality: 90, longEdge: null, colorSpace: "srgb" as const, sharpenAmount: 0, sharpenRadius: 1 };
    mount({ prefs: { exportPresets: [keep] } });
    expect(button("Delete preset Keep").title).toBe("Delete preset");
  });

  it("name the name field's cancel", () => {
    mount();
    fireEvent.click(button("Save..."));
    expect(button("Cancel new preset").title).toBe("Cancel");
  });
});
