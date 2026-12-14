// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Export as a dock panel (View > Export from either module): format, quality,
// resolution and delivery settings plus the export action, in one column.
// Rendering, encoding and delivery stay in core, behind `api.export`.

import { ExportFailureList } from "./ExportFailureList";
import { React, api } from "./rt";
import type {
  ColorSpaceId,
  DeliveryMode,
  ExportFormat,
  ExportPreset,
  ExportProcessorField,
  ExportResult,
  ExportSettings,
  ProcessorSettings,
} from "./safelight";
import { cls } from "./styles";

const FORMATS: { value: ExportFormat; label: string }[] = [
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
  { value: "image/webp", label: "WebP" },
  { value: "image/tiff", label: "TIFF" },
];

const BIT_DEPTHS: { value: string; label: string; title: string }[] = [
  { value: "8", label: "8-bit", title: "8-bit is smaller and universally compatible." },
  {
    value: "16",
    label: "16-bit",
    title: "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only.",
  },
];

const PICKER_ID = "safelight-export";

/** A whole-number quality in 1..100. The encoders ignore anything outside
 *  0..1 after the /100 and fall back to their own default, so an unclamped
 *  150 would export at about 92. */
function clampQuality(q: number, fallback: number): number {
  return Number.isFinite(q) ? Math.min(100, Math.max(1, Math.round(q))) : fallback;
}

/** A whole-number amount, no lower than 0. A negative amount exports the same
 *  as 0 (no sharpening), and the value box prints the amount raw, so it is
 *  snapped to the slider's step. Above the slider's top still sharpens. */
function clampSharpenAmount(a: number, fallback: number): number {
  return Number.isFinite(a) ? Math.max(0, Math.round(a)) : fallback;
}

const MIN_SHARPEN_RADIUS = 0.3;

/** A radius on the slider's 0.1 step, no smaller than its floor. Core blurs by
 *  the radius, and a blur of 0px or less does nothing, so a lower radius would
 *  silently export without sharpening. Above the slider's top still sharpens. */
function clampSharpenRadius(r: number, fallback: number): number {
  return Number.isFinite(r) ? Math.max(MIN_SHARPEN_RADIUS, Math.round(r * 10) / 10) : fallback;
}

/** What the Sessions extension publishes while a session is open: its folders,
 *  relative to the project root. */
const SESSION_VARIABLE = "sessions.folders";
type SessionFolders = { capture: string; selects: string; output: string; trash: string } | null;

/** The open session's Output folder, or null outside a session. */
function useSessionOutput(): string | null {
  const [output, setOutput] = React.useState<string | null>(
    () => api.variables.get<SessionFolders>(SESSION_VARIABLE)?.value?.output ?? null,
  );
  React.useEffect(
    () => api.variables.subscribe<SessionFolders>(SESSION_VARIABLE, (s) => setOutput(s.value?.output ?? null)),
    [],
  );
  return output;
}

async function projectFolder(rel: string): Promise<FileSystemDirectoryHandle | null> {
  let dir = api.stores.useProjectStore.getState().root;
  for (const name of rel.split("/").filter(Boolean)) {
    if (!dir) return null;
    dir = await dir.getDirectoryHandle(name, { create: true });
  }
  return dir;
}

/** One settings field of an export processor, drawn with the app's own
 *  controls (toggles, sliders, text inputs, segmented selects). */
function ProcessorFieldRow({
  field,
  value,
  onChange,
}: {
  field: ExportProcessorField;
  // Another extension's processor-settings bag: the typeof checks below are the guard.
  value: unknown;
  onChange: (v: boolean | number | string) => void;
}) {
  const { Slider } = api.components;
  const { Toggle, TextInput, SegmentedControl, Field } = api.ui;
  // The field's text is the processor's own extension's, so it shows as that
  // extension registered it.

  if (field.type === "boolean") {
    const checked = typeof value === "boolean" ? value : field.default;
    return <Toggle label={field.label} checked={checked} onChange={onChange} />;
  }

  if (field.type === "number") {
    const num = typeof value === "number" ? value : field.default;
    return (
      <Slider
        label={field.label}
        value={num}
        min={field.min ?? 0}
        max={field.max ?? 100}
        step={field.step}
        defaultValue={field.default}
        onChange={onChange}
      />
    );
  }

  if (field.type === "string") {
    const str = typeof value === "string" ? value : field.default;
    return (
      <Field label={field.label}>
        <TextInput value={str} placeholder={field.placeholder} aria-label={field.label} onChange={onChange} />
      </Field>
    );
  }

  if (field.type === "select") {
    const sel = typeof value === "string" ? value : field.default;
    return (
      <Field label={field.label}>
        <SegmentedControl size="sm" value={sel} onChange={onChange} options={field.options} />
      </Field>
    );
  }

  return null;
}

