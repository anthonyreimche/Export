// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The panel's layout as plain CSS (the app's Tailwind build never scans an
// extension); the controls themselves come from `api.ui`. `:where()` drops
// every rule to zero specificity, so a stylesheet that restyles the panel (a
// user's own CSS) wins over them. Small text takes core's text-size tokens, which
// Accessibility ▸ Larger text raises.

import type { UITokens } from "./safelight";

const P = "safelight-export";

export const cls = {
  root: P,
  stack: `${P}-stack`,
  grow: `${P}-grow`,
  presetRow: `${P}-preset-row`,
  warning: `${P}-warning`,
  note: `${P}-note`,
  hint: `${P}-hint`,
  dest: `${P}-dest`,
  empty: `${P}-empty`,
  presetName: `${P}-preset-name`,
  footer: `${P}-footer`,
  summary: `${P}-summary`,
  actions: `${P}-actions`,
  oneLine: `${P}-one-line`,
  presetForm: `${P}-preset-form`,
  status: `${P}-status`,
  statusShown: `${P}-status-shown`,
  failures: `${P}-failures`,
  failure: `${P}-failure`,
} as const;

const w = (name: string) => `:where(.${name})`;

export function exportCss(t: UITokens): string {
  return `
${w(cls.root)} { display: flex; flex-direction: column; }
${w(cls.stack)} { display: flex; flex-direction: column; gap: 0.25rem; }
${w(cls.grow)} { flex: 1; }
${w(cls.presetRow)} { display: flex; align-items: center; gap: 0.25rem; }
${w(cls.warning)} { margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
${w(cls.note)} { font-size: ${t.textXs}; line-height: 1.375; color: ${t.textMuted}; }
${w(cls.hint)} { margin-top: 0.5rem; }
${w(cls.dest)} { color: ${t.textSecondary}; }
${w(cls.empty)} { font-size: ${t.textXs}; color: ${t.textMuted}; }
${w(cls.presetName)} { width: 6rem; }
${w(cls.footer)} { padding: 0.75rem; }
${w(cls.summary)} { font-size: ${t.textSm}; color: ${t.textSecondary}; }
${w(cls.actions)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${w(cls.oneLine)} { white-space: nowrap; }
${w(cls.presetForm)} { display: flex; gap: 0.25rem; }
${w(cls.status)} { font-size: ${t.textSm}; color: ${t.textSecondary}; }
${w(cls.statusShown)} { margin-top: 0.75rem; }
${w(cls.failures)} { margin-top: 0.25rem; font-size: ${t.textSm}; color: ${t.textSecondary}; }
${w(cls.failure)} { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
}
