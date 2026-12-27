// Main Workbench Controller — AimHfcLabel Local v1.0.1 (Zero Inline Styles, CSP connect-src 'none')
import { APP_VERSION, DEFAULT_QR_CAPTION, MODE_SPECS, SERVICING_ONLY_VERBATIM } from './aim-constants.mjs';
import { evaluateAimLabel, SUBSECTORS } from './aim-rules.mjs';
import { generateMultiUpSheetPdf, generateSingleLabelPdf } from './cmyk-pdf-writer.mjs';
import { generateLabelR12Dxf } from './dxf-writer.mjs';
import {
  downloadDxfFile, downloadJsonFile, downloadPdfBytes, downloadPngFromSvg, downloadSvgFile,
  mountSvgSafely, sanitizeFilename, wireAboutModal
} from './export-utils.mjs';
import { REFRIGERANT_PRESETS } from './gwp-calculator.mjs';
import { applyModeSwitchPreservingUserInput, clonePreset, createBlankState, parseImportedAimJson, PRESETS } from './presets.mjs';
import { renderLabelSvg } from './svg-renderer.mjs';

const state = clonePreset('res_split_r454b_qr');
const $ = (id) => document.getElementById(id);

const SCALAR_BINDINGS = [
  ['label-mode', 'labelMode', 'select'],
  ['color-mode', 'colorMode', 'select'],
  ['subsector', 'subsector', 'select'],
  ['entity-role', 'entityRole', 'select'],
  ['component-type', 'componentType', 'select'],
  ['refrigerant-preset', 'refrigerantPreset', 'select'],
  ['custom-blend-spec', 'customBlendSpec', 'text'],
  ['chemical-display', 'chemicalDisplay', 'text'],
  ['mfg-date', 'mfgDate', 'text'],
  ['field-charge-blank', 'fieldChargeBlank', 'check'],
  ['model-year', 'modelYear', 'text'],
  ['charge-value', 'chargeValue', 'text'],
  ['charge-unit', 'chargeUnit', 'select'],
  ['charge-band', 'chargeBand', 'select'],
  ['cascade-high-side', 'cascadeHighSide', 'check'],
  ['pre2025-components', 'pre2025Components', 'check'],
  ['semiconductor-lte100', 'semiconductorLte100', 'check'],
  ['lab-centrifuge', 'labCentrifuge', 'check'],
  ['building-permit-2023', 'buildingPermit2023', 'check'],
  ['ul621-scope', 'ul621Scope', 'check'],
  ['aerosol-exempt-use', 'aerosolExemptUse', 'check'],
  ['ice-type', 'iceType', 'select'],
  ['harvest-rate', 'harvestRate', 'text'],
  ['harvest-band', 'harvestBand', 'select'],
  ['temp-min-c', 'tempMinC', 'text'],
  ['temp-max-c', 'tempMaxC', 'text'],
  ['foam-gwp-claim', 'foamGwpClaim', 'select'],
  ['foam-weights-text', 'foamWeightsText', 'text'],
  ['oem-name', 'oemName', 'text'],
  ['model-number', 'modelNumber', 'text'],
  ['serial-number', 'serialNumber', 'text'],
  ['qr-enabled', 'qrEnabled', 'check'],
  ['qr-url', 'qrUrl', 'text'],
  ['qr-caption', 'qrCaption', 'text'],
  ['include-bleed', 'includeBleed', 'check'],
  ['include-cutline', 'includeCutline', 'check']
];

let lastEval = null;
let activePresetId = 'res_split_r454b_qr';

function setStatus(msg) {
  const el = $('export-status');
  if (el) el.textContent = msg;
}

function populateSelectIfEmpty(id, entries) {
  const sel = $(id);
  if (!sel || sel.options.length > 0) return;
  for (const [val, label] of entries) {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = label;
    sel.appendChild(opt);
  }
}

function buildPresetButtons() {
  const bar = $('preset-bar');
  if (!bar) return;
  if (bar.querySelectorAll('[data-preset]').length === 0) {
    bar.replaceChildren();
    for (const p of Object.values(PRESETS)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm';
      btn.dataset.preset = p.id;
      btn.textContent = p.label;
      bar.appendChild(btn);
    }
  }
  bar.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.preset;
      if (!PRESETS[id]) return;
      activePresetId = id;
      Object.assign(state, createBlankState(), clonePreset(id));
      hydrateFormFromState();
      renderAll();
      setStatus(`Loaded preset: ${PRESETS[id].label}`);
    });
  });
}

