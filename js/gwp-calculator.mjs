// 40 CFR §84.64 & Appendix A Exact 100-Year GWP Calculator — AimHfcLabel Local v1.0.1
// Appendix A: All 18 Regulated HFCs | §84.64(b) Table 1: All 30 Non-Regulated Constituents

export const APPENDIX_A_HFCS = [
  { id: 'HFC-134', formula: 'CHF2CHF2', gwp: 1100, aliases: ['R-134'] },
  { id: 'HFC-134a', formula: 'CH2FCF3', gwp: 1430, aliases: ['R-134a', '134a'] },
  { id: 'HFC-143', formula: 'CH2FCHF2', gwp: 353, aliases: ['R-143'] },
  { id: 'HFC-245fa', formula: 'CHF2CH2CF3', gwp: 1030, aliases: ['R-245fa', '245fa'] },
  { id: 'HFC-365mfc', formula: 'CF3CH2CF2CH3', gwp: 794, aliases: ['R-365mfc', '365mfc'] },
  { id: 'HFC-227ea', formula: 'CF3CHFCF3', gwp: 3220, aliases: ['R-227ea', '227ea'] },
  { id: 'HFC-236cb', formula: 'CH2FCF2CF3', gwp: 1340, aliases: ['R-236cb'] },
  { id: 'HFC-236ea', formula: 'CHF2CHFCF3', gwp: 1370, aliases: ['R-236ea'] },
  { id: 'HFC-236fa', formula: 'CF3CH2CF3', gwp: 9810, aliases: ['R-236fa'] },
  { id: 'HFC-245ca', formula: 'CH2FCF2CHF2', gwp: 693, aliases: ['R-245ca'] },
  { id: 'HFC-43-10mee', formula: 'CF3CHFCHFCF2CF3', gwp: 1640, aliases: ['R-43-10mee', 'HFC-4310mee'] },
  { id: 'HFC-32', formula: 'CH2F2', gwp: 675, aliases: ['R-32', 'R32'] },
  { id: 'HFC-125', formula: 'CHF2CF3', gwp: 3500, aliases: ['R-125', 'R125'] },
  { id: 'HFC-143a', formula: 'CH3CF3', gwp: 4470, aliases: ['R-143a', 'R143a'] },
  { id: 'HFC-41', formula: 'CH3F', gwp: 92, aliases: ['R-41'] },
  { id: 'HFC-152', formula: 'CH2FCH2F', gwp: 53, aliases: ['R-152'] },
  { id: 'HFC-152a', formula: 'CH3CHF2', gwp: 124, aliases: ['R-152a', '152a'] },
  { id: 'HFC-23', formula: 'CHF3', gwp: 14800, aliases: ['R-23'] }
];

