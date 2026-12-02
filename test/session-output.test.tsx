// Exporting while a session is open (the Sessions extension's
// sessions.folders): Folder delivery saves into the session's Output folder
// without asking, for one photo too, until another folder is picked.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExportPanel } from "../src/ExportPanel";
import { React, initRuntime } from "../src/rt";
import { fakeApi, fakeDir, photo, type Rig } from "./support/fake-api";

afterEach(cleanup);

const SESSION = { capture: "Capture", selects: "Selects", output: "Output", trash: "Trash" };

function mount(selected: string[], session: typeof SESSION | null = SESSION): Rig {
  const rig = fakeApi({ photos: [photo("a"), photo("b")], selected });
  rig.setSession(session);
  initRuntime(rig.api);
  render(<ExportPanel />);
  return rig;
}

const button = (name: string) => screen.getByRole("button", { name });
const runExport = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^Export( \d+)?$/ }));
  });

describe("in a session", () => {
  it("saves several photos into Output without asking", async () => {
    const rig = mount(["a", "b"]);
    expect(button("Folder").title).toBe("Saves into the session's Output folder.");
    expect(screen.getByText("Output")).not.toBeNull();
    await runExport();
    expect(rig.picks).toEqual([]);
    expect(rig.made).toEqual(["Output"]);
    expect(rig.exports[0].destDir?.name).toBe("Output");
    expect(rig.exports[0].settings).toMatchObject({ delivery: "folder" });
  });

  it("keeps Folder for a single photo, and saves it into Output", async () => {
    const rig = mount(["a"]);
    expect(button("Folder").getAttribute("aria-pressed")).toBe("true");
    expect(button("Files")).not.toBeNull();
    await runExport();
    expect(rig.picks).toEqual([]);
    expect(rig.exports[0].destDir?.name).toBe("Output");
  });

  it("uses a folder picked with Change... instead", async () => {
    const rig = mount(["a", "b"]);
    rig.pickQueue.push(fakeDir("Client"));
    await act(async () => {
      fireEvent.click(button("Change..."));
    });
    expect(screen.getByText("Client")).not.toBeNull();
    expect(button("Folder").title).toBe("Saves into the picked folder.");
    await runExport();
    expect(rig.exports[0].destDir?.name).toBe("Client");
  });

  it("asks for a folder again once the session closes", async () => {
    const rig = mount(["a", "b"]);
    act(() => rig.setSession(null));
    expect(button("Folder").title).toBe("A folder picker opens on export.");
    await runExport();
    expect(rig.picks).toHaveLength(1);
    expect(rig.exports).toEqual([]);
  });

  it("stops promising a picker once a folder is picked outside a session", async () => {
    const rig = mount(["a", "b"], null);
    fireEvent.click(button("Folder"));
    rig.pickQueue.push(fakeDir("Client"));
    await runExport();
    expect(rig.picks).toHaveLength(1);
    expect(button("Folder").title).toBe("Saves into the picked folder.");
  });

  it("goes back to Files for a single photo outside a session", () => {
    mount(["a"], null);
    expect(screen.queryByRole("button", { name: "Folder" })).toBeNull();
  });
});