const PERMIT_2023_SUBSECTORS = new Set([
  'rachp_vrf', 'rachp_chiller_icerink', 'rachp_chiller_ipr',
  'rachp_ipr_no_chiller', 'rachp_cold_storage', 'rachp_supermarket'
]);

function getSectionFlags(sub, role) {
  const hasPre2025 = role === 'system' && (sub.id === 'rachp_res_lc_ac_hp_split' || sub.id === 'rachp_vrf');
  const hasPermit2023 = role === 'system' && PERMIT_2023_SUBSECTORS.has(sub.id);
  const hasSemi100 = sub.id === 'rachp_chiller_ipr' || sub.id === 'rachp_ipr_no_chiller';
  const hasLabCentrifuge = sub.id === 'rachp_ipr_no_chiller' && role === 'product';
  const hasUl621 = sub.id === 'rachp_food_proc_self';
  const hasCascade = Boolean(sub.requiresCharge200lb && role === 'system');
  const hasFieldChargeBlank = role === 'system' && !sub.isMvacModelYear;
  const hasAerosolExempt = sub.id === 'aerosol_general';
  const hasAnyRachpExemption = hasPre2025 || hasPermit2023 || hasSemi100 || hasLabCentrifuge || hasUl621;
  return {
    hasPre2025, hasPermit2023, hasSemi100, hasLabCentrifuge, hasUl621,
    hasCascade, hasFieldChargeBlank, hasAerosolExempt, hasAnyRachpExemption
  };
}

function syncSectionVisibility() {
  const mode = state.labelMode;
  const spec = MODE_SPECS[mode] || MODE_SPECS.nameplate_5x3_qr;
  const sub = SUBSECTORS[state.subsector] || SUBSECTORS.rachp_res_lc_ac_hp_split;
  const flags = getSectionFlags(sub, state.entityRole);

  document.querySelectorAll('[data-section]').forEach((el) => {
    const tokens = String(el.dataset.section || '').split(/[\s,]+/).filter(Boolean);
    let visible = false;
    for (const tk of tokens) {
      if (tk === mode) visible = true;
      else if (tk === 'rachp' && sub.sector === 'rachp') visible = true;
      else if (tk === 'rachp_exemptions' && flags.hasAnyRachpExemption) visible = true;
      else if (tk === 'exempt_pre2025' && flags.hasPre2025) visible = true;
      else if (tk === 'exempt_permit2023' && flags.hasPermit2023) visible = true;
      else if (tk === 'exempt_semi100' && flags.hasSemi100) visible = true;
      else if (tk === 'exempt_lab_centrifuge' && flags.hasLabCentrifuge) visible = true;
      else if (tk === 'exempt_ul621' && flags.hasUl621) visible = true;
      else if (tk === 'cascade_high_side' && flags.hasCascade) visible = true;
      else if (tk === 'field_charge_blank' && flags.hasFieldChargeBlank) visible = true;
      else if (tk === 'aerosol_exempt' && flags.hasAerosolExempt) visible = true;
      else if (tk === 'charge' && (sub.requiresCharge200lb || sub.requiresCharge500g || sub.id === 'rachp_chiller_ipr')) visible = true;
      else if (tk === 'ice' && sub.requiresIce) visible = true;
      else if (tk === 'ipr' && sub.requiresTemp) visible = true;
      else if (tk === 'component' && state.entityRole === 'specified_component') visible = true;
      else if (tk === 'foam' && (sub.sector === 'foam' || sub.sector === 'aerosol')) visible = true;
      else if (tk === 'qr' && spec.supportsQr) visible = true;
      else if (tk === 'date') visible = true;
      else if (tk === 'mvac' && sub.isMvacModelYear) visible = true;
      else if (tk === 'non_mvac' && !sub.isMvacModelYear) visible = true;
      else if (tk === 'custom_blend' && state.refrigerantPreset === 'custom_blend') visible = true;
    }
    el.classList.toggle('hidden', !visible);
  });

  const bandSel = $('charge-band');
  if (bandSel) {
    const allowed = sub.requiresCharge200lb
      ? new Set(['exact', 'gte_200lb', 'lt_200lb'])
      : (sub.requiresCharge500g ? new Set(['exact', 'lte_500g', 'gt_500g']) : new Set(['exact']));
    for (const opt of bandSel.options) {
      const ok = allowed.has(opt.value);
      opt.hidden = !ok;
      opt.disabled = !ok;
    }
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === activePresetId);
  });
}

