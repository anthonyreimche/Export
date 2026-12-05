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
function c({ failures: t }) {
	if (!t || t.length === 0) return null;
	let n = t.length - s;
	return /* @__PURE__ */ e.createElement("ul", { className: i.failures }, t.slice(0, s).map(({ filename: t, reason: n }, r) => /* @__PURE__ */ e.createElement("li", {
		key: `${t}-${r}`,
		className: i.failure,
		title: `${t}: ${n}`
	}, t, ": ", n)), n > 0 && /* @__PURE__ */ e.createElement("li", null, "and ", n, " more."));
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
function se({ field: n, value: r, onChange: i }) {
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
function f() {
	let { Panel: n, Slider: r, ResolutionControl: a } = t.components, { Button: o, TextInput: s, SegmentedControl: d, Stack: f } = t.ui, { useSettings: p } = t.stores, m = t.catalog.useTargetPhotos(), h = m.filter((e) => !e.missing), g = m.filter((e) => e.missing), _ = () => p.getState(), [v, y] = e.useState(() => _().exportFormat), [b, ce] = e.useState(() => te(_().exportQuality, 90)), x = (e) => ce((t) => te(e, t)), [S, C] = e.useState(() => _().exportLongEdge), [w, T] = e.useState(() => _().exportTiffBitDepth), [E, D] = e.useState(() => _().exportPngBitDepth), [O, le] = e.useState(() => _().exportColorSpace), ue = p((e) => e.exportIncludeMetadata), k = p((e) => e.exportIncludeLocation);
	e.useEffect(() => p.subscribe((e, t) => {
		e.exportFormat !== t.exportFormat && y(e.exportFormat), e.exportQuality !== t.exportQuality && x(e.exportQuality), e.exportLongEdge !== t.exportLongEdge && C(e.exportLongEdge), e.exportTiffBitDepth !== t.exportTiffBitDepth && T(e.exportTiffBitDepth), e.exportPngBitDepth !== t.exportPngBitDepth && D(e.exportPngBitDepth), e.exportColorSpace !== t.exportColorSpace && le(e.exportColorSpace);
	}), [p]);
	let [A, j] = e.useState("folder"), [M, de] = e.useState(null), N = ae(), [P, fe] = e.useState(!1), F = e.useRef(null), [pe, I] = e.useState(!1), [L, R] = e.useState(null), [z, B] = e.useState(null), [me, V] = e.useState(void 0), [he, ge] = e.useState(null), [H, _e] = e.useState(0), ve = (e) => _e((t) => ne(e, t)), [U, ye] = e.useState(1), be = (e) => ye((t) => ie(e, t)), W = p((e) => e.exportPresets), [xe, G] = e.useState(!1), [K, q] = e.useState(""), Se = t.registry.use((e) => e.exportProcessors), Ce = t.registry.use((e) => e.filenameTemplates), we = e.useMemo(() => Object.values(Se).sort((e, t) => e.order - t.order), [Se]), J = e.useMemo(() => Object.values(Ce), [Ce]), [Te, Ee] = e.useState({}), [Y, X] = e.useState();
	e.useEffect(() => {
		Y !== void 0 && !J.some((e) => e.id === Y) && X(void 0);
	}, [J, Y]);
	let De = (e, t, n) => {
		Ee((r) => ({
			...r,
			[e]: {
				...r[e] ?? {},
				[t]: n
			}
		}));
	}, Oe = v === "image/jpeg" || v === "image/webp", Z = v === "image/tiff", ke = Z || v === "image/png", Ae = Z ? w : E, je = Z ? T : D, Me = {
		format: v,
		tiffBitDepth: w,
		pngBitDepth: E
	}, Ne = t.export.proPhotoAt8Bit({
		...Me,
		colorSpace: O
	}), Q = N !== null;
	e.useEffect(() => {
		m.length === 1 && (A === "zip" || A === "folder" && !Q) && j("files");
	}, [
		m.length,
		A,
		Q
	]);
	let Pe = (e) => {
		y(e.format), x(e.quality), C(e.longEdge), ve(e.sharpenAmount), be(e.sharpenRadius), le(e.colorSpace), e.tiffBitDepth && T(e.tiffBitDepth), e.pngBitDepth && D(e.pngBitDepth);
	}, Fe = () => {
		let e = K.trim();
		if (!e) return;
		let n = {
			name: e,
			format: v,
			quality: b,
			longEdge: S,
			colorSpace: O,
			sharpenAmount: H,
			sharpenRadius: U,
			tiffBitDepth: w,
			pngBitDepth: E
		}, r = W.filter((t) => t.name !== e);
		t.appSettings.update({ exportPresets: [...r, n] }), G(!1), q("");
	}, $ = () => {
		G(!1), q("");
	}, Ie = (e) => {
		t.appSettings.update({ exportPresets: W.filter((t) => t.name !== e) });
	}, Le = async () => {
		let e = await t.project.pickDirectory(u);
		e && (de(e), j("folder"));
	}, Re = async () => {
		if (P || h.length === 0) return;
		let e = M;
		if (A === "folder" && !e && N !== null) {
			try {
				e = await oe(N);
			} catch (e) {
				console.error("[export] couldn't open the session's Output folder:", e);
			}
			if (!e) {
				B(`Couldn't open the session's ${N} folder.`);
				return;
			}
		} else if (A === "folder" && !e) {
			if (e = await t.project.pickDirectory(u), !e) return;
			de(e);
		}
		let n = new AbortController();
		F.current = n, fe(!0), I(!1), B(null), V(void 0), ge(null), R({
			done: 0,
			total: h.length
		});
		let r = {
			...Me,
			quality: b / 100,
			longEdge: S,
			bundle: A === "zip",
			delivery: A,
			colorSpace: O,
			processorSettings: Te,
			filenameTemplateId: Y,
			sharpenAmount: H,
			sharpenRadius: U,
			includeMetadata: ue,
			includeLocation: k
		};
		try {
			let i = await t.export.exportPhotos(m, r, (e) => R({
				done: e.done,
				total: e.total
			}), e ?? void 0, { signal: n.signal });
			if (B(t.export.describeResult(i)), V(i.failures), A === "folder" && i.exported > 0) {
				let n = e ? t.project.pathOf(e) : null;
				n && ge(n);
			}
		} catch (e) {
			B(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
		} finally {
			F.current = null, fe(!1), I(!1), R(null);
		}
	}, ze = () => {
		F.current?.abort(), I(!0);
	}, Be = [
		{
			value: "zip",
			label: "ZIP",
			title: "All photos in a single ZIP download."
		},
		{
			value: "files",
			label: "Files",
			title: "One download prompt per photo."
		},
		{
			value: "folder",
			label: "Folder",
			title: M === null ? N === null ? "A folder picker opens on export." : "Saves into the session's Output folder." : "Saves into the picked folder."
		}
	].filter((e) => m.length !== 1 || e.value === "files" || e.value === "folder" && Q), Ve = M?.name ?? N, He = (ue ? k ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences ▸ Export." : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences ▸ Export." : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences ▸ Export.") + " Everything is rendered locally; nothing leaves your device.";
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, W.length > 0 && /* @__PURE__ */ e.createElement(n, { title: "Preset" }, /* @__PURE__ */ e.createElement("div", { className: i.stack }, W.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.name,
		className: i.presetRow
	}, /* @__PURE__ */ e.createElement("div", { className: i.grow }, /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: () => Pe(t)
	}, t.name)), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "sm",
		onClick: () => Ie(t.name),
		title: "Delete preset",
		"aria-label": `Delete preset ${t.name}`
	}, "×"))))), /* @__PURE__ */ e.createElement(n, { title: "Format" }, /* @__PURE__ */ e.createElement(d, {
		value: v,
		onChange: (e) => y(l.find((t) => t.value === e)?.value ?? v),
		options: l
	}), Ne && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, "ProPhoto at 8 bits can band in smooth gradients."), /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: () => {
			y("image/tiff"), T(16);
		}
	}, "Use 16-bit TIFF"))), ke && /* @__PURE__ */ e.createElement(n, { title: "Bit Depth" }, /* @__PURE__ */ e.createElement(d, {
		value: String(Ae),
		onChange: (e) => je(e === "16" ? 16 : 8),
		options: ee
	})), Oe && /* @__PURE__ */ e.createElement(n, { title: "Quality" }, /* @__PURE__ */ e.createElement(r, {
		label: "",
		ariaLabel: "Quality",
		value: b,
		min: 1,
		max: 100,
		step: 1,
		defaultValue: 90,
		onChange: x
	})), /* @__PURE__ */ e.createElement(n, { title: "Resolution" }, /* @__PURE__ */ e.createElement(a, {
		variant: "panel",
		value: S,
		onChange: C,
		title: "Long edge. Output is capped at the largest decodable size."
	})), /* @__PURE__ */ e.createElement(n, {
		title: "Output Sharpening",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(f, { gap: 2 }, /* @__PURE__ */ e.createElement(r, {
		label: "Amount",
		value: H,
		min: 0,
		max: 150,
		step: 1,
		defaultValue: 0,
		onChange: ve
	}), /* @__PURE__ */ e.createElement(r, {
		label: "Radius",
		value: U,
		min: re,
		max: 3,
		step: .1,
		defaultValue: 1,
		onChange: be
	}))), /* @__PURE__ */ e.createElement(n, { title: "Delivery" }, /* @__PURE__ */ e.createElement(d, {
		value: A,
		onChange: (e) => j(Be.find((t) => t.value === e)?.value ?? A),
		options: Be
	}), A === "folder" && Ve && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, "Saving to ", /* @__PURE__ */ e.createElement("span", { className: i.dest }, Ve), ".", " ", /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "sm",
		onClick: () => void Le()
	}, "Change..."))), J.length > 0 && /* @__PURE__ */ e.createElement(n, {
		title: "Filename",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement(o, {
		full: !0,
		active: Y === void 0,
		onClick: () => X(void 0)
	}, "Default"), J.map((t) => /* @__PURE__ */ e.createElement(o, {
		key: t.id,
		full: !0,
		active: Y === t.id,
		title: t.template,
		onClick: () => X(t.id)
	}, t.label)))), we.map((t) => {
		let r = t.settings ?? [], a = Te[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), c = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(n, {
			key: t.id,
			title: t.label,
			defaultOpen: !1
		}, /* @__PURE__ */ e.createElement(f, { gap: 2 }, s && /* @__PURE__ */ e.createElement(se, {
			key: "enabled",
			field: s,
			value: a.enabled,
			onChange: (e) => De(t.id, "enabled", e)
		}), c.map((n) => /* @__PURE__ */ e.createElement(se, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => De(t.id, n.key, e)
		}))), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, "No settings."));
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", {
		className: i.summary,
		title: He
	}, m.length === 0 ? "Select one or more photos in the Library to export." : h.length === 0 ? `No photo ready: the selected ${g.length === 1 ? "photo's original is" : "photos' originals are"} missing.` : `${h.length} photo${h.length === 1 ? "" : "s"} ready as ${v.split("/")[1].toUpperCase()}.`, h.length > 0 && g.length > 0 && /* @__PURE__ */ e.createElement(e.Fragment, null, " ", /* @__PURE__ */ e.createElement("span", { title: `Originals missing, so not exported: ${g.map((e) => e.filename).join(", ")}` }, g.length, " missing."))), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement(o, {
		variant: "primary",
		full: !0,
		onClick: () => void Re(),
		disabled: P || h.length === 0
	}, P && L ? `Exporting ${L.done}/${L.total}...` : h.length > 0 ? `Export ${h.length}` : "Export"), P && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: ze,
		disabled: pe
	}, "Cancel"), xe ? /* @__PURE__ */ e.createElement("form", {
		className: i.presetForm,
		onSubmit: (e) => {
			e.preventDefault(), Fe();
		}
	}, /* @__PURE__ */ e.createElement("div", { className: i.presetName }, /* @__PURE__ */ e.createElement(s, {
		value: K,
		onChange: q,
		placeholder: "Preset name",
		"aria-label": "Export preset name",
		autoFocus: !0,
		onKeyDown: (e) => {
			e.key === "Escape" && $();
		}
	})), /* @__PURE__ */ e.createElement(o, {
		type: "submit",
		size: "sm",
		disabled: !K.trim()
	}, "Save"), /* @__PURE__ */ e.createElement(o, {
		type: "button",
		variant: "ghost",
		size: "sm",
		title: "Cancel",
		"aria-label": "Cancel new preset",
		onClick: $
	}, "×")) : /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: () => G(!0),
		title: "Save current settings as a preset"
	}, "Save...")), /* @__PURE__ */ e.createElement("p", {
		role: "status",
		"aria-live": "polite",
		className: z ? `${i.status} ${i.statusShown}` : i.status
	}, z), /* @__PURE__ */ e.createElement(c, { failures: me }), he && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: () => void t.project.reveal(he)
	}, "Open Folder")));
}
//#endregion
//#region src/index.tsx
var p = "core.export", m = "safelight.export.styles";
function h(e) {
	n(e), e.registerStylesheet({
		id: m,
		css: o(e.ui.tokens)
	}), e.registerPanel({
		id: p,
		title: "Export",
		component: f,
		defaultDock: {
			module: "library",
			direction: "right",
			order: 1,
			width: 280
		}
	});
}
//#endregion
export { p as PANEL_ID, m as STYLESHEET_ID, h as activate };

//# sourceMappingURL=index.js.map