export function ExportPanel() {
  const { Panel, Slider, ResolutionControl } = api.components;
  const { Button, TextInput, SegmentedControl, Stack } = api.ui;
  const { useSettings } = api.stores;
  const t = api.i18n.useT();
  const targets = api.catalog.useTargetPhotos();
  // Core skips a photo whose original is missing, and its result says so.
  const ready = targets.filter((p) => !p.missing);
  const missing = targets.filter((p) => p.missing);

  // Defaults come from Preferences > Export; the panel state is per-session.
  const seed = () => useSettings.getState();
  const [format, setFormat] = React.useState<ExportFormat>(() => seed().exportFormat);
  const [quality, setRawQuality] = React.useState(() => clampQuality(seed().exportQuality, 90));
  const setQuality = (q: number) => setRawQuality((prev) => clampQuality(q, prev));
  const [longEdge, setLongEdge] = React.useState<number | null>(() => seed().exportLongEdge);
  const [tiffBitDepth, setTiffBitDepth] = React.useState<8 | 16>(() => seed().exportTiffBitDepth);
  const [pngBitDepth, setPngBitDepth] = React.useState<8 | 16>(() => seed().exportPngBitDepth);
  const [colorSpace, setColorSpace] = React.useState<ColorSpaceId>(() => seed().exportColorSpace);
  // Metadata embedding is a Preferences-only opt-in (privacy promise: exports
  // ship clean unless the user decides otherwise app-wide, not per export).
  const includeMetadata = useSettings((s) => s.exportIncludeMetadata);
  const includeLocation = useSettings((s) => s.exportIncludeLocation);

  // A Preference changed while the panel is open is the newest choice, so it
  // replaces the panel's value. Colour space has no control here at all.
  React.useEffect(
    () =>
      useSettings.subscribe((next, prev) => {
        if (next.exportFormat !== prev.exportFormat) setFormat(next.exportFormat);
        if (next.exportQuality !== prev.exportQuality) setQuality(next.exportQuality);
        if (next.exportLongEdge !== prev.exportLongEdge) setLongEdge(next.exportLongEdge);
        if (next.exportTiffBitDepth !== prev.exportTiffBitDepth) setTiffBitDepth(next.exportTiffBitDepth);
        if (next.exportPngBitDepth !== prev.exportPngBitDepth) setPngBitDepth(next.exportPngBitDepth);
        if (next.exportColorSpace !== prev.exportColorSpace) setColorSpace(next.exportColorSpace);
      }),
    [useSettings],
  );
  const [delivery, setDelivery] = React.useState<DeliveryMode>("folder");
  const [destDir, setDestDir] = React.useState<FileSystemDirectoryHandle | null>(null);
  const sessionOutput = useSessionOutput();
  const [busy, setBusy] = React.useState(false);
  const runRef = React.useRef<AbortController | null>(null);
  const [cancelling, setCancelling] = React.useState(false);
  const [progress, setProgress] = React.useState<{ done: number; total: number } | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);
  const [failures, setFailures] = React.useState<ExportResult["failures"]>(undefined);
  // Absolute path of the last folder export that landed files on the desktop:
  // what "Open Folder" reveals. The browser has no path to offer.
  const [exportedDir, setExportedDir] = React.useState<string | null>(null);

  const [sharpenAmount, setRawSharpenAmount] = React.useState(0);
  const setSharpenAmount = (a: number) => setRawSharpenAmount((prev) => clampSharpenAmount(a, prev));
  const [sharpenRadius, setRawSharpenRadius] = React.useState(1.0);
  const setSharpenRadius = (r: number) => setRawSharpenRadius((prev) => clampSharpenRadius(r, prev));

  const presets = useSettings((s) => s.exportPresets);
  const [savingPreset, setSavingPreset] = React.useState(false);
  const [presetName, setPresetName] = React.useState("");

  const rawProcessors = api.registry.use((s) => s.exportProcessors);
  const rawTemplates = api.registry.use((s) => s.filenameTemplates);
  const exportProcessors = React.useMemo(
    () => Object.values(rawProcessors).sort((a, b) => a.order - b.order),
    [rawProcessors],
  );
  const filenameTemplates = React.useMemo(() => Object.values(rawTemplates), [rawTemplates]);

  const [processorSettings, setProcessorSettings] = React.useState<ProcessorSettings>({});
  // undefined = the built-in base name + extension.
  const [filenameTemplateId, setFilenameTemplateId] = React.useState<string | undefined>();

  // Drop the chosen template when its extension unregisters it.
  React.useEffect(() => {
    if (filenameTemplateId !== undefined && !filenameTemplates.some((t) => t.id === filenameTemplateId)) {
      setFilenameTemplateId(undefined);
    }
  }, [filenameTemplates, filenameTemplateId]);

  const setProcField = (procId: string, key: string, value: boolean | number | string) => {
    setProcessorSettings((prev) => ({
      ...prev,
      [procId]: { ...(prev[procId] ?? {}), [key]: value },
    }));
  };

  const hasQuality = format === "image/jpeg" || format === "image/webp";
  const isTiff = format === "image/tiff";
  const hasBitDepth = isTiff || format === "image/png";
  const bitDepth = isTiff ? tiffBitDepth : pngBitDepth;
  const setBitDepth = isTiff ? setTiffBitDepth : setPngBitDepth;
  // The warning and the export read the same depth fields, so the warning's
  // tests also guard what the export is asked for.
  const depth = { format, tiffBitDepth, pngBitDepth };
  const bandsAt8Bit = api.export.proPhotoAt8Bit({ ...depth, colorSpace });

  // ZIP and Folder are multi-photo only: a single photo goes back to Files. In
  // a session Folder stays, since it needs no picker there.
  const singleFolder = sessionOutput !== null;
  React.useEffect(() => {
    if (targets.length === 1 && (delivery === "zip" || (delivery === "folder" && !singleFolder))) {
      setDelivery("files");
    }
  }, [targets.length, delivery, singleFolder]);

  const loadPreset = (preset: ExportPreset) => {
    setFormat(preset.format);
    setQuality(preset.quality);
    setLongEdge(preset.longEdge);
    setSharpenAmount(preset.sharpenAmount);
    setSharpenRadius(preset.sharpenRadius);
    setColorSpace(preset.colorSpace);
    if (preset.tiffBitDepth) setTiffBitDepth(preset.tiffBitDepth);
    if (preset.pngBitDepth) setPngBitDepth(preset.pngBitDepth);
  };

  const savePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const preset: ExportPreset = {
      name,
      format,
      quality,
      longEdge,
      colorSpace,
      sharpenAmount,
      sharpenRadius,
      tiffBitDepth,
      pngBitDepth,
    };
    const existing = presets.filter((p) => p.name !== name);
    api.appSettings.update({ exportPresets: [...existing, preset] });
    setSavingPreset(false);
    setPresetName("");
  };

  const closePresetForm = () => {
    setSavingPreset(false);
    setPresetName("");
  };

  const deletePreset = (name: string) => {
    api.appSettings.update({ exportPresets: presets.filter((p) => p.name !== name) });
  };

  const pickFolder = async () => {
    const dir = await api.project.pickDirectory(PICKER_ID);
    if (dir) {
      setDestDir(dir);
      setDelivery("folder");
    }
  };

  const handleExport = async () => {
    if (busy || ready.length === 0) return;
    let dir = destDir;
    if (delivery === "folder" && !dir && sessionOutput !== null) {
      try {
        dir = await projectFolder(sessionOutput);
      } catch (e) {
        console.error("[export] couldn't open the session's Output folder:", e);
      }
      if (!dir) {
        setStatus(api.i18n.t("Couldn't open the session's {folder} folder.", { folder: sessionOutput }));
        return;
      }
    } else if (delivery === "folder" && !dir) {
      dir = await api.project.pickDirectory(PICKER_ID);
      if (!dir) return;
      setDestDir(dir);
    }

    const run = new AbortController();
    runRef.current = run;
    setBusy(true);
    setCancelling(false);
    setStatus(null);
    setFailures(undefined);
    setExportedDir(null);
    setProgress({ done: 0, total: ready.length });

    const settings: ExportSettings = {
      ...depth,
      quality: quality / 100,
      longEdge,
      bundle: delivery === "zip",
      delivery,
      colorSpace,
      processorSettings,
      filenameTemplateId,
      sharpenAmount,
      sharpenRadius,
      includeMetadata,
      includeLocation,
    };
    try {
      const result = await api.export.exportPhotos(
        targets,
        settings,
        (p) => setProgress({ done: p.done, total: p.total }),
        dir ?? undefined,
        { signal: run.signal },
      );
      setStatus(api.export.describeResult(result));
      setFailures(result.failures);
      if (delivery === "folder" && result.exported > 0) {
        const revealPath = dir ? api.project.pathOf(dir) : null;
        if (revealPath) setExportedDir(revealPath);
      }
    } catch (e) {
      setStatus(api.i18n.t("Export failed: {message}", { message: e instanceof Error ? e.message : String(e) }));
    } finally {
      runRef.current = null;
      setBusy(false);
      setCancelling(false);
      setProgress(null);
    }
  };

  const cancelExport = () => {
    runRef.current?.abort();
    setCancelling(true);
  };

  const everyDelivery: { value: DeliveryMode; label: string; title: string }[] = [
    { value: "zip", label: "ZIP", title: t("All photos in a single ZIP download.") },
    { value: "files", label: t("Files"), title: t("One download prompt per photo.") },
    {
      value: "folder",
      label: t("Folder"),
      title:
        destDir !== null
          ? t("Saves into the picked folder.")
          : sessionOutput !== null
            ? t("Saves into the session's Output folder.")
            : t("A folder picker opens on export."),
    },
  ];
  const deliveryOptions = everyDelivery.filter(
    (o) => targets.length !== 1 || o.value === "files" || (o.value === "folder" && singleFolder),
  );
  const destName = destDir?.name ?? sessionOutput;
  const privacyNote = t(
    includeMetadata
      ? includeLocation
        ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences ▸ Export. Everything is rendered locally; nothing leaves your device."
        : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences ▸ Export. Everything is rendered locally; nothing leaves your device."
      : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences ▸ Export. Everything is rendered locally; nothing leaves your device.",
  );
  const [savingBefore, savingAfter = ""] = t("Saving to {folder}.").split("{folder}");

  return (
    <div className={cls.root}>
      {presets.length > 0 && (
        <Panel id="Preset" title={t("Preset")}>
          <div className={cls.stack}>
            {presets.map((p) => (
              <div key={p.name} className={cls.presetRow}>
                <div className={cls.grow}>
                  <Button size="sm" full onClick={() => loadPreset(p)}>
                    {p.name}
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deletePreset(p.name)}
                  title={t("Delete preset")}
                  aria-label={t("Delete preset {name}", { name: p.name })}
                >
                  {"×"}
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel id="Format" title={t("Format")}>
        <SegmentedControl value={format} onChange={(v) => setFormat(FORMATS.find((f) => f.value === v)?.value ?? format)} options={FORMATS} />
        {bandsAt8Bit && (
          <div className={cls.warning}>
            <p className={`${cls.grow} ${cls.note}`}>{t("ProPhoto at 8 bits can band in smooth gradients.")}</p>
            <Button
              size="sm"
              onClick={() => {
                setFormat("image/tiff");
                setTiffBitDepth(16);
              }}
            >
              {t("Use 16-bit TIFF")}
            </Button>
          </div>
        )}
      </Panel>

      {hasBitDepth && (
        <Panel id="Bit Depth" title={t("Bit Depth")}>
          <SegmentedControl
            value={String(bitDepth)}
            onChange={(v) => setBitDepth(v === "16" ? 16 : 8)}
            options={BIT_DEPTHS.map((d) => ({ ...d, label: t(d.label), title: t(d.title) }))}
          />
        </Panel>
      )}

      {hasQuality && (
        <Panel id="Quality" title={t("Quality")}>
          <Slider label="" ariaLabel={t("Quality")} value={quality} min={1} max={100} step={1} defaultValue={90} onChange={setQuality} />
        </Panel>
      )}

      <Panel id="Resolution" title={t("Resolution")}>
        <ResolutionControl
          variant="panel"
          value={longEdge}
          onChange={setLongEdge}
          title={t("Long edge. Output is capped at the largest decodable size.")}
        />
      </Panel>

      <Panel id="Output Sharpening" title={t("Output Sharpening")} defaultOpen={false}>
        <Stack gap={2}>
          <Slider
            label={t("Amount")}
            value={sharpenAmount}
            min={0}
            max={150}
            step={1}
            defaultValue={0}
            onChange={setSharpenAmount}
          />
          <Slider
            label={t("Radius")}
            value={sharpenRadius}
            min={MIN_SHARPEN_RADIUS}
            max={3}
            step={0.1}
            defaultValue={1}
            onChange={setSharpenRadius}
          />
        </Stack>
      </Panel>

      <Panel id="Delivery" title={t("Delivery")}>
        <SegmentedControl
          value={delivery}
          onChange={(v) => setDelivery(deliveryOptions.find((o) => o.value === v)?.value ?? delivery)}
          options={deliveryOptions}
        />
        {delivery === "folder" && destName && (
          <p className={`${cls.note} ${cls.hint}`}>
            {savingBefore}
            <span className={cls.dest}>{destName}</span>
            {savingAfter}{" "}
            <Button variant="ghost" size="sm" onClick={() => void pickFolder()}>
              {t("Change...")}
            </Button>
          </p>
        )}
      </Panel>

      {filenameTemplates.length > 0 && (
        <Panel id="Filename" title={t("Filename")} defaultOpen={false}>
          <div className={cls.stack}>
            <Button full active={filenameTemplateId === undefined} onClick={() => setFilenameTemplateId(undefined)}>
              {t("Default")}
            </Button>
            {filenameTemplates.map((template) => (
              <Button
                key={template.id}
                full
                active={filenameTemplateId === template.id}
                title={template.template}
                onClick={() => setFilenameTemplateId(template.id)}
              >
                {template.label}
              </Button>
            ))}
          </div>
        </Panel>
      )}

      {exportProcessors.map((proc) => {
        const fields = proc.settings ?? [];
        const procVals = processorSettings[proc.id] ?? {};
        const isEnabledField = (f: ExportProcessorField) => f.key === "enabled" && f.type === "boolean";
        const enabledField = fields.find(isEnabledField);
        const otherFields = fields.filter((f) => !isEnabledField(f));

        return (
          <Panel key={proc.id} title={proc.label} defaultOpen={false}>
            <Stack gap={2}>
              {enabledField && (
                <ProcessorFieldRow
                  key="enabled"
                  field={enabledField}
                  value={procVals.enabled}
                  onChange={(v) => setProcField(proc.id, "enabled", v)}
                />
              )}
              {otherFields.map((field) => (
                <ProcessorFieldRow
                  key={field.key}
                  field={field}
                  value={procVals[field.key]}
                  onChange={(v) => setProcField(proc.id, field.key, v)}
                />
              ))}
            </Stack>
            {fields.length === 0 && <p className={cls.empty}>{t("No settings.")}</p>}
          </Panel>
        );
      })}

      <div className={cls.footer}>
        <p className={cls.summary} title={privacyNote}>
          {targets.length === 0
            ? t("Select one or more photos in the Library to export.")
            : ready.length === 0
              ? t(
                  missing.length === 1
                    ? "No photo ready: the selected photo's original is missing."
                    : "No photo ready: the selected photos' originals are missing.",
                )
              : t("{count} photos ready as {format}.", { count: ready.length, format: format.split("/")[1].toUpperCase() })}
          {ready.length > 0 && missing.length > 0 && (
            <>
              {" "}
              <span title={t("Originals missing, so not exported: {files}", { files: missing.map((p) => p.filename).join(", ") })}>
                {t("{count} missing.", { count: missing.length })}
              </span>
            </>
          )}
        </p>
        <div className={cls.actions}>
          <Button
            variant="primary"
            full
            onClick={() => void handleExport()}
            disabled={busy || ready.length === 0}
          >
            {busy && progress
              ? t("Exporting {done}/{total}...", { done: progress.done, total: progress.total })
              : ready.length > 0
                ? t("Export {count}", { count: ready.length })
                : t("Export")}
          </Button>
          {busy && (
            <Button size="sm" onClick={cancelExport} disabled={cancelling}>
              <span className={cls.oneLine}>{t("Cancel")}</span>
            </Button>
          )}
          {savingPreset ? (
            <form
              className={cls.presetForm}
              onSubmit={(e) => {
                e.preventDefault();
                savePreset();
              }}
            >
              <div className={cls.presetName}>
                <TextInput
                  value={presetName}
                  onChange={setPresetName}
                  placeholder={t("Preset name")}
                  aria-label={t("Export preset name")}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Escape") closePresetForm();
                  }}
                />
              </div>
              <Button type="submit" size="sm" disabled={!presetName.trim()}>
                {t("Save")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                title={t("Cancel")}
                aria-label={t("Cancel new preset")}
                onClick={closePresetForm}
              >
                {"×"}
              </Button>
            </form>
          ) : (
            <Button size="sm" onClick={() => setSavingPreset(true)} title={t("Save current settings as a preset")}>
              <span className={cls.oneLine}>{t("Save...")}</span>
            </Button>
          )}
        </div>
        {/* Kept mounted so the live region announces the first result too. */}
        <p role="status" aria-live="polite" className={status ? `${cls.status} ${cls.statusShown}` : cls.status}>
          {status}
        </p>
        <ExportFailureList failures={failures} />
        {exportedDir && (
          <Button size="sm" full onClick={() => void api.project.reveal(exportedDir)}>
            {t("Open Folder")}
          </Button>
        )}
      </div>
    </div>
  );
}