function hydrateFormFromState() {
  for (const [id, key, kind] of SCALAR_BINDINGS) {
    const el = $(id);
    if (!el) continue;
    if (kind === 'check') el.checked = Boolean(state[key]);
    else el.value = state[key] ?? '';
  }
  syncSectionVisibility();
}

function renderComplianceBanner(ev) {
  const el = $('compliance-banner');
  if (!el) return;
  if (!ev.ok) {
    el.className = 'compliance-banner err';
    el.textContent = `BLOCKED — ${ev.errors[0]?.code || 'ERROR'}: ${ev.errors[0]?.message || 'Resolve errors.'}`;
  } else if (ev.servicingOnlyRequired) {
    el.className = 'compliance-banner warn';
    el.textContent = `SERVICING COMPONENT ONLY (§84.58(b)) — Mandatory banner locked: "${SERVICING_ONLY_VERBATIM}"`;
  } else {
    const phase = ev.rule ? ev.rule.phaseLabel : '40 CFR §84.58 compliant';
    el.className = 'compliance-banner ok';
    el.textContent = `COMPLIANT — ${ev.gwpInfo.canonicalCode} (GWP ${ev.gwpInfo.displayGwp}) passes ${phase}.`;
  }
}

function renderSpecSummary(ev) {
  const box = $('spec-summary');
  if (!box) return;
  box.replaceChildren();
  const trimText = ev.trim ? `${ev.trim.wIn}" x ${ev.trim.hIn}" (${ev.trim.multiUpLabel})` : 'Blocked';
  const inkText = state.colorMode === 'cmyk_industrial'
    ? 'DeviceCMYK 0 RGB · Black + Safety Yellow (0, 0.12, 0.95, 0) · 100% Tz'
    : 'DeviceCMYK 0 RGB · Mono Etch / Thermal Black (0, 0, 0, 1) · 100% Tz';
  const sellText = ev.sellThroughCutoff ? `§84.54(b) 3-Yr Sell-Through Cutoff: ${ev.sellThroughCutoff}` : 'Field-installed system (§84.54(c)) — installation cutoff applies';
  const items = [
    ['Governing Rule', ev.cfr || '40 CFR Part 84 Subpart B'],
    ['Trim & Imposition', trimText],
    ['Typography & Inks', inkText],
    ['Sell-Through / Cutoff', sellText]
  ];
  for (const [label, val] of items) {
    const div = document.createElement('div');
    div.className = 'spec-item';
    const strong = document.createElement('strong');
    strong.textContent = label;
    div.append(strong, document.createTextNode(val));
    box.appendChild(div);
  }
}

function renderMathSummary(ev) {
  const box = $('math-summary');
  if (!box) return;
  box.replaceChildren();
  const rows = [];
  if (ev.gwpInfo) {
    const parts = ev.gwpInfo.breakdown.map((b) => `${b.id} ${b.pct}% x ${b.gwp} = ${b.contribution}`).join(' + ');
    rows.push(`§84.64 GWP Calculation: ${ev.gwpInfo.displayGwp} (${parts})`);
    rows.push(`Regulated Appendix A HFCs: ${ev.gwpInfo.regulatedHfcs.join(', ') || 'None (Exempt from §84.58)'}`);
  }
  if (ev.rule) {
    rows.push(`Active Phase Limit: ${ev.rule.phaseLabel}${ev.rule.complianceDate ? ` | Effective ${ev.rule.complianceDate}` : ''}`);
  }
  if (ev.qrMatrix) {
    rows.push(`Local Vector QR (ISO/IEC 18004): Version ${ev.qrMatrix.version} (${ev.qrMatrix.size}x${ev.qrMatrix.size} + 4-mod quiet zone, ECC M, Mask ${ev.qrMatrix.mask})`);
  }
  if (ev.layout?.minBodyFontSizePt < 99) {
    rows.push(`Min Layout Font Size: ${ev.layout.minBodyFontSizePt.toFixed(2)} pt (100% Tz, WinAnsi AFM verified)`);
  }
  if (rows.length === 0) rows.push('Select a subsector and refrigerant to inspect §84.64 GWP math and 91 FR 31329 limits.');
  for (const line of rows) {
    const div = document.createElement('div');
    div.className = 'math-item';
    div.textContent = line;
    box.appendChild(div);
  }
}