export const TABLE1_CONSTITUENTS = [
  { id: '2-chloropropane', gwp: 1, aliases: [] },
  { id: 'Acetone', gwp: 0.5, aliases: [] },
  { id: 'Acetone/isopentane blend', gwp: 1, aliases: ['Acetone-isopentane'] },
  { id: 'Dimethyl ether', gwp: 1, aliases: ['DME', 'R-E170'] },
  { id: 'Formic acid', gwp: 5, aliases: [] },
  { id: 'HCFO-1224yd(Z)', gwp: 1, aliases: ['R-1224yd(Z)'] },
  { id: 'HCFO-1233yd(Z)', gwp: 1, aliases: ['R-1233yd(Z)'] },
  { id: 'HCFO-1233zd(E)', gwp: 4, aliases: ['R-1233zd(E)'] },
  { id: 'HCO-1130(E)', gwp: 5, aliases: ['trans-1,2-dichloroethylene', 'R-1130(E)'] },
  { id: 'HFE-347pcf2', gwp: 987, aliases: [] },
  { id: 'HFE-449s1 (HFE-7100)', gwp: 297, aliases: ['HFE-449s1', 'HFE-7100'] },
  { id: 'HFE-569sf2', gwp: 59, aliases: ['HFE-7200'] },
  { id: 'HFO-1234yf', gwp: 1, aliases: ['R-1234yf', '1234yf'] },
  { id: 'HFO-1234ze(E)', gwp: 1, aliases: ['R-1234ze(E)', 'HFO-1234ze', '1234ze(E)'] },
  { id: 'HFO-1336mzz(E)', gwp: 26, aliases: ['R-1336mzz(E)'] },
  { id: 'HFO-1336mzz(Z)', gwp: 2, aliases: ['R-1336mzz(Z)'] },
  { id: 'Hydrocarbons (C5-C20)', gwp: 2.7, gwpMin: 1, gwpMax: 2.7, aliases: ['C5-C20 hydrocarbons'] },
  { id: 'Methoxytridecafluoroheptane (MPHE) isomers', gwp: 2.5, aliases: ['MPHE'] },
  { id: 'Methyl formate', gwp: 13, aliases: [] },
  { id: 'Methylal (dimethoxymethane)', gwp: 1, aliases: ['Methylal'] },
  { id: 'Oxygenated organic solvents (esters, ethers, alcohols, ketones)', gwp: 13, gwpMin: 1, gwpMax: 13, aliases: ['Oxygenated organic solvents'] },
  { id: 'R-170 (ethane)', gwp: 5.5, aliases: ['R-170', 'Ethane'] },
  { id: 'R-290 (propane)', gwp: 3.3, aliases: ['R-290', 'Propane'] },
  { id: 'R-600 (butane)', gwp: 4, aliases: ['R-600', 'Butane'] },
  { id: 'R-600a (isobutane)', gwp: 1, aliases: ['R-600a', 'Isobutane'] },
  { id: 'R-717 (ammonia)', gwp: 1, aliases: ['R-717', 'Ammonia'] },
  { id: 'R-744 (carbon dioxide)', gwp: 1, aliases: ['R-744', 'CO2', 'Carbon dioxide'] },
  { id: 'R-1150 (ethylene)', gwp: 3.7, aliases: ['R-1150', 'Ethylene'] },
  { id: 'R-1270 (propylene)', gwp: 1.8, aliases: ['R-1270', 'Propylene'] },
  { id: 'Saturated light hydrocarbons (C3-C6)', gwp: 4, gwpMin: 1, gwpMax: 4, aliases: ['C3-C6 hydrocarbons'] }
];

export const REFRIGERANT_PRESETS = {
  'R-454B': { code: 'R-454B', display: 'R-454B (HFC-32 / HFO-1234yf)', components: [['HFC-32', 68.9], ['HFO-1234yf', 31.1]] },
  'R-32': { code: 'R-32', display: 'R-32 (HFC-32 / Difluoromethane)', components: [['HFC-32', 100]] },
  'R-454A': { code: 'R-454A', display: 'R-454A (HFC-32 / HFO-1234yf)', components: [['HFC-32', 35.0], ['HFO-1234yf', 65.0]] },
  'R-454C': { code: 'R-454C', display: 'R-454C (HFC-32 / HFO-1234yf)', components: [['HFC-32', 21.5], ['HFO-1234yf', 78.5]] },
  'R-455A': { code: 'R-455A', display: 'R-455A (R-744 / HFC-32 / HFO-1234yf)', components: [['R-744 (carbon dioxide)', 3.0], ['HFC-32', 21.5], ['HFO-1234yf', 75.5]] },
  'R-513A': { code: 'R-513A', display: 'R-513A (HFO-1234yf / HFC-134a)', components: [['HFO-1234yf', 56.0], ['HFC-134a', 44.0]] },
  'R-515B': { code: 'R-515B', display: 'R-515B (HFO-1234ze(E) / HFC-227ea)', components: [['HFO-1234ze(E)', 91.1], ['HFC-227ea', 8.9]] },
  'R-448A': { code: 'R-448A', display: 'R-448A (HFC-32/125/134a + HFO-1234yf/1234ze(E))', components: [['HFC-32', 26.0], ['HFC-125', 26.0], ['HFO-1234yf', 20.0], ['HFC-134a', 21.0], ['HFO-1234ze(E)', 7.0]] },
  'R-449A': { code: 'R-449A', display: 'R-449A (HFC-32/125/134a + HFO-1234yf)', components: [['HFC-32', 24.3], ['HFC-125', 24.7], ['HFO-1234yf', 25.3], ['HFC-134a', 25.7]] },
  'R-410A': { code: 'R-410A', display: 'R-410A (HFC-32 / HFC-125)', components: [['HFC-32', 50.0], ['HFC-125', 50.0]] },
  'R-404A': { code: 'R-404A', display: 'R-404A (HFC-125 / HFC-143a / HFC-134a)', components: [['HFC-125', 44.0], ['HFC-143a', 52.0], ['HFC-134a', 4.0]] },
  'R-407A': { code: 'R-407A', display: 'R-407A (HFC-32 / HFC-125 / HFC-134a)', components: [['HFC-32', 20.0], ['HFC-125', 40.0], ['HFC-134a', 40.0]] },
  'R-407C': { code: 'R-407C', display: 'R-407C (HFC-32 / HFC-125 / HFC-134a)', components: [['HFC-32', 23.0], ['HFC-125', 25.0], ['HFC-134a', 52.0]] },
  'R-507A': { code: 'R-507A', display: 'R-507A (HFC-125 / HFC-143a)', components: [['HFC-125', 50.0], ['HFC-143a', 50.0]] },
  'HFC-134a': { code: 'HFC-134a', display: 'HFC-134a (1,1,1,2-Tetrafluoroethane)', components: [['HFC-134a', 100]] },
  'HFC-152a': { code: 'HFC-152a', display: 'HFC-152a (1,1-Difluoroethane)', components: [['HFC-152a', 100]] },
  'HFC-245fa': { code: 'HFC-245fa', display: 'HFC-245fa (1,1,1,3,3-Pentafluoropropane)', components: [['HFC-245fa', 100]] },
  'HFC-43-10mee': { code: 'HFC-43-10mee', display: 'HFC-43-10mee (1,1,1,2,3,4,4,5,5,5-Pentafluoropentane)', components: [['HFC-43-10mee', 100]] },
  'HFC-227ea': { code: 'HFC-227ea', display: 'HFC-227ea (1,1,1,2,3,3,3-Heptafluoropropane)', components: [['HFC-227ea', 100]] },
  'R-290': { code: 'R-290', display: 'R-290 (Propane — Non-HFC)', components: [['R-290 (propane)', 100]] },
  'R-744': { code: 'R-744', display: 'R-744 (Carbon Dioxide — Non-HFC)', components: [['R-744 (carbon dioxide)', 100]] },
  'HFO-1234yf': { code: 'HFO-1234yf', display: 'HFO-1234yf (Non-HFC)', components: [['HFO-1234yf', 100]] }
};

