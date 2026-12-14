//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/styles.ts
var r = "safelight-export", i = {
	root: r,
	stack: `${r}-stack`,
	grow: `${r}-grow`,
	presetRow: `${r}-preset-row`,
	warning: `${r}-warning`,
	note: `${r}-note`,
	hint: `${r}-hint`,
	dest: `${r}-dest`,
	empty: `${r}-empty`,
	presetName: `${r}-preset-name`,
	footer: `${r}-footer`,
	summary: `${r}-summary`,
	actions: `${r}-actions`,
	oneLine: `${r}-one-line`,
	presetForm: `${r}-preset-form`,
	status: `${r}-status`,
	statusShown: `${r}-status-shown`,
	failures: `${r}-failures`,
	failure: `${r}-failure`
}, a = (e) => `:where(.${e})`;
function o(e) {
	return `
${a(i.root)} { display: flex; flex-direction: column; }
${a(i.stack)} { display: flex; flex-direction: column; gap: 0.25rem; }
${a(i.grow)} { flex: 1; }
${a(i.presetRow)} { display: flex; align-items: center; gap: 0.25rem; }
${a(i.warning)} { margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
${a(i.note)} { font-size: ${e.textXs}; line-height: 1.375; color: ${e.textMuted}; }
${a(i.hint)} { margin-top: 0.5rem; }
${a(i.dest)} { color: ${e.textSecondary}; }
${a(i.empty)} { font-size: ${e.textXs}; color: ${e.textMuted}; }
${a(i.presetName)} { width: 6rem; }
${a(i.footer)} { padding: 0.75rem; }
${a(i.summary)} { font-size: ${e.textSm}; color: ${e.textSecondary}; }
${a(i.actions)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${a(i.oneLine)} { white-space: nowrap; }
${a(i.presetForm)} { display: flex; gap: 0.25rem; }
${a(i.status)} { font-size: ${e.textSm}; color: ${e.textSecondary}; }
${a(i.statusShown)} { margin-top: 0.75rem; }
${a(i.failures)} { margin-top: 0.25rem; font-size: ${e.textSm}; color: ${e.textSecondary}; }
${a(i.failure)} { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
}
//#endregion
//#region src/ExportFailureList.tsx
var s = 10;
function c({ failures: n }) {
	let r = t.i18n.useT();
	if (!n || n.length === 0) return null;
	let a = n.length - s;
	return /* @__PURE__ */ e.createElement("ul", { className: i.failures }, n.slice(0, s).map(({ filename: t, reason: n }, a) => {
		let o = r("{filename}: {reason}", {
			filename: t,
			reason: n
		});
		return /* @__PURE__ */ e.createElement("li", {
			key: `${t}-${a}`,
			className: i.failure,
			title: o
		}, o);
	}), a > 0 && /* @__PURE__ */ e.createElement("li", null, r("and {count} more.", { count: a })));
}
//#endregion
//#region src/ExportPanel.tsx
var l = [
	{
		value: "image/jpeg",
		label: "JPEG"
	},
	{
		value: "image/png",
		label: "PNG"
	},
	{
		value: "image/webp",
		label: "WebP"
	},
	{
		value: "image/tiff",
		label: "TIFF"
	}
], ee = [{
	value: "8",
	label: "8-bit",
	title: "8-bit is smaller and universally compatible."
}, {
	value: "16",
	label: "16-bit",
	title: "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only."
}], u = "safelight-export";
function te(e, t) {
	return Number.isFinite(e) ? Math.min(100, Math.max(1, Math.round(e))) : t;
}
function ne(e, t) {
	return Number.isFinite(e) ? Math.max(0, Math.round(e)) : t;
}
var re = .3;
function ie(e, t) {
	return Number.isFinite(e) ? Math.max(re, Math.round(e * 10) / 10) : t;
}
var d = "sessions.folders";
function ae() {
	let [n, r] = e.useState(() => t.variables.get(d)?.value?.output ?? null);
	return e.useEffect(() => t.variables.subscribe(d, (e) => r(e.value?.output ?? null)), []), n;
}
async function oe(e) {
	let n = t.stores.useProjectStore.getState().root;
	for (let t of e.split("/").filter(Boolean)) {
		if (!n) return null;
		n = await n.getDirectoryHandle(t, { create: !0 });
	}
	return n;
}
function f({ field: n, value: r, onChange: i }) {
	let { Slider: a } = t.components, { Toggle: o, TextInput: s, SegmentedControl: c, Field: l } = t.ui;
	if (n.type === "boolean") {
		let t = typeof r == "boolean" ? r : n.default;
		return /* @__PURE__ */ e.createElement(o, {
			label: n.label,
			checked: t,
			onChange: i
		});
	}
	if (n.type === "number") {
		let t = typeof r == "number" ? r : n.default;
		return /* @__PURE__ */ e.createElement(a, {
			label: n.label,
			value: t,
			min: n.min ?? 0,
			max: n.max ?? 100,
			step: n.step,
			defaultValue: n.default,
			onChange: i
		});
	}
	if (n.type === "string") {
		let t = typeof r == "string" ? r : n.default;
		return /* @__PURE__ */ e.createElement(l, { label: n.label }, /* @__PURE__ */ e.createElement(s, {
			value: t,
			placeholder: n.placeholder,
			"aria-label": n.label,
			onChange: i
		}));
	}
	if (n.type === "select") {
		let t = typeof r == "string" ? r : n.default;
		return /* @__PURE__ */ e.createElement(l, { label: n.label }, /* @__PURE__ */ e.createElement(c, {
			size: "sm",
			value: t,
			onChange: i,
			options: n.options
		}));
	}
	return null;
}
function p() {
	let { Panel: n, Slider: r, ResolutionControl: a } = t.components, { Button: o, TextInput: s, SegmentedControl: d, Stack: p } = t.ui, { useSettings: m } = t.stores, h = t.i18n.useT(), g = t.catalog.useTargetPhotos(), _ = g.filter((e) => !e.missing), v = g.filter((e) => e.missing), y = () => m.getState(), [b, x] = e.useState(() => y().exportFormat), [S, se] = e.useState(() => te(y().exportQuality, 90)), C = (e) => se((t) => te(e, t)), [w, T] = e.useState(() => y().exportLongEdge), [E, D] = e.useState(() => y().exportTiffBitDepth), [O, k] = e.useState(() => y().exportPngBitDepth), [A, ce] = e.useState(() => y().exportColorSpace), le = m((e) => e.exportIncludeMetadata), j = m((e) => e.exportIncludeLocation);
	e.useEffect(() => m.subscribe((e, t) => {
		e.exportFormat !== t.exportFormat && x(e.exportFormat), e.exportQuality !== t.exportQuality && C(e.exportQuality), e.exportLongEdge !== t.exportLongEdge && T(e.exportLongEdge), e.exportTiffBitDepth !== t.exportTiffBitDepth && D(e.exportTiffBitDepth), e.exportPngBitDepth !== t.exportPngBitDepth && k(e.exportPngBitDepth), e.exportColorSpace !== t.exportColorSpace && ce(e.exportColorSpace);
	}), [m]);
	let [M, N] = e.useState("folder"), [P, ue] = e.useState(null), F = ae(), [I, de] = e.useState(!1), L = e.useRef(null), [fe, R] = e.useState(!1), [z, B] = e.useState(null), [V, H] = e.useState(null), [pe, me] = e.useState(void 0), [he, ge] = e.useState(null), [U, _e] = e.useState(0), ve = (e) => _e((t) => ne(e, t)), [W, ye] = e.useState(1), be = (e) => ye((t) => ie(e, t)), G = m((e) => e.exportPresets), [xe, K] = e.useState(!1), [q, J] = e.useState(""), Se = t.registry.use((e) => e.exportProcessors), Ce = t.registry.use((e) => e.filenameTemplates), we = e.useMemo(() => Object.values(Se).sort((e, t) => e.order - t.order), [Se]), Y = e.useMemo(() => Object.values(Ce), [Ce]), [Te, Ee] = e.useState({}), [X, Z] = e.useState();
	e.useEffect(() => {
		X !== void 0 && !Y.some((e) => e.id === X) && Z(void 0);
	}, [Y, X]);
	let De = (e, t, n) => {
		Ee((r) => ({
			...r,
			[e]: {
				...r[e] ?? {},
				[t]: n
			}
		}));
	}, Oe = b === "image/jpeg" || b === "image/webp", Q = b === "image/tiff", ke = Q || b === "image/png", Ae = Q ? E : O, je = Q ? D : k, Me = {
		format: b,
		tiffBitDepth: E,
		pngBitDepth: O
	}, Ne = t.export.proPhotoAt8Bit({
		...Me,
		colorSpace: A
	}), $ = F !== null;
	e.useEffect(() => {
		g.length === 1 && (M === "zip" || M === "folder" && !$) && N("files");
	}, [
		g.length,
		M,
		$
	]);
	let Pe = (e) => {
		x(e.format), C(e.quality), T(e.longEdge), ve(e.sharpenAmount), be(e.sharpenRadius), ce(e.colorSpace), e.tiffBitDepth && D(e.tiffBitDepth), e.pngBitDepth && k(e.pngBitDepth);
	}, Fe = () => {
		let e = q.trim();
		if (!e) return;
		let n = {
			name: e,
			format: b,
			quality: S,
			longEdge: w,
			colorSpace: A,
			sharpenAmount: U,
			sharpenRadius: W,
			tiffBitDepth: E,
			pngBitDepth: O
		}, r = G.filter((t) => t.name !== e);
		t.appSettings.update({ exportPresets: [...r, n] }), K(!1), J("");
	}, Ie = () => {
		K(!1), J("");
	}, Le = (e) => {
		t.appSettings.update({ exportPresets: G.filter((t) => t.name !== e) });
	}, Re = async () => {
		let e = await t.project.pickDirectory(u);
		e && (ue(e), N("folder"));
	}, ze = async () => {
		if (I || _.length === 0) return;
		let e = P;
		if (M === "folder" && !e && F !== null) {
			try {
				e = await oe(F);
			} catch (e) {
				console.error("[export] couldn't open the session's Output folder:", e);
			}
			if (!e) {
				H(t.i18n.t("Couldn't open the session's {folder} folder.", { folder: F }));
				return;
			}
		} else if (M === "folder" && !e) {
			if (e = await t.project.pickDirectory(u), !e) return;
			ue(e);
		}
		let n = new AbortController();
		L.current = n, de(!0), R(!1), H(null), me(void 0), ge(null), B({
			done: 0,
			total: _.length
		});
		let r = {
			...Me,
			quality: S / 100,
			longEdge: w,
			bundle: M === "zip",
			delivery: M,
			colorSpace: A,
			processorSettings: Te,
			filenameTemplateId: X,
			sharpenAmount: U,
			sharpenRadius: W,
			includeMetadata: le,
			includeLocation: j
		};
		try {
			let i = await t.export.exportPhotos(g, r, (e) => B({
				done: e.done,
				total: e.total
			}), e ?? void 0, { signal: n.signal });
			if (H(t.export.describeResult(i)), me(i.failures), M === "folder" && i.exported > 0) {
				let n = e ? t.project.pathOf(e) : null;
				n && ge(n);
			}
		} catch (e) {
			H(t.i18n.t("Export failed: {message}", { message: e instanceof Error ? e.message : String(e) }));
		} finally {
			L.current = null, de(!1), R(!1), B(null);
		}
	}, Be = () => {
		L.current?.abort(), R(!0);
	}, Ve = [
		{
			value: "zip",
			label: "ZIP",
			title: h("All photos in a single ZIP download.")
		},
		{
			value: "files",
			label: h("Files"),
			title: h("One download prompt per photo.")
		},
		{
			value: "folder",
			label: h("Folder"),
			title: h(P === null ? F === null ? "A folder picker opens on export." : "Saves into the session's Output folder." : "Saves into the picked folder.")
		}
	].filter((e) => g.length !== 1 || e.value === "files" || e.value === "folder" && $), He = P?.name ?? F, Ue = h(le ? j ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences ▸ Export. Everything is rendered locally; nothing leaves your device." : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences ▸ Export. Everything is rendered locally; nothing leaves your device." : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences ▸ Export. Everything is rendered locally; nothing leaves your device."), [We, Ge = ""] = h("Saving to {folder}.").split("{folder}");
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, G.length > 0 && /* @__PURE__ */ e.createElement(n, {
		id: "Preset",
		title: h("Preset")
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, G.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.name,
		className: i.presetRow
	}, /* @__PURE__ */ e.createElement("div", { className: i.grow }, /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: () => Pe(t)
	}, t.name)), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "sm",
		onClick: () => Le(t.name),
		title: h("Delete preset"),
		"aria-label": h("Delete preset {name}", { name: t.name })
	}, "×"))))), /* @__PURE__ */ e.createElement(n, {
		id: "Format",
		title: h("Format")
	}, /* @__PURE__ */ e.createElement(d, {
		value: b,
		onChange: (e) => x(l.find((t) => t.value === e)?.value ?? b),
		options: l
	}), Ne && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, h("ProPhoto at 8 bits can band in smooth gradients.")), /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: () => {
			x("image/tiff"), D(16);
		}
	}, h("Use 16-bit TIFF")))), ke && /* @__PURE__ */ e.createElement(n, {
		id: "Bit Depth",
		title: h("Bit Depth")
	}, /* @__PURE__ */ e.createElement(d, {
		value: String(Ae),
		onChange: (e) => je(e === "16" ? 16 : 8),
		options: ee.map((e) => ({
			...e,
			label: h(e.label),
			title: h(e.title)
		}))
	})), Oe && /* @__PURE__ */ e.createElement(n, {
		id: "Quality",
		title: h("Quality")
	}, /* @__PURE__ */ e.createElement(r, {
		label: "",
		ariaLabel: h("Quality"),
		value: S,
		min: 1,
		max: 100,
		step: 1,
		defaultValue: 90,
		onChange: C
	})), /* @__PURE__ */ e.createElement(n, {
		id: "Resolution",
		title: h("Resolution")
	}, /* @__PURE__ */ e.createElement(a, {
		variant: "panel",
		value: w,
		onChange: T,
		title: h("Long edge. Output is capped at the largest decodable size.")
	})), /* @__PURE__ */ e.createElement(n, {
		id: "Output Sharpening",
		title: h("Output Sharpening"),
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(p, { gap: 2 }, /* @__PURE__ */ e.createElement(r, {
		label: h("Amount"),
		value: U,
		min: 0,
		max: 150,
		step: 1,
		defaultValue: 0,
		onChange: ve
	}), /* @__PURE__ */ e.createElement(r, {
		label: h("Radius"),
		value: W,
		min: re,
		max: 3,
		step: .1,
		defaultValue: 1,
		onChange: be
	}))), /* @__PURE__ */ e.createElement(n, {
		id: "Delivery",
		title: h("Delivery")
	}, /* @__PURE__ */ e.createElement(d, {
		value: M,
		onChange: (e) => N(Ve.find((t) => t.value === e)?.value ?? M),
		options: Ve
	}), M === "folder" && He && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, We, /* @__PURE__ */ e.createElement("span", { className: i.dest }, He), Ge, " ", /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "sm",
		onClick: () => void Re()
	}, h("Change...")))), Y.length > 0 && /* @__PURE__ */ e.createElement(n, {
		id: "Filename",
		title: h("Filename"),
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement(o, {
		full: !0,
		active: X === void 0,
		onClick: () => Z(void 0)
	}, h("Default")), Y.map((t) => /* @__PURE__ */ e.createElement(o, {
		key: t.id,
		full: !0,
		active: X === t.id,
		title: t.template,
		onClick: () => Z(t.id)
	}, t.label)))), we.map((t) => {
		let r = t.settings ?? [], a = Te[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), c = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(n, {
			key: t.id,
			title: t.label,
			defaultOpen: !1
		}, /* @__PURE__ */ e.createElement(p, { gap: 2 }, s && /* @__PURE__ */ e.createElement(f, {
			key: "enabled",
			field: s,
			value: a.enabled,
			onChange: (e) => De(t.id, "enabled", e)
		}), c.map((n) => /* @__PURE__ */ e.createElement(f, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => De(t.id, n.key, e)
		}))), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, h("No settings.")));
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", {
		className: i.summary,
		title: Ue
	}, g.length === 0 ? h("Select one or more photos in the Library to export.") : _.length === 0 ? h(v.length === 1 ? "No photo ready: the selected photo's original is missing." : "No photo ready: the selected photos' originals are missing.") : h("{count} photos ready as {format}.", {
		count: _.length,
		format: b.split("/")[1].toUpperCase()
	}), _.length > 0 && v.length > 0 && /* @__PURE__ */ e.createElement(e.Fragment, null, " ", /* @__PURE__ */ e.createElement("span", { title: h("Originals missing, so not exported: {files}", { files: v.map((e) => e.filename).join(", ") }) }, h("{count} missing.", { count: v.length })))), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement(o, {
		variant: "primary",
		full: !0,
		onClick: () => void ze(),
		disabled: I || _.length === 0
	}, I && z ? h("Exporting {done}/{total}...", {
		done: z.done,
		total: z.total
	}) : _.length > 0 ? h("Export {count}", { count: _.length }) : h("Export")), I && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: Be,
		disabled: fe
	}, /* @__PURE__ */ e.createElement("span", { className: i.oneLine }, h("Cancel"))), xe ? /* @__PURE__ */ e.createElement("form", {
		className: i.presetForm,
		onSubmit: (e) => {
			e.preventDefault(), Fe();
		}
	}, /* @__PURE__ */ e.createElement("div", { className: i.presetName }, /* @__PURE__ */ e.createElement(s, {
		value: q,
		onChange: J,
		placeholder: h("Preset name"),
		"aria-label": h("Export preset name"),
		autoFocus: !0,
		onKeyDown: (e) => {
			e.key === "Escape" && Ie();
		}
	})), /* @__PURE__ */ e.createElement(o, {
		type: "submit",
		size: "sm",
		disabled: !q.trim()
	}, h("Save")), /* @__PURE__ */ e.createElement(o, {
		type: "button",
		variant: "ghost",
		size: "sm",
		title: h("Cancel"),
		"aria-label": h("Cancel new preset"),
		onClick: Ie
	}, "×")) : /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: () => K(!0),
		title: h("Save current settings as a preset")
	}, /* @__PURE__ */ e.createElement("span", { className: i.oneLine }, h("Save...")))), /* @__PURE__ */ e.createElement("p", {
		role: "status",
		"aria-live": "polite",
		className: V ? `${i.status} ${i.statusShown}` : i.status
	}, V), /* @__PURE__ */ e.createElement(c, { failures: pe }), he && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: () => void t.project.reveal(he)
	}, h("Open Folder"))));
}
//#endregion
//#region src/index.tsx
var m = "core.export", h = "safelight.export.styles";
function g(e) {
	n(e), e.registerStylesheet({
		id: h,
		css: o(e.ui.tokens)
	}), e.registerPanel({
		id: m,
		title: "Export",
		component: p,
		defaultDock: {
			module: "library",
			direction: "right",
			order: 1,
			width: 280
		}
	});
}
//#endregion
export { m as PANEL_ID, h as STYLESHEET_ID, g as activate };

//# sourceMappingURL=index.js.map