function renderValidationPanel(ev) {
  const panel = $('validation-panel');
  if (!panel) return;
  panel.replaceChildren();
  panel.className = `gate-box mb-10 ${ev.ok ? 'ok' : 'err'}`;
  const head = document.createElement('div');
  head.className = 'fw-700';
  head.textContent = ev.ok
    ? `COMPLIANT — ${ev.modeSpec.label} passed fail-closed 40 CFR §§84.54 / 84.58 / 84.64 checks.`
    : `BLOCKED (${ev.errors.length} error${ev.errors.length > 1 ? 's' : ''}) — Resolve flagged field(s) to unlock export:`;
  panel.appendChild(head);
  if (ev.errors.length > 0) {
    const ul = document.createElement('ul');
    ul.className = 'gate-list';
    for (const e of ev.errors) {
      const li = document.createElement('li');
      li.textContent = `[${e.code}] ${e.message}`;
      ul.appendChild(li);
    }
    panel.appendChild(ul);
  }
  if (ev.advisories.length > 0) {
    const adv = document.createElement('div');
    adv.className = 'warn-box';
    adv.textContent = ev.advisories.map((a) => `[${a.code}] ${a.message}`).join(' | ');
    panel.appendChild(adv);
  }
  const badFields = new Set(ev.errors.map((e) => e.field));
  for (const [id, key] of SCALAR_BINDINGS) {
    const el = $(id);
    if (el) el.classList.toggle('invalid', badFields.has(key));
  }
}

function renderAll() {
  syncSectionVisibility();
  const ev = evaluateAimLabel(state);
  lastEval = ev;
  renderComplianceBanner(ev);
  renderSpecSummary(ev);
  renderMathSummary(ev);
  renderValidationPanel(ev);
  mountSvgSafely($('svg-preview'), renderLabelSvg(ev.layout));
  const disabled = !ev.ok;
  for (const id of ['btn-export-pdf-1up', 'btn-export-pdf-sheet', 'btn-export-svg', 'btn-export-dxf', 'btn-export-json']) {
    if ($(id)) $(id).disabled = disabled;
  }
  if ($('btn-export-png')) $('btn-export-png').disabled = disabled || !ev.modeSpec?.supportsPng;
}

function fileSlug() {
  const tag = state.modelNumber || state.refrigerantPreset || state.subsector || 'aimhfc';
  return sanitizeFilename(`aimhfclabel-${state.labelMode}-${tag}`);
}

function sanitizeHiddenFlagsForSubsector() {
  const sub = SUBSECTORS[state.subsector];
  if (!sub) return;
  if (!sub.roles.includes(state.entityRole)) state.entityRole = sub.roles[0];
  const flags = getSectionFlags(sub, state.entityRole);
  if (!flags.hasFieldChargeBlank) state.fieldChargeBlank = false;
  if (!flags.hasCascade) state.cascadeHighSide = false;
  if (!flags.hasPre2025) state.pre2025Components = false;
  if (!flags.hasPermit2023) state.buildingPermit2023 = false;
  if (!flags.hasSemi100) state.semiconductorLte100 = false;
  if (!flags.hasLabCentrifuge) state.labCentrifuge = false;
  if (!flags.hasUl621) state.ul621Scope = false;
  if (!flags.hasAerosolExempt) state.aerosolExemptUse = false;

  const allowedBands = sub.requiresCharge200lb
    ? ['exact', 'gte_200lb', 'lt_200lb']
    : (sub.requiresCharge500g ? ['exact', 'lte_500g', 'gt_500g'] : ['exact']);
  if (!allowedBands.includes(state.chargeBand)) state.chargeBand = 'exact';
}