function normKey(s) {
  return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

const CONSTITUENT_MAP = new Map();
for (const item of APPENDIX_A_HFCS) {
  const rec = { ...item, isRegulatedHfc: true, gwpMin: item.gwp, gwpMax: item.gwp };
  CONSTITUENT_MAP.set(normKey(item.id), rec);
  for (const a of item.aliases) CONSTITUENT_MAP.set(normKey(a), rec);
}
for (const item of TABLE1_CONSTITUENTS) {
  const rec = {
    ...item,
    isRegulatedHfc: false,
    gwpMin: item.gwpMin ?? item.gwp,
    gwpMax: item.gwpMax ?? item.gwp
  };
  CONSTITUENT_MAP.set(normKey(item.id), rec);
  for (const a of item.aliases) CONSTITUENT_MAP.set(normKey(a), rec);
}

export function lookupConstituent(name) {
  return CONSTITUENT_MAP.get(normKey(name)) || null;
}

function roundExact(v) {
  return Math.round(v * 1e6) / 1e6;
}

export function formatGwp(v) {
  if (!Number.isFinite(v)) return 'N/A';
  const r1 = Math.round(v * 10) / 10;
  return Number.isInteger(r1) ? String(r1) : r1.toFixed(1);
}

export function parseCustomBlendSpec(specStr) {
  const raw = String(specStr ?? '').trim();
  if (!raw) {
    return { ok: false, errors: [{ code: 'CUSTOM_BLEND_EMPTY', field: 'customBlendSpec', message: 'Enter custom blend constituents as "HFC-32:68.9, HFO-1234yf:31.1" totaling 100%.' }], items: [] };
  }
  const parts = raw.split(/[;,]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) {
    return { ok: false, errors: [{ code: 'CUSTOM_BLEND_EMPTY', field: 'customBlendSpec', message: 'Custom blend must contain at least one constituent.' }], items: [] };
  }
  const errors = [];
  const items = [];
  const seenIds = new Set();
  let totalPct = 0;

  for (const part of parts) {
    const m = part.match(/^([^:=]+?)\s*[:=]\s*([+-]?\d+(?:\.\d+)?)\s*%?$/);
    if (!m) {
      errors.push({ code: 'CUSTOM_BLEND_SYNTAX', field: 'customBlendSpec', message: `Invalid constituent entry "${part}". Use "Name:Percent" (e.g. HFC-32:68.9).` });
      continue;
    }
    const name = m[1].trim();
    const pct = Number(m[2]);
    if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
      errors.push({ code: 'CUSTOM_BLEND_PCT', field: 'customBlendSpec', message: `Mass fraction for "${name}" must be > 0 and <= 100 (got ${m[2]}).` });
      continue;
    }
    const found = lookupConstituent(name);
    if (!found) {
      errors.push({ code: 'UNKNOWN_BLEND_CONSTITUENT', field: 'customBlendSpec', message: `Constituent "${name}" is not in 40 CFR Part 84 Appendix A (18 HFCs) or §84.64(b) Table 1 (30 substances).` });
      continue;
    }
    if (seenIds.has(found.id)) {
      errors.push({ code: 'DUPLICATE_BLEND_CONSTITUENT', field: 'customBlendSpec', message: `Duplicate constituent "${found.id}" in blend.` });
      continue;
    }
    seenIds.add(found.id);
    totalPct += pct;
    items.push({ constituent: found, pct });
  }

  if (errors.length === 0 && Math.abs(totalPct - 100) > 0.01) {
    errors.push({
      code: 'CUSTOM_BLEND_SUM',
      field: 'customBlendSpec',
      message: `Custom blend mass fractions must sum to 100.00% (+/- 0.01%); got ${totalPct.toFixed(2)}%.`
    });
  }
  return { ok: errors.length === 0, errors, items, totalPct: roundExact(totalPct) };
}

