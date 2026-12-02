import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const README = join(dirname(fileURLToPath(import.meta.url)), "..", "README.md");

describe("README", () => {
  it("says a Preference changed while the panel is open takes over the panel's value", () => {
    const text = readFileSync(README, "utf8").replace(/\s+/g, " ");
    expect(text).toContain("A Preference changed while the panel is open replaces the panel's value");
  });
});
