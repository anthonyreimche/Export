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
}], te = "safelight-export";
function ne(e, t) {
	return Number.isFinite(e) ? Math.min(100, Math.max(1, Math.round(e))) : t;
}
function re(e, t) {
	return Number.isFinite(e) ? Math.max(0, Math.round(e)) : t;
}
var ie = .3;
function ae(e, t) {
	return Number.isFinite(e) ? Math.max(ie, Math.round(e * 10) / 10) : t;
}
var u = "sessions.folders";
function oe() {
	let [n, r] = e.useState(() => t.variables.get(u)?.value?.output ?? null);
	return e.useEffect(() => t.variables.subscribe(u, (e) => r(e.value?.output ?? null)), []), n;
}
async function se(e) {
	let n = t.stores.useProjectStore.getState().root;
	for (let t of e.split("/").filter(Boolean)) {
		if (!n) return null;
		n = await n.getDirectoryHandle(t, { create: !0 });
	}
	return n;
}
function ce({ field: n, value: r, onChange: i }) {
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
function d() {
	let { Panel: n, Slider: r, ResolutionControl: a } = t.components, { Button: o, TextInput: s, SegmentedControl: u, Stack: d } = t.ui, { useSettings: f } = t.stores, p = t.catalog.useTargetPhotos(), m = () => f.getState(), [h, g] = e.useState(() => m().exportFormat), [_, le] = e.useState(() => ne(m().exportQuality, 90)), v = (e) => le((t) => ne(e, t)), [y, b] = e.useState(() => m().exportLongEdge), [x, S] = e.useState(() => m().exportTiffBitDepth), [C, w] = e.useState(() => m().exportPngBitDepth), [T, E] = e.useState(() => m().exportColorSpace), ue = f((e) => e.exportIncludeMetadata), D = f((e) => e.exportIncludeLocation);
	e.useEffect(() => f.subscribe((e, t) => {
		e.exportFormat !== t.exportFormat && g(e.exportFormat), e.exportQuality !== t.exportQuality && v(e.exportQuality), e.exportLongEdge !== t.exportLongEdge && b(e.exportLongEdge), e.exportTiffBitDepth !== t.exportTiffBitDepth && S(e.exportTiffBitDepth), e.exportPngBitDepth !== t.exportPngBitDepth && w(e.exportPngBitDepth), e.exportColorSpace !== t.exportColorSpace && E(e.exportColorSpace);
	}), [f]);
	let [O, k] = e.useState("folder"), [A, de] = e.useState(null), j = oe(), [M, fe] = e.useState(!1), N = e.useRef(null), [pe, P] = e.useState(!1), [F, I] = e.useState(null), [L, R] = e.useState(null), [me, z] = e.useState(void 0), [B, V] = e.useState(null), [H, he] = e.useState(0), ge = (e) => he((t) => re(e, t)), [U, _e] = e.useState(1), ve = (e) => _e((t) => ae(e, t)), W = f((e) => e.exportPresets), [ye, G] = e.useState(!1), [K, q] = e.useState(""), be = t.registry.use((e) => e.exportProcessors), xe = t.registry.use((e) => e.filenameTemplates), Se = e.useMemo(() => Object.values(be).sort((e, t) => e.order - t.order), [be]), J = e.useMemo(() => Object.values(xe), [xe]), [Ce, we] = e.useState({}), [Y, X] = e.useState();
	e.useEffect(() => {
		Y !== void 0 && !J.some((e) => e.id === Y) && X(void 0);
	}, [J, Y]);
	let Te = (e, t, n) => {
		we((r) => ({
			...r,
			[e]: {
				...r[e] ?? {},
				[t]: n
			}
		}));
	}, Ee = h === "image/jpeg" || h === "image/webp", Z = h === "image/tiff", De = Z || h === "image/png", Oe = Z ? x : C, ke = Z ? S : w, Ae = {
		format: h,
		tiffBitDepth: x,
		pngBitDepth: C
	}, je = t.export.proPhotoAt8Bit({
		...Ae,
		colorSpace: T
	}), Q = j !== null;
	e.useEffect(() => {
		p.length === 1 && (O === "zip" || O === "folder" && !Q) && k("files");
	}, [
		p.length,
		O,
		Q
	]);
	let Me = (e) => {
		g(e.format), v(e.quality), b(e.longEdge), ge(e.sharpenAmount), ve(e.sharpenRadius), E(e.colorSpace), e.tiffBitDepth && S(e.tiffBitDepth), e.pngBitDepth && w(e.pngBitDepth);
	}, Ne = () => {
		let e = K.trim();
		if (!e) return;
		let n = {
			name: e,
			format: h,
			quality: _,
			longEdge: y,
			colorSpace: T,
			sharpenAmount: H,
			sharpenRadius: U,
			tiffBitDepth: x,
			pngBitDepth: C
		}, r = W.filter((t) => t.name !== e);
		t.appSettings.update({ exportPresets: [...r, n] }), G(!1), q("");
	}, $ = () => {
		G(!1), q("");
	}, Pe = (e) => {
		t.appSettings.update({ exportPresets: W.filter((t) => t.name !== e) });
	}, Fe = async () => {
		let e = await t.project.pickDirectory(te);
		e && (de(e), k("folder"));
	}, Ie = async () => {
		if (M || p.length === 0) return;
		let e = A;
		if (O === "folder" && !e && j !== null) {
			try {
				e = await se(j);
			} catch (e) {
				console.error("[export] couldn't open the session's Output folder:", e);
			}
			if (!e) {
				R(`Couldn't open the session's ${j} folder.`);
				return;
			}
		} else if (O === "folder" && !e) {
			if (e = await t.project.pickDirectory(te), !e) return;
			de(e);
		}
		let n = new AbortController();
		N.current = n, fe(!0), P(!1), R(null), z(void 0), V(null), I({
			done: 0,
			total: p.length
		});
		let r = {
			...Ae,
			quality: _ / 100,
			longEdge: y,
			bundle: O === "zip",
			delivery: O,
			colorSpace: T,
			processorSettings: Ce,
			filenameTemplateId: Y,
			sharpenAmount: H,
			sharpenRadius: U,
			includeMetadata: ue,
			includeLocation: D
		};
		try {
			let i = await t.export.exportPhotos(p, r, (e) => I({
				done: e.done,
				total: e.total
			}), e ?? void 0, { signal: n.signal });
			if (R(t.export.describeResult(i)), z(i.failures), O === "folder" && i.exported > 0) {
				let n = e ? t.project.pathOf(e) : null;
				n && V(n);
			}
		} catch (e) {
			R(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
		} finally {
			N.current = null, fe(!1), P(!1), I(null);
		}
	}, Le = () => {
		N.current?.abort(), P(!0);
	}, Re = [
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
			title: A === null ? j === null ? "A folder picker opens on export." : "Saves into the session's Output folder." : "Saves into the picked folder."
		}
	].filter((e) => p.length !== 1 || e.value === "files" || e.value === "folder" && Q), ze = A?.name ?? j, Be = (ue ? D ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences ▸ Export." : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences ▸ Export." : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences ▸ Export.") + " Everything is rendered locally; nothing leaves your device.";
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, W.length > 0 && /* @__PURE__ */ e.createElement(n, { title: "Preset" }, /* @__PURE__ */ e.createElement("div", { className: i.stack }, W.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.name,
		className: i.presetRow
	}, /* @__PURE__ */ e.createElement("div", { className: i.grow }, /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: () => Me(t)
	}, t.name)), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "sm",
		onClick: () => Pe(t.name),
		title: "Delete preset",
		"aria-label": `Delete preset ${t.name}`
	}, "×"))))), /* @__PURE__ */ e.createElement(n, { title: "Format" }, /* @__PURE__ */ e.createElement(u, {
		value: h,
		onChange: (e) => g(l.find((t) => t.value === e)?.value ?? h),
		options: l
	}), je && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, "ProPhoto at 8 bits can band in smooth gradients."), /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: () => {
			g("image/tiff"), S(16);
		}
	}, "Use 16-bit TIFF"))), De && /* @__PURE__ */ e.createElement(n, { title: "Bit Depth" }, /* @__PURE__ */ e.createElement(u, {
		value: String(Oe),
		onChange: (e) => ke(e === "16" ? 16 : 8),
		options: ee
	})), Ee && /* @__PURE__ */ e.createElement(n, { title: "Quality" }, /* @__PURE__ */ e.createElement(r, {
		label: "",
		ariaLabel: "Quality",
		value: _,
		min: 1,
		max: 100,
		step: 1,
		defaultValue: 90,
		onChange: v
	})), /* @__PURE__ */ e.createElement(n, { title: "Resolution" }, /* @__PURE__ */ e.createElement(a, {
		variant: "panel",
		value: y,
		onChange: b,
		title: "Long edge. Output is capped at the largest decodable size."
	})), /* @__PURE__ */ e.createElement(n, {
		title: "Output Sharpening",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(d, { gap: 2 }, /* @__PURE__ */ e.createElement(r, {
		label: "Amount",
		value: H,
		min: 0,
		max: 150,
		step: 1,
		defaultValue: 0,
		onChange: ge
	}), /* @__PURE__ */ e.createElement(r, {
		label: "Radius",
		value: U,
		min: ie,
		max: 3,
		step: .1,
		defaultValue: 1,
		onChange: ve
	}))), /* @__PURE__ */ e.createElement(n, { title: "Delivery" }, /* @__PURE__ */ e.createElement(u, {
		value: O,
		onChange: (e) => k(Re.find((t) => t.value === e)?.value ?? O),
		options: Re
	}), O === "folder" && ze && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, "Saving to ", /* @__PURE__ */ e.createElement("span", { className: i.dest }, ze), ".", " ", /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "sm",
		onClick: () => void Fe()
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
	}, t.label)))), Se.map((t) => {
		let r = t.settings ?? [], a = Ce[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), c = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(n, {
			key: t.id,
			title: t.label,
			defaultOpen: !1
		}, /* @__PURE__ */ e.createElement(d, { gap: 2 }, s && /* @__PURE__ */ e.createElement(ce, {
			key: "enabled",
			field: s,
			value: a.enabled,
			onChange: (e) => Te(t.id, "enabled", e)
		}), c.map((n) => /* @__PURE__ */ e.createElement(ce, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => Te(t.id, n.key, e)
		}))), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, "No settings."));
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", {
		className: i.summary,
		title: Be
	}, p.length === 0 ? "Select one or more photos in the Library to export." : `${p.length} photo${p.length === 1 ? "" : "s"} ready as ${h.split("/")[1].toUpperCase()}.`), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement(o, {
		variant: "primary",
		full: !0,
		onClick: () => void Ie(),
		disabled: M || p.length === 0
	}, M && F ? `Exporting ${F.done}/${F.total}...` : p.length > 0 ? `Export ${p.length}` : "Export"), M && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: Le,
		disabled: pe
	}, "Cancel"), ye ? /* @__PURE__ */ e.createElement("form", {
		className: i.presetForm,
		onSubmit: (e) => {
			e.preventDefault(), Ne();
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
		className: L ? `${i.status} ${i.statusShown}` : i.status
	}, L), /* @__PURE__ */ e.createElement(c, { failures: me }), B && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: () => void t.project.reveal(B)
	}, "Open Folder")));
}
//#endregion
//#region src/index.tsx
var f = "core.export", p = "safelight.export.styles";
function m(e) {
	n(e), e.registerStylesheet({
		id: p,
		css: o(e.ui.tokens)
	}), e.registerPanel({
		id: f,
		title: "Export",
		component: d,
		defaultDock: {
			module: "library",
			direction: "right",
			order: 1,
			width: 280
		}
	});
}
//#endregion
export { f as PANEL_ID, p as STYLESHEET_ID, m as activate };

//# sourceMappingURL=index.js.map