export function evaluateSubstanceGwp(presetCode, customBlendSpec = '') {
  const code = String(presetCode ?? '').trim();
  let items = [];
  let canonicalCode = code;
  let defaultDisplay = '';

  if (code === 'custom_blend') {
    const parsed = parseCustomBlendSpec(customBlendSpec);
    if (!parsed.ok) return { ok: false, errors: parsed.errors };
    items = parsed.items;
    canonicalCode = 'CUSTOM_BLEND';
    defaultDisplay = items.map((it) => `${it.constituent.id} (${it.pct}%)`).join(' / ');
  } else {
    const preset = REFRIGERANT_PRESETS[code];
    if (!preset) {
      // Allow direct Appendix A HFC or Table 1 substance code as pure 100%
      const direct = lookupConstituent(code);
      if (!direct) {
        return {
          ok: false,
          errors: [{ code: 'UNKNOWN_REFRIGERANT', field: 'refrigerantPreset', message: `Unknown refrigerant/substance code "${code}". Select a preset or use custom_blend.` }]
        };
      }
      items = [{ constituent: direct, pct: 100 }];
      canonicalCode = direct.id;
      defaultDisplay = direct.id;
    } else {
      items = preset.components.map(([name, pct]) => ({ constituent: lookupConstituent(name), pct }));
      canonicalCode = preset.code;
      defaultDisplay = preset.display;
    }
  }

  let gwpExact = 0;
  let gwpMinExact = 0;
  let gwpMaxExact = 0;
  let hasRange = false;
  const regulatedHfcs = [];
  const breakdown = [];

  for (const it of items) {
    const frac = it.pct / 100;
    const c = it.constituent;
    const contrib = frac * c.gwp;
    const contribMin = frac * c.gwpMin;
    const contribMax = frac * c.gwpMax;
    gwpExact += contrib;
    gwpMinExact += contribMin;
    gwpMaxExact += contribMax;
    if (c.gwpMin !== c.gwpMax) hasRange = true;
    if (c.isRegulatedHfc) regulatedHfcs.push(c.id);
    breakdown.push({
      id: c.id,
      pct: it.pct,
      gwp: c.gwp,
      isRegulatedHfc: c.isRegulatedHfc,
      contribution: roundExact(contrib)
    });
  }

  gwpExact = roundExact(gwpExact);
  gwpMinExact = roundExact(gwpMinExact);
  gwpMaxExact = roundExact(gwpMaxExact);

  return {
    ok: true,
    errors: [],
    canonicalCode,
    defaultDisplay,
    gwp: gwpExact,
    gwpMin: gwpMinExact,
    gwpMax: gwpMaxExact,
    hasRange,
    displayGwp: formatGwp(gwpExact),
    hasRegulatedHfc: regulatedHfcs.length > 0,
    regulatedHfcCount: regulatedHfcs.length,
    regulatedHfcs,
    isBlend: items.length > 1,
    breakdown
  };
}