function wireEvents() {
  for (const [id, key, kind] of SCALAR_BINDINGS) {
    const el = $(id);
    if (!el) continue;
    const onUpdate = () => {
      activePresetId = '';
      if (key === 'labelMode' && MODE_SPECS[el.value]) {
        applyModeSwitchPreservingUserInput(state, el.value);
        sanitizeHiddenFlagsForSubsector();
        hydrateFormFromState();
      } else if (key === 'subsector') {
        state.subsector = el.value;
        sanitizeHiddenFlagsForSubsector();
        hydrateFormFromState();
      } else if (key === 'entityRole') {
        state.entityRole = el.value;
        sanitizeHiddenFlagsForSubsector();
        hydrateFormFromState();
      } else if (key === 'refrigerantPreset') {
        state.refrigerantPreset = el.value;
        if (REFRIGERANT_PRESETS[el.value]) state.chemicalDisplay = REFRIGERANT_PRESETS[el.value].display;
        hydrateFormFromState();
      } else if (key === 'qrEnabled') {
        state.qrEnabled = el.checked;
        if (state.qrEnabled && !state.qrCaption) state.qrCaption = DEFAULT_QR_CAPTION;
        hydrateFormFromState();
      } else {
        state[key] = kind === 'check' ? el.checked : el.value;
      }
      renderAll();
    };
    el.addEventListener(kind === 'text' ? 'input' : 'change', onUpdate);
  }

  $('btn-export-pdf-1up')?.addEventListener('click', () => {
    if (!lastEval?.ok) return;
    try {
      downloadPdfBytes(generateSingleLabelPdf(lastEval.layout), `${fileSlug()}-1to1-cmyk.pdf`);
      setStatus('Exported 1:1 DeviceCMYK Vector PDF.');
    } catch (err) { setStatus(`PDF export failed: ${err.message}`); }
  });
  $('btn-export-pdf-sheet')?.addEventListener('click', () => {
    if (!lastEval?.ok) return;
    try {
      downloadPdfBytes(generateMultiUpSheetPdf(lastEval.layout), `${fileSlug()}-letter-sheet-cmyk.pdf`);
      setStatus('Exported US Letter Multi-Up DeviceCMYK Press Sheet PDF.');
    } catch (err) { setStatus(`Sheet PDF export failed: ${err.message}`); }
  });
  $('btn-export-svg')?.addEventListener('click', () => {
    if (!lastEval?.ok) return;
    try {
      downloadSvgFile(renderLabelSvg(lastEval.layout), `${fileSlug()}.svg`);
      setStatus('Exported 3-layer Vector SVG.');
    } catch (err) { setStatus(`SVG export failed: ${err.message}`); }
  });
  $('btn-export-dxf')?.addEventListener('click', () => {
    if (!lastEval?.ok) return;
    try {
      downloadDxfFile(generateLabelR12Dxf(lastEval.layout), `${fileSlug()}-r12.dxf`);
      setStatus('Exported 1:1 AutoCAD R12 DXF.');
    } catch (err) { setStatus(`DXF export failed: ${err.message}`); }
  });
  $('btn-export-png')?.addEventListener('click', async () => {
    if (!lastEval?.ok || !lastEval.modeSpec?.supportsPng) return;
    try {
      const svg = renderLabelSvg(lastEval.layout, { includeBleed: false, includeCutline: false });
      await downloadPngFromSvg(svg, 1200, 1200, `${fileSlug()}-1200x1200.png`);
      setStatus('Exported 1200x1200 E-Commerce PNG.');
    } catch (err) { setStatus(`PNG export failed: ${err.message}`); }
  });
  $('btn-export-json')?.addEventListener('click', () => {
    if (!lastEval?.ok) return;
    downloadJsonFile({ schema: 'aimhfclabel-state', version: APP_VERSION, state }, `${fileSlug()}-config.json`);
    setStatus('Exported JSON preset.');
  });
  $('btn-import-json')?.addEventListener('click', () => $('json-file-input')?.click());
  $('json-file-input')?.addEventListener('change', async (ev) => {
    const f = ev.target.files?.[0];
    ev.target.value = '';
    if (!f) return;
    try {
      const parsed = parseImportedAimJson(await f.text());
      if (!parsed.ok) { setStatus(`Import rejected: ${parsed.error}`); return; }
      activePresetId = '';
      Object.assign(state, createBlankState(), parsed.state);
      hydrateFormFromState();
      renderAll();
      setStatus(`Imported JSON preset from ${f.name}.`);
    } catch (err) { setStatus(`Import error: ${err.message}`); }
  });
}

populateSelectIfEmpty('subsector', Object.values(SUBSECTORS).map((s) => [s.id, s.label]));
populateSelectIfEmpty('refrigerant-preset', [
  ...Object.values(REFRIGERANT_PRESETS).map((r) => [r.code, r.display]),
  ['custom_blend', 'Custom Blend (§84.64 Mass Fraction Formula)']
]);
buildPresetButtons();
wireAboutModal();
wireEvents();
hydrateFormFromState();
renderAll();
