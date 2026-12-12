// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Export in the interface's language (Safelight 3.2.11, #326). Its text is
// keyed by the English: the panel reads it through api.i18n, and what it
// registers (the panel's title) Safelight translates under the same key. Every
// locale file translates every key the panel shows; en.json holds only the
// English plural forms.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExportPanel } from "../src/ExportPanel";
import { activate } from "../src/index";
import { React, initRuntime } from "../src/rt";
import type { ExportResult, RegistryState } from "../src/safelight";
import manifest from "../safelight.json";
import { RESULT, fakeApi, fakeDir, photo, type Message, type Rig } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, Message> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const forms = (message: Message): string[] =>
  typeof message === "string" ? [message] : Object.values(message).filter((form) => form !== undefined);
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(cleanup);

const A = photo("a");
const B = photo("b");
const GONE = { ...photo("gone"), filename: "DSC_1.NEF", missing: true as const };
const GONE_TOO = { ...photo("gone2"), filename: "DSC_2.NEF", missing: true as const };

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const runExport = () =>
  act(async () => {
    fireEvent.click(button(/^Export( \d+)?$/));
  });

function mount(options: Parameters<typeof fakeApi>[0] = {}): Rig {
  const rig = fakeApi({ photos: [A, B, GONE, GONE_TOO], ...options });
  initRuntime(rig.api);
  render(<ExportPanel />);
  return rig;
}

/** Each state the panel has, one rig apiece. */
const STATES: (() => Promise<Rig> | Rig)[] = [
  () => mount(),
  () => mount({ selected: ["a", "b"], prefs: { exportFormat: "image/tiff", exportTiffBitDepth: 8, exportColorSpace: "prophoto-rgb" } }),
  () => mount({ selected: ["a"], prefs: { exportIncludeMetadata: true } }),
  () => mount({ selected: ["a"], prefs: { exportIncludeMetadata: true, exportIncludeLocation: true } }),
  () => mount({ selected: ["gone"] }),
  () => mount({ selected: ["gone", "gone2"] }),
  () => mount({ selected: ["a", "gone"] }),
  () => {
    const preset = { name: "Web", format: "image/jpeg", quality: 80, longEdge: 2048, colorSpace: "srgb", sharpenAmount: 0, sharpenRadius: 1 } as const;
    const rig = mount({ active: "a", prefs: { exportPresets: [preset] } });
    fireEvent.click(button("Save..."));
    return rig;
  },
  async () => {
    const rig = mount({ selected: ["a", "b"] });
    rig.pickQueue.push(fakeDir("Out", "D:/Out"));
    let finish: (r: ExportResult) => void = () => {};
    rig.nextExport.pending = new Promise((resolve) => (finish = resolve));
    await runExport();
    const failures = Array.from({ length: 11 }, (_, i) => ({ filename: `${i}.RAF`, reason: "The original isn't available." }));
    await act(async () => finish({ ...RESULT, exported: 1, failed: failures.map((f) => f.filename), failures }));
    return rig;
  },
  async () => {
    const rig = mount({ selected: ["a", "b"] });
    act(() => rig.setSession({ capture: "Capture", selects: "Selects", output: "Output", trash: "Trash" }));
    rig.project.setState({ root: null });
    await runExport();
    return rig;
  },
  async () => {
    const rig = mount({ active: "a" });
    rig.nextExport.error = new Error("WebGL is unavailable");
    await runExport();
    return rig;
  },
  () => {
    const rig = mount({ active: "a" });
    const processors: RegistryState["exportProcessors"] = { "ext.first": { id: "ext.first", label: "Runs First", extensionId: "ext", order: 0 } };
    const templates: RegistryState["filenameTemplates"] = { "ext.date": { id: "ext.date", label: "By date", template: "{year}-{filename}", extensionId: "ext" } };
    act(() => rig.registry.setState({ exportProcessors: processors, filenameTemplates: templates }));
    return rig;
  },
];

/** Every key Export shows: what it registers, and what its panel asks for in
 *  every state it has. */
async function shownKeys(): Promise<Set<string>> {
  const keys = new Set<string>([manifest.name]);
  const registered = fakeApi();
  activate(registered.api);
  for (const p of registered.panels) keys.add(p.title);
  for (const state of STATES) {
    const rig = await state();
    for (const k of rig.asked) keys.add(k);
    cleanup();
  }
  return keys;
}

describe("Export in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", async () => {
    const keys = [...(await shownKeys())].sort();
    for (const code of manifest.languages.available.filter((c) => c !== "en")) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) for (const form of forms(table[k])) expect(placeholders(form), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("gives English only the plural forms of keys it shows", async () => {
    const keys = await shownKeys();
    const en = locale("en");
    for (const [k, message] of Object.entries(en)) {
      expect(keys.has(k), k).toBe(true);
      expect(typeof message, k).toBe("object");
      for (const form of forms(message)) expect(placeholders(form), k).toEqual(placeholders(k));
    }
  });

  it("heads its sections and counts the photos in the language in use", () => {
    const fr = locale("fr");
    mount({ selected: ["a"], language: "fr", messages: fr });
    expect(button(String(fr.Resolution))).toBeTruthy();
    expect(button(String(fr["Output Sharpening"]))).toBeTruthy();
    expect(screen.getByText("1 photo prête au format JPEG.")).toBeTruthy();
    expect(button("Exporter 1")).toBeTruthy();
    expect(screen.queryByText("Resolution")).toBeNull();
  });

  it("picks the plural form for the count, and keeps format and ZIP names as they are", () => {
    const de = locale("de");
    mount({ selected: ["a", "b", "gone"], language: "de", messages: de });
    expect(screen.getByText("2 Fotos bereit als JPEG.")).toBeTruthy();
    expect(screen.getByText("1 fehlt.")).toBeTruthy();
    expect(button("ZIP")).toBeTruthy();
    expect(button(String(de.Folder)).title).toBe(de["A folder picker opens on export."]);
  });
});
