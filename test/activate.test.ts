// What activate() registers: the Export panel under core's old panel id, title
// and dock spot (so saved layouts keep it), and the stylesheet that gives it
// core's look.

import { describe, expect, it } from "vitest";
import { ExportPanel } from "../src/ExportPanel";
import { PANEL_ID, STYLESHEET_ID, activate } from "../src/index";
import { cls } from "../src/styles";
import { fakeApi } from "./support/fake-api";

describe("activate", () => {
  it("registers exactly the Export panel, as core's core.export did", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.panels).toEqual([
      {
        id: "core.export",
        title: "Export",
        component: ExportPanel,
        defaultDock: { module: "library", direction: "right", order: 1, width: 280 },
      },
    ]);
    expect(PANEL_ID).toBe("core.export");
  });

  it("registers one stylesheet for the panel's classes, coloured from the theme tokens", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stylesheets.map((s) => s.id)).toEqual([STYLESHEET_ID]);
    const css = rig.stylesheets[0].css;
    expect(css).toContain(`:where(.${cls.note}) { font-size: var(--sl-text-xs); line-height: 1.375; color: var(--color-text-muted); }`);
    expect(css).toContain(`:where(.${cls.summary}) { font-size: var(--sl-text-sm); color: var(--color-text-secondary); }`);
  });

  it("styles every class it uses", () => {
    const rig = fakeApi();
    activate(rig.api);
    const css = rig.stylesheets[0].css;
    for (const name of Object.values(cls)) expect(css, name).toContain(`:where(.${name})`);
  });

  it("keeps every rule at zero specificity, below any stylesheet that restyles buttons or inputs", () => {
    const rig = fakeApi();
    activate(rig.api);
    const selectors = rig.stylesheets[0].css
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.includes("safelight-export"))
      .flatMap((line) => line.slice(0, line.indexOf("{")).split(","))
      .map((s) => s.trim());
    expect(selectors.length).toBeGreaterThan(0);
    expect(selectors.filter((s) => !/^:where\([^()]*\)$/.test(s))).toEqual([]);
  });

  it("sizes its small text from core's text tokens, which Larger text raises, with no copy of core's rules", () => {
    const rig = fakeApi();
    activate(rig.api);
    const css = rig.stylesheets[0].css;
    expect(css).not.toContain("sl-larger-text");
    expect(css).not.toMatch(/font-size: \d+px/);
    const rule = (name: string) => css.split("\n").find((line) => line.startsWith(`:where(.${name})`)) ?? "";
    for (const name of [cls.note, cls.empty]) expect(rule(name), name).toContain("font-size: var(--sl-text-xs);");
    for (const name of [cls.summary, cls.status, cls.failures]) {
      expect(rule(name), name).toContain("font-size: var(--sl-text-sm);");
    }
  });
});
