// 40 CFR §§84.54 & 84.58 Compliance Rules Engine (incl. 91 FR 31329, eff. 2026-07-27) — AimHfcLabel Local v1.0.1
import {
  COLOR_MODES, COMPONENT_TYPES, ENTITY_ROLES, FIELD_LIMITS, MODE_SPECS,
  RESTRICTED_BLEND_COMPOSITIONS, RESTRICTED_LIST_21, RESTRICTED_LIST_37_ICE, RESTRICTED_LIST_38_FOOD,
  SERVICING_ONLY_VERBATIM
} from './aim-constants.mjs';
import { evaluateSubstanceGwp } from './gwp-calculator.mjs';
import { buildLabelLayout } from './label-layout.mjs';
import { encodeQrMatrix, validateQrUrl } from './qr-encoder.mjs';
import { findControlChars, findNonWinAnsiChars } from './winansi.mjs';

function makeNormSet(list) {
  return new Set(list.map((s) => s.toLowerCase().replace(/\s+/g, ' ').trim()));
}
const LIST_21_SET = makeNormSet(RESTRICTED_LIST_21);
const LIST_37_SET = makeNormSet(RESTRICTED_LIST_37_ICE);
const LIST_38_SET = makeNormSet(RESTRICTED_LIST_38_FOOD);

export const SUBSECTORS = {
  rachp_res_lc_ac_hp_self: {
    id: 'rachp_res_lc_ac_hp_self', sector: 'rachp', label: 'Residential & Light Commercial AC/HP (Self-Contained)',
    shortLabel: 'RES/LC AC-HP (SELF)', cfr: '40 CFR §84.54(a)(1)', roles: ['product'], sellThroughYears: 3
  },
  rachp_res_lc_ac_hp_split: {
    id: 'rachp_res_lc_ac_hp_split', sector: 'rachp', label: 'Residential & Light Commercial AC/HP Systems (Split, Non-VRF)',
    shortLabel: 'RES/LC AC-HP SPLIT', cfr: '40 CFR §84.54(c)(1) (91 FR 31329)', roles: ['system', 'specified_component'], sellThroughYears: 0
  },
  rachp_vrf: {
    id: 'rachp_vrf', sector: 'rachp', label: 'Variable Refrigerant Flow (VRF) AC/HP Systems',
    shortLabel: 'VRF AC/HP SYSTEM', cfr: '40 CFR §84.54(c)(2)', roles: ['system', 'specified_component'], sellThroughYears: 0
  },
  rachp_dehumidifier: {
    id: 'rachp_dehumidifier', sector: 'rachp', label: 'Residential Dehumidifiers',
    shortLabel: 'RES DEHUMIDIFIER', cfr: '40 CFR §84.54(a)(2)', roles: ['product'], sellThroughYears: 3
  },
  rachp_household_fridge: {
    id: 'rachp_household_fridge', sector: 'rachp', label: 'Household Refrigerators & Freezers',
    shortLabel: 'HOUSEHOLD FRIDGE', cfr: '40 CFR §84.54(a)(3)', roles: ['product'], sellThroughYears: 3
  },
  rachp_retail_standalone: {
    id: 'rachp_retail_standalone', sector: 'rachp', label: 'Retail Food Refrigeration — Stand-Alone Units',
    shortLabel: 'RETAIL STAND-ALONE', cfr: '40 CFR §84.54(a)(4)', roles: ['product'], sellThroughYears: 3
  },
  rachp_vending: {
    id: 'rachp_vending', sector: 'rachp', label: 'Vending Machines',
    shortLabel: 'VENDING MACHINE', cfr: '40 CFR §84.54(a)(5)', roles: ['product'], sellThroughYears: 3
  },
  rachp_intermodal: {
    id: 'rachp_intermodal', sector: 'rachp', label: 'Refrigerated Transport — Intermodal Containers (>= -35 C)',
    shortLabel: 'INTERMODAL CONTAINER', cfr: '40 CFR §84.54(a)(6)/(c)(7) (91 FR 31329)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3, requiresTemp: true
  },
  rachp_transport_road_marine: {
    id: 'rachp_transport_road_marine', sector: 'rachp', label: 'Refrigerated Transport — Road & Marine (21-List)',
    shortLabel: 'TRANSPORT ROAD/MARINE', cfr: '40 CFR §84.54(a)(7)/(c)(8)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3
  },
  rachp_ice_self: {
    id: 'rachp_ice_self', sector: 'rachp', label: 'Automatic Commercial Ice Machines — Self-Contained',
    shortLabel: 'ICE MACHINE (SELF)', cfr: '40 CFR §84.54(a)(8)', roles: ['product'], sellThroughYears: 3, requiresIce: true
  },
  rachp_ice_remote: {
    id: 'rachp_ice_remote', sector: 'rachp', label: 'Automatic Commercial Ice Machines — Remote Condenser (21-List)',
    shortLabel: 'ICE MACHINE (REMOTE)', cfr: '40 CFR §84.54(c)(14)', roles: ['system', 'specified_component'], sellThroughYears: 0
  },
  rachp_food_proc_self: {
    id: 'rachp_food_proc_self', sector: 'rachp', label: 'Refrigerated Food Processing & Dispensing — Self-Contained',
    shortLabel: 'FOOD PROC/DISP (SELF)', cfr: '40 CFR §84.54(a)(9)', roles: ['product'], sellThroughYears: 3, requiresCharge500g: true
  },
  rachp_food_proc_remote: {
    id: 'rachp_food_proc_remote', sector: 'rachp', label: 'Refrigerated Food Processing & Dispensing — Remote Condenser (38-List)',
    shortLabel: 'FOOD PROC (REMOTE)', cfr: '40 CFR §84.54(c)(15)', roles: ['system', 'specified_component'], sellThroughYears: 0
  },
  rachp_chiller_comfort: {
    id: 'rachp_chiller_comfort', sector: 'rachp', label: 'Chillers — Comfort Cooling',
    shortLabel: 'COMFORT CHILLER', cfr: '40 CFR §84.54(a)(10)(i)/(c)(3)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3
  },
  rachp_chiller_icerink: {
    id: 'rachp_chiller_icerink', sector: 'rachp', label: 'Chillers & Systems — Ice Rinks',
    shortLabel: 'ICE RINK CHILLER', cfr: '40 CFR §84.54(a)(10)(ii)/(c)(4)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3
  },
  rachp_chiller_ipr: {
    id: 'rachp_chiller_ipr', sector: 'rachp', label: 'Chillers — Industrial Process Refrigeration (IPR)',
    shortLabel: 'IPR CHILLER', cfr: '40 CFR §84.54(a)(10)(iii)-(v)/(c)(5)-(6) (91 FR 31329)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3, requiresTemp: true
  },
  rachp_ipr_no_chiller: {
    id: 'rachp_ipr_no_chiller', sector: 'rachp', label: 'Industrial Process Refrigeration (Without Chillers)',
    shortLabel: 'IPR SYSTEM (NO CHILLER)', cfr: '40 CFR §84.54(a)(12)/(c)(10) (91 FR 31329)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3, requiresCharge200lb: true, requiresTemp: true
  },
  rachp_cold_storage: {
    id: 'rachp_cold_storage', sector: 'rachp', label: 'Cold Storage Warehouse Systems (2026 <700 -> 2032 <150/<300)',
    shortLabel: 'COLD STORAGE WAREHOUSE', cfr: '40 CFR §84.54(c)(9) (91 FR 31329)', roles: ['system', 'specified_component'], sellThroughYears: 0, requiresCharge200lb: true
  },
  rachp_retail_remote: {
    id: 'rachp_retail_remote', sector: 'rachp', label: 'Retail Food — Remote Condensing Units (2026 <1400 -> 2032)',
    shortLabel: 'RETAIL REMOTE COND.', cfr: '40 CFR §84.54(c)(11) (91 FR 31329)', roles: ['system', 'specified_component'], sellThroughYears: 0, requiresCharge200lb: true
  },
  rachp_supermarket: {
    id: 'rachp_supermarket', sector: 'rachp', label: 'Retail Food — Supermarket Systems (2027 <1400 -> 2032)',
    shortLabel: 'SUPERMARKET SYSTEM', cfr: '40 CFR §84.54(c)(12) (91 FR 31329)', roles: ['system', 'specified_component'], sellThroughYears: 0, requiresCharge200lb: true
  },
  rachp_datacenter: {
    id: 'rachp_datacenter', sector: 'rachp', label: 'Data Center, ITEF & Computer Room Cooling',
    shortLabel: 'DATA CENTER COOLING', cfr: '40 CFR §84.54(a)(11)/(c)(13)', roles: ['product', 'system', 'specified_component'], sellThroughYears: 3
  },
  mvac_light_duty: {
    id: 'mvac_light_duty', sector: 'mvac', label: 'MVAC — Light-Duty Passenger Cars & Trucks (MY 2025+)',
    shortLabel: 'MVAC LIGHT-DUTY', cfr: '40 CFR §84.54(a)(13)(i)', roles: ['product'], sellThroughYears: 3, isMvacModelYear: true
  },
  mvac_medium_heavy: {
    id: 'mvac_medium_heavy', sector: 'mvac', label: 'MVAC — Medium/Heavy-Duty Vehicles (MY 2028+)',
    shortLabel: 'MVAC MED/HEAVY-DUTY', cfr: '40 CFR §84.54(a)(13)(ii)', roles: ['product'], sellThroughYears: 3, isMvacModelYear: true
  },
  mvac_nonroad: {
    id: 'mvac_nonroad', sector: 'mvac', label: 'MVAC — Certain Nonroad Vehicles (2028-01-01)',
    shortLabel: 'MVAC NONROAD', cfr: '40 CFR §84.54(a)(13)(iii)', roles: ['product'], sellThroughYears: 3
  },
  foam_general: {
    id: 'foam_general', sector: 'foam', label: 'Foam Products (Polyurethane, XPS, Phenolic, Polyolefin, Spray)',
    shortLabel: 'FOAM PRODUCT', cfr: '40 CFR §84.54(a)(14)', roles: ['product'], sellThroughYears: 3
  },
  foam_space_military: {
    id: 'foam_space_military', sector: 'foam', label: 'Foam Products — Space & Military Applications',
    shortLabel: 'FOAM (SPACE/MILITARY)', cfr: '40 CFR §84.54(a)(15)', roles: ['product'], sellThroughYears: 3
  },
  aerosol_general: {
    id: 'aerosol_general', sector: 'aerosol', label: 'Aerosol Products (2025 <150 + 15-Use Exemption to 2028)',
    shortLabel: 'AEROSOL PRODUCT', cfr: '40 CFR §84.54(a)(16)', roles: ['product'], sellThroughYears: 3
  }
};

export function addYearsIso(isoDate, years) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const y = Number(isoDate.slice(0, 4)) + years;
  return `${String(y).padStart(4, '0')}${isoDate.slice(4)}`;
}

export function parseStrictPositiveNumber(raw, { allowZero = false, allowNegative = false } = {}) {
  if (typeof raw === 'boolean' || raw === null || raw === undefined || typeof raw === 'object') return null;
  const s = String(raw).trim();
  if (!s) return null;
  // Reject scientific notation (e.g. 1e2), hex, Infinity, NaN
  const re = allowNegative ? /^-?\d+(?:\.\d+)?$/ : /^\d+(?:\.\d+)?$/;
  if (!re.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  if (!allowNegative && !allowZero && n <= 0) return null;
  if (!allowNegative && allowZero && n < 0) return null;
  return n;
}

export function parseAimDate(rawDate) {
  const s = String(rawDate ?? '').trim();
  if (!s) return { ok: false, code: 'MISSING_DATE', message: 'Manufacture / first-charge date (YYYY-MM-DD, YYYY-MM, or YYYY) is required.' };
  const mFull = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (mFull) {
    const y = Number(mFull[1]), mo = Number(mFull[2]), d = Number(mFull[3]);
    if (y < FIELD_LIMITS.minYear || y > FIELD_LIMITS.maxYear || mo < 1 || mo > 12 || d < 1 || d > 31) {
      return { ok: false, code: 'INVALID_DATE', message: `Date "${s}" is out of valid range (${FIELD_LIMITS.minYear}..${FIELD_LIMITS.maxYear}).` };
    }
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      return { ok: false, code: 'INVALID_DATE', message: `Calendar date "${s}" does not exist.` };
    }
    return { ok: true, raw: s, kind: 'full', effectiveIso: s, year: y };
  }
  const mYm = s.match(/^(\d{4})-(\d{2})$/);
  if (mYm) {
    const y = Number(mYm[1]), mo = Number(mYm[2]);
    if (y < FIELD_LIMITS.minYear || y > FIELD_LIMITS.maxYear || mo < 1 || mo > 12) {
      return { ok: false, code: 'INVALID_DATE', message: `Year-Month "${s}" is invalid (${FIELD_LIMITS.minYear}..${FIELD_LIMITS.maxYear}).` };
    }
    const lastDay = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    return { ok: true, raw: s, kind: 'ym', effectiveIso: `${mYm[1]}-${mYm[2]}-${String(lastDay).padStart(2, '0')}`, year: y };
  }
  const mY = s.match(/^(\d{4})$/);
  if (mY) {
    const y = Number(mY[1]);
    if (y < FIELD_LIMITS.minYear || y > FIELD_LIMITS.maxYear) {
      return { ok: false, code: 'INVALID_DATE', message: `Year "${s}" must be between ${FIELD_LIMITS.minYear} and ${FIELD_LIMITS.maxYear}.` };
    }
    return { ok: true, raw: s, kind: 'year', effectiveIso: `${mY[1]}-12-31`, year: y };
  }
  return { ok: false, code: 'INVALID_DATE', message: `Invalid date "${s}". Use YYYY-MM-DD, YYYY-MM, or YYYY.` };
}

function compositionsEquivalent(breakdown, specPairs, tol = 0.1) {
  if (!Array.isArray(breakdown) || breakdown.length !== specPairs.length) return false;
  const bMap = new Map();
  for (const b of breakdown) bMap.set(b.id, b.pct);
  for (const [id, pct] of specPairs) {
    if (!bMap.has(id)) return false;
    if (Math.abs(bMap.get(id) - pct) > tol) return false;
  }
  return true;
}

function matchSubstanceInList(gwpInfo, displayText, listSet) {
  const candidates = [gwpInfo.canonicalCode, displayText];
  if (gwpInfo.breakdown.length === 1) candidates.push(gwpInfo.breakdown[0].id);
  for (const c of candidates) {
    const k = String(c || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (k && listSet.has(k)) return { matched: true, matchedCode: String(c).trim() };
    const tok = k.split(/[\s(]+/)[0];
    if (tok && listSet.has(tok)) return { matched: true, matchedCode: tok.toUpperCase() };
  }
  for (const [code, specPairs] of Object.entries(RESTRICTED_BLEND_COMPOSITIONS)) {
    const normCode = code.toLowerCase().replace(/\s+/g, ' ').trim();
    if (!listSet.has(normCode)) continue;
    if (compositionsEquivalent(gwpInfo.breakdown, specPairs)) {
      return { matched: true, matchedCode: code };
    }
  }
  return { matched: false, matchedCode: '' };
}

function resolveTierLimit200(isGte200, cascadeHighSide) {
  if (cascadeHighSide) return 300;
  return isGte200 ? 150 : 300;
}

function resolveSubsectorRule(sub, ctx) {
  const { effIso, isSystem, isProduct, chargeLb, chargeG, isGte200, isGt500g, cascadeHighSide,
    pre2025, permit2023, semiLte100, labCentrifuge, ul621, aerosolExempt, iceType, isGtIceLimit,
    tempMinC, modelYear, gwpInfo } = ctx;
  const id = sub.id;
  const permitShift = (iso) => (isSystem && permit2023 ? addYearsIso(iso, 1) : iso);

  if (id === 'rachp_res_lc_ac_hp_self' || id === 'rachp_dehumidifier') {
    return { kind: 'gwp', limit: 700, complianceDate: '2025-01-01', phaseLabel: 'GWP < 700 (eff. 2025-01-01)' };
  }
  if (id === 'rachp_res_lc_ac_hp_split') {
    const exempt = Boolean(isSystem && pre2025);
    return {
      kind: 'gwp', limit: 700, complianceDate: '2025-01-01',
      exempt,
      exemptReason: exempt ? 'EXEMPT_PRE2025_COMPONENTS (91 FR 31329: no installation cutoff for systems assembled from pre-2025 specified components)' : '',
      phaseLabel: 'GWP < 700 (eff. 2025-01-01; no cutoff for pre-2025 components)'
    };
  }
  if (id === 'rachp_vrf') {
    const cutoff = permit2023 ? '2028-01-01' : '2027-01-01';
    const exempt = Boolean(isSystem && pre2025 && effIso < cutoff);
    return {
      kind: 'gwp', limit: 700, complianceDate: '2026-01-01', exempt,
      exemptReason: exempt ? `EXEMPT_VRF_PRE2026_COMPONENTS (permitted through ${permit2023 ? '2027-12-31 with pre-2023-10-05 permit' : '2026-12-31'})` : '',
      phaseLabel: 'GWP < 700 (eff. 2026-01-01; pre-2026 comp. to 2026-12-31 / 2027-12-31 w/ permit)'
    };
  }
  if (id === 'rachp_household_fridge' || id === 'rachp_retail_standalone' || id === 'rachp_vending') {
    return { kind: 'gwp', limit: 150, complianceDate: '2025-01-01', phaseLabel: 'GWP < 150 (eff. 2025-01-01)' };
  }
  if (id === 'rachp_intermodal') {
    if (tempMinC < -35) {
      return { kind: 'exempt', limit: null, complianceDate: '2026-07-27', exempt: true, exemptReason: 'EXEMPT_LOW_TEMP_INTERMODAL (box temp < -35 C / -31 F per 91 FR 31329)', phaseLabel: 'Exempt (< -35 C box temperature)' };
    }
    return { kind: 'gwp', limit: 700, complianceDate: '2026-07-27', phaseLabel: 'GWP < 700 (eff. 2026-07-27, box temp >= -35 C)' };
  }
  if (id === 'rachp_transport_road_marine') {
    return { kind: 'list', listSet: LIST_21_SET, listName: '§84.54(a)(7)/(c)(8) 21-substance restricted list', complianceDate: '2025-01-01', phaseLabel: '21-substance prohibited list (eff. 2025-01-01)' };
  }
  if (id === 'rachp_ice_self') {
    if (!isGtIceLimit) {
      return { kind: 'gwp', limit: 150, complianceDate: '2026-01-01', phaseLabel: `GWP < 150 (eff. 2026-01-01; ${iceType === 'batch' ? 'Batch <= 1000' : 'Continuous <= 1200'} lb/24h)` };
    }
    return { kind: 'list', listSet: LIST_37_SET, listName: '§84.54(a)(8)(ii) 37-substance restricted list', complianceDate: '2027-01-01', phaseLabel: `37-substance list (eff. 2027-01-01; ${iceType === 'batch' ? 'Batch > 1000' : 'Continuous > 1200'} lb/24h)` };
  }
  if (id === 'rachp_ice_remote') {
    return { kind: 'list', listSet: LIST_21_SET, listName: '§84.54(c)(14) 21-substance restricted list', complianceDate: '2027-01-01', phaseLabel: '21-substance prohibited list (eff. 2027-01-01)' };
  }
  if (id === 'rachp_food_proc_self') {
    if (ul621) return { kind: 'list', listSet: LIST_38_SET, listName: '§84.54(a)(9)(iii) 38-substance UL 621 list', complianceDate: '2028-01-01', phaseLabel: '38-substance UL 621 list (eff. 2028-01-01)' };
    if (!isGt500g) return { kind: 'gwp', limit: 150, complianceDate: '2027-01-01', phaseLabel: 'GWP < 150 (eff. 2027-01-01; <= 500 g, non-UL 621)' };
    return { kind: 'list', listSet: LIST_38_SET, listName: '§84.54(a)(9)(ii) 38-substance > 500 g list', complianceDate: '2027-01-01', phaseLabel: '38-substance list (eff. 2027-01-01; > 500 g, non-UL 621)' };
  }
  if (id === 'rachp_food_proc_remote') {
    return { kind: 'list', listSet: LIST_38_SET, listName: '§84.54(c)(15) 38-substance remote list', complianceDate: '2027-01-01', phaseLabel: '38-substance list (eff. 2027-01-01)' };
  }
  if (id === 'rachp_chiller_comfort') return { kind: 'gwp', limit: 700, complianceDate: '2025-01-01', phaseLabel: 'GWP < 700 (eff. 2025-01-01)' };
  if (id === 'rachp_chiller_icerink') return { kind: 'gwp', limit: 700, complianceDate: permitShift('2025-01-01'), phaseLabel: `GWP < 700 (eff. ${permitShift('2025-01-01')})` };
  if (id === 'rachp_chiller_ipr') {
    if (tempMinC < -50) return { kind: 'exempt', limit: null, complianceDate: '2028-01-01', exempt: true, exemptReason: 'EXEMPT_ULTRA_LOW_TEMP_IPR (exiting fluid temp < -50 C / -58 F)', phaseLabel: 'Exempt (< -50 C)' };
    let baseDate = tempMinC >= -30 ? permitShift('2026-01-01') : '2028-01-01';
    if (semiLte100) baseDate = '2030-01-01';
    return { kind: 'gwp', limit: 700, complianceDate: baseDate, phaseLabel: `GWP < 700 (eff. ${baseDate}${semiLte100 ? '; Semiconductor <= 100 lb 91 FR 31329' : ''})` };
  }
  if (id === 'rachp_ipr_no_chiller') {
    if (tempMinC < -50) return { kind: 'exempt', limit: null, complianceDate: '2028-01-01', exempt: true, exemptReason: 'EXEMPT_ULTRA_LOW_TEMP_IPR (evaporator temp < -50 C / -58 F)', phaseLabel: 'Exempt (< -50 C)' };
    const isWarm = tempMinC >= -30;
    const limit = isWarm ? resolveTierLimit200(isGte200, isSystem && cascadeHighSide) : 700;
    let baseDate = isWarm ? permitShift('2026-01-01') : '2028-01-01';
    if (semiLte100) baseDate = '2030-01-01';
    else if (labCentrifuge && isProduct && isWarm) baseDate = '2028-01-01';
    return { kind: 'gwp', limit, complianceDate: baseDate, phaseLabel: `GWP < ${limit} (eff. ${baseDate})` };
  }
  if (id === 'rachp_cold_storage') {
    const p1 = permitShift('2026-07-27');
    const p2 = permitShift('2032-01-01');
    if (effIso >= p2) {
      const lim = resolveTierLimit200(isGte200, cascadeHighSide);
      return { kind: 'gwp', limit: lim, complianceDate: p2, phaseLabel: `Phase 2: GWP < ${lim} (eff. ${p2})`, nextPhaseDate: null };
    }
    return { kind: 'gwp', limit: 700, complianceDate: p1, phaseLabel: `Phase 1: GWP < 700 (eff. ${p1}; Phase 2 <150/<300 on ${p2})`, nextPhaseDate: p2 };
  }
  if (id === 'rachp_retail_remote' || id === 'rachp_supermarket') {
    const rawP1 = id === 'rachp_retail_remote' ? '2026-07-27' : '2027-01-01';
    const p1 = id === 'rachp_supermarket' ? permitShift(rawP1) : rawP1;
    const p2 = id === 'rachp_supermarket' ? permitShift('2032-01-01') : '2032-01-01';
    if (effIso >= p2) {
      const lim = resolveTierLimit200(isGte200, cascadeHighSide);
      return { kind: 'gwp', limit: lim, complianceDate: p2, phaseLabel: `Phase 2: GWP < ${lim} (eff. ${p2})`, nextPhaseDate: null };
    }
    return { kind: 'gwp', limit: 1400, complianceDate: p1, phaseLabel: `Phase 1: GWP < 1,400 (eff. ${p1}; Phase 2 <150/<300 on ${p2})`, nextPhaseDate: p2 };
  }
  if (id === 'rachp_datacenter') return { kind: 'gwp', limit: 700, complianceDate: '2027-01-01', phaseLabel: 'GWP < 700 (eff. 2027-01-01)' };
  if (id === 'mvac_light_duty') {
    const active = modelYear >= 2025;
    return { kind: 'gwp', limit: 150, complianceDate: '2024-10-24', forceActive: active, phaseLabel: 'GWP < 150 (MY 2025+)' };
  }
  if (id === 'mvac_medium_heavy') {
    const active = modelYear >= 2028;
    return { kind: 'gwp', limit: 150, complianceDate: '2028-01-01', forceActive: active, phaseLabel: 'GWP < 150 (MY 2028+)' };
  }
  if (id === 'mvac_nonroad') return { kind: 'gwp', limit: 150, complianceDate: '2028-01-01', phaseLabel: 'GWP < 150 (eff. 2028-01-01)' };
  if (id === 'foam_general') return { kind: 'gwp', limit: 150, complianceDate: '2025-01-01', phaseLabel: 'GWP < 150 (eff. 2025-01-01)' };
  if (id === 'foam_space_military') return { kind: 'gwp', limit: 150, complianceDate: '2026-01-01', phaseLabel: 'GWP < 150 (eff. 2026-01-01; space/military)' };
  if (id === 'aerosol_general') {
    const exemptHfcOk = gwpInfo.regulatedHfcs.every((h) => h === 'HFC-134a' || h === 'HFC-43-10mee' || h === 'HFC-245fa');
    const compDate = (aerosolExempt && exemptHfcOk) ? '2028-01-01' : '2025-01-01';
    return { kind: 'gwp', limit: 150, complianceDate: compDate, phaseLabel: compDate === '2028-01-01' ? 'GWP < 150 (15-use/solvent exemption to 2028-01-01)' : 'GWP < 150 (eff. 2025-01-01)' };
  }
  return { kind: 'gwp', limit: 150, complianceDate: '2025-01-01', phaseLabel: 'GWP < 150' };
}

function checkTextField(errors, val, field, label, maxLen, required = false) {
  const raw = String(val ?? '');
  const trimmed = raw.trim();
  if (required && !trimmed) {
    errors.push({ code: 'MISSING_REQUIRED_FIELD', field, message: `${label} is required.` });
    return '';
  }
  const ctrl = findControlChars(raw);
  if (ctrl.length > 0) errors.push({ code: 'CONTROL_CHAR_NOT_ALLOWED', field, message: `${label} cannot contain control chars (${ctrl.join(', ')}).` });
  const bad = findNonWinAnsiChars(trimmed);
  if (bad.length > 0) errors.push({ code: 'NON_WINANSI_CHAR', field, message: `${label} has non-WinAnsi chars (${bad.join(' ')}).` });
  if (trimmed.length > maxLen) errors.push({ code: 'FIELD_TOO_LONG', field, message: `${label} exceeds ${maxLen} characters (got ${trimmed.length}).` });
  return trimmed;
}

export function evaluateAimLabel(rawState) {
  const st = (rawState && typeof rawState === 'object') ? rawState : {};
  const errors = [];
  const advisories = [];

  const modeSpec = MODE_SPECS[st.labelMode] || null;
  if (!modeSpec) errors.push({ code: 'INVALID_LABEL_MODE', field: 'labelMode', message: `Unsupported label mode "${st.labelMode}".` });

  const colorMode = COLOR_MODES.includes(st.colorMode) ? st.colorMode : null;
  if (!colorMode) errors.push({ code: 'INVALID_COLOR_MODE', field: 'colorMode', message: `Unsupported color mode "${st.colorMode}".` });

  const sub = SUBSECTORS[st.subsector] || null;
  if (!sub) errors.push({ code: 'INVALID_SUBSECTOR', field: 'subsector', message: `Unsupported 40 CFR §84.54 subsector "${st.subsector}".` });

  const role = ENTITY_ROLES.includes(st.entityRole) ? st.entityRole : null;
  if (!role) errors.push({ code: 'INVALID_ENTITY_ROLE', field: 'entityRole', message: `Unsupported entity role "${st.entityRole}".` });

  if (sub && role) {
    if (role === 'specified_component' && sub.sector !== 'rachp') {
      errors.push({ code: 'COMPONENT_INVALID_SECTOR', field: 'entityRole', message: 'Specified components (§84.52/§84.58(b)) apply only to RACHP sector subsectors.' });
    } else if (!sub.roles.includes(role)) {
      errors.push({ code: 'INVALID_ENTITY_ROLE', field: 'entityRole', message: `Subsector "${sub.label}" allows role(s): ${sub.roles.join(', ')} (got "${role}").` });
    }
  }
  if (modeSpec && role && modeSpec.id === 'compact_component_3x1_5' && role !== 'specified_component') {
    errors.push({ code: 'MODE_ROLE_MISMATCH', field: 'entityRole', message: 'Compact 3"x1.5" Component modality requires entity_role="specified_component".' });
  }
  if (modeSpec && sub && modeSpec.id === 'foam_aerosol_3x2' && sub.sector !== 'foam' && sub.sector !== 'aerosol') {
    errors.push({ code: 'MODE_SECTOR_MISMATCH', field: 'subsector', message: 'Foam/Aerosol 3"x2" modality requires a foam or aerosol subsector.' });
  }

  let componentLabel = '';
  if (role === 'specified_component') {
    if (!COMPONENT_TYPES[st.componentType]) {
      errors.push({ code: 'INVALID_COMPONENT_TYPE', field: 'componentType', message: 'Select a §84.52 specified component type (condensing_unit, condenser, compressor, evaporator_unit, evaporator).' });
    } else {
      componentLabel = COMPONENT_TYPES[st.componentType];
    }
  }

  const chemicalDisplayIn = checkTextField(errors, st.chemicalDisplay, 'chemicalDisplay', 'Chemical / ASHRAE display name', FIELD_LIMITS.chemicalDisplay, false);
  const customBlendIn = st.refrigerantPreset === 'custom_blend'
    ? checkTextField(errors, st.customBlendSpec, 'customBlendSpec', 'Custom blend formula', FIELD_LIMITS.customBlendSpec, true)
    : '';
  const oemName = checkTextField(errors, st.oemName, 'oemName', 'Manufacturer / OEM name', FIELD_LIMITS.oemName, false);
  const modelNumber = checkTextField(errors, st.modelNumber, 'modelNumber', 'Model number', FIELD_LIMITS.modelNumber, false);
  const serialNumber = checkTextField(errors, st.serialNumber, 'serialNumber', 'Serial / Lot number', FIELD_LIMITS.serialNumber, false);
  const usesFoam = Boolean(sub && (sub.sector === 'foam' || sub.sector === 'aerosol'));
  const foamWeightsIn = usesFoam
    ? checkTextField(errors, st.foamWeightsText, 'foamWeightsText', 'Relative HFC weights text', FIELD_LIMITS.foamWeightsText, false)
    : '';

  const gwpInfo = evaluateSubstanceGwp(st.refrigerantPreset, customBlendIn);
  if (!gwpInfo.ok) {
    errors.push(...gwpInfo.errors);
  } else if (!gwpInfo.hasRegulatedHfc) {
    errors.push({
      code: 'EXEMPT_NO_REGULATED_HFC',
      field: 'refrigerantPreset',
      message: `${gwpInfo.canonicalCode} contains zero Appendix A regulated HFCs. 40 CFR §84.58 HFC labeling does not apply; export blocked to prevent misleading statutory claims.`
    });
  }

  const fieldChargeBlank = Boolean(st.fieldChargeBlank);
  if (fieldChargeBlank && role !== 'system') {
    errors.push({ code: 'INVALID_FIELD_CHARGE_BLANK', field: 'fieldChargeBlank', message: 'Blank "Date of First Charge" line is permitted only for field-charged systems (§84.58(a)(2)).' });
  }

  let dateDisplay = '';
  let dateLabel = 'MFG DATE';
  let effIso = '2026-08-01';
  let modelYear = null;

  if (sub && sub.isMvacModelYear) {
    const my = parseStrictPositiveNumber(st.modelYear);
    if (my === null || !Number.isInteger(my) || my < FIELD_LIMITS.minModelYear || my > FIELD_LIMITS.maxModelYear) {
      errors.push({ code: 'INVALID_MODEL_YEAR', field: 'modelYear', message: `MVAC Model Year must be an integer between ${FIELD_LIMITS.minModelYear} and ${FIELD_LIMITS.maxModelYear}.` });
    } else {
      modelYear = my;
      dateLabel = 'MODEL YEAR';
      dateDisplay = `MY ${my}`;
      effIso = `${my}-01-01`;
    }
  } else if (fieldChargeBlank && role === 'system') {
    dateLabel = 'DATE OF FIRST CHARGE';
    dateDisplay = '_______________';
    const rawMfg = String(st.mfgDate ?? '').trim();
    if (rawMfg) {
      const parsedDt = parseAimDate(rawMfg);
      if (!parsedDt.ok) errors.push({ code: parsedDt.code, field: 'mfgDate', message: parsedDt.message });
      else effIso = parsedDt.effectiveIso;
    } else {
      effIso = '2027-01-01';
      advisories.push({ code: 'FIELD_CHARGE_DATE_ESTIMATED', message: 'Field-charge date left blank for installer entry; compliance evaluated against 2027-01-01 active Phase 1 limits.' });
    }
  } else {
    const parsedDt = parseAimDate(st.mfgDate);
    if (!parsedDt.ok) errors.push({ code: parsedDt.code, field: 'mfgDate', message: parsedDt.message });
    else {
      dateLabel = role === 'system' ? 'FIRST CHARGE DATE' : 'MFG DATE';
      dateDisplay = parsedDt.raw;
      effIso = parsedDt.effectiveIso;
      if (parsedDt.kind !== 'full') {
        advisories.push({ code: 'PARTIAL_DATE_CONSERVATIVE', message: `Partial date "${parsedDt.raw}" evaluated conservatively at ${parsedDt.effectiveIso}; enter YYYY-MM-DD for exact pre-cutoff dates.` });
      }
    }
  }

  // Charge, ice harvest rate, and temperature validations (scoped strictly to active subsector sections)
  const usesCharge = Boolean(sub && (sub.requiresCharge200lb || sub.requiresCharge500g || sub.id === 'rachp_chiller_ipr'));
  const rawChargeUnit = String(st.chargeUnit ?? '').trim();
  const chargeUnitValid = rawChargeUnit === 'lb' || rawChargeUnit === 'g';
  const chargeUnit = rawChargeUnit === 'g' ? 'g' : 'lb';
  const chargeBand = String(st.chargeBand || 'exact');
  const rawChargeVal = String(st.chargeValue ?? '').trim();
  let chargeLb = null, chargeG = null, isGte200 = false, isGt500g = false, chargeLine = '';

  if (usesCharge) {
    const allowedBands = sub.requiresCharge200lb
      ? ['exact', 'gte_200lb', 'lt_200lb']
      : (sub.requiresCharge500g ? ['exact', 'lte_500g', 'gt_500g'] : ['exact']);
    if (!allowedBands.includes(chargeBand)) {
      errors.push({
        code: 'INVALID_CHARGE_BAND',
        field: 'chargeBand',
        message: `Charge band "${chargeBand}" is invalid for subsector "${sub.label}". Allowed: ${allowedBands.join(', ')}.`
      });
    } else if (chargeBand === 'exact' && rawChargeVal !== '') {
      if (!chargeUnitValid) {
        errors.push({ code: 'INVALID_CHARGE_UNIT', field: 'chargeUnit', message: 'Charge unit must be explicitly specified as "lb" or "g".' });
      }
      const num = parseStrictPositiveNumber(rawChargeVal);
      if (num === null) {
        errors.push({ code: 'INVALID_CHARGE', field: 'chargeValue', message: 'Charge capacity must be a strict positive number (no NaN or scientific notation).' });
      } else if (chargeUnitValid) {
        chargeLb = chargeUnit === 'lb' ? num : num / 453.59237;
        chargeG = chargeUnit === 'g' ? num : num * 453.59237;
        isGte200 = chargeLb >= 200;
        isGt500g = chargeG > 500;
      }
    }

    if (allowedBands.includes(chargeBand)) {
      if (sub.requiresCharge200lb) {
        if (chargeBand === 'gte_200lb') { isGte200 = true; chargeLine = 'CHARGE CAPACITY: >= 200 lb'; }
        else if (chargeBand === 'lt_200lb') { isGte200 = false; chargeLine = 'CHARGE CAPACITY: < 200 lb'; }
        else if (chargeLb !== null) {
          chargeLine = `FULL CHARGE: ${rawChargeVal} ${chargeUnit} (${isGte200 ? '>= 200 lb' : '< 200 lb'})`;
        } else if (rawChargeVal === '') {
          errors.push({ code: 'MISSING_CHARGE_CAPACITY', field: 'chargeValue', message: '40 CFR §84.58(a)(3) requires exact refrigerant charge or >= 200 lb / < 200 lb threshold indication.' });
        }
      } else if (sub.requiresCharge500g) {
        if (chargeBand === 'gt_500g') { isGt500g = true; chargeLine = 'CHARGE SIZE: > 500 g'; }
        else if (chargeBand === 'lte_500g') { isGt500g = false; chargeLine = 'CHARGE SIZE: <= 500 g'; }
        else if (chargeG !== null) {
          chargeLine = `CHARGE SIZE: ${rawChargeVal} ${chargeUnit} (${isGt500g ? '> 500 g' : '<= 500 g'})`;
        } else if (rawChargeVal === '') {
          errors.push({ code: 'MISSING_CHARGE_CAPACITY', field: 'chargeValue', message: '40 CFR §84.58(a)(4) requires exact charge size or <= 500 g / > 500 g indication.' });
        }
      } else if (chargeLb !== null) {
        chargeLine = `CHARGE: ${rawChargeVal} ${chargeUnit}`;
      }
    }
  }

  const iceType = st.iceType === 'continuous' ? 'continuous' : (st.iceType === 'batch' ? 'batch' : '');
  const harvestBand = String(st.harvestBand || 'exact');
  let isGtIceLimit = false, iceLine = '';
  if (sub && sub.requiresIce) {
    if (!iceType) errors.push({ code: 'MISSING_ICE_TYPE', field: 'iceType', message: '40 CFR §84.58(a)(5) requires ice machine type (batch or continuous).' });
    const thresh = iceType === 'continuous' ? 1200 : 1000;
    const rawHarv = String(st.harvestRate ?? '').trim();
    if (harvestBand === 'gt_limit') { isGtIceLimit = true; iceLine = `ICE TYPE: ${iceType.toUpperCase()} | HARVEST: > ${thresh.toLocaleString('en-US')} lb/24h`; }
    else if (harvestBand === 'lte_limit') { isGtIceLimit = false; iceLine = `ICE TYPE: ${iceType.toUpperCase()} | HARVEST: <= ${thresh.toLocaleString('en-US')} lb/24h`; }
    else if (rawHarv !== '') {
      const hv = parseStrictPositiveNumber(rawHarv);
      if (hv === null) errors.push({ code: 'INVALID_HARVEST_RATE', field: 'harvestRate', message: 'Ice harvest rate must be a strict positive number (lb/24h).' });
      else {
        isGtIceLimit = hv > thresh;
        iceLine = `ICE TYPE: ${iceType.toUpperCase()} | HARVEST: ${rawHarv} lb/24h (${isGtIceLimit ? '>' : '<='} ${thresh.toLocaleString('en-US')})`;
      }
    } else {
      errors.push({ code: 'MISSING_HARVEST_RATE', field: 'harvestRate', message: '40 CFR §84.58(a)(5) requires harvest rate (lb/24h) or threshold band.' });
    }
  }

  const usesTemp = Boolean(sub && sub.requiresTemp);
  let tempMinC = null, tempMaxC = null, tempLine = '';
  if (usesTemp) {
    const rawTmin = String(st.tempMinC ?? '').trim();
    const rawTmax = String(st.tempMaxC ?? '').trim();
    if (rawTmin !== '') {
      tempMinC = parseStrictPositiveNumber(rawTmin, { allowZero: true, allowNegative: true });
      if (tempMinC === null || tempMinC < -200 || tempMinC > 100) errors.push({ code: 'INVALID_TEMPERATURE', field: 'tempMinC', message: 'Minimum temperature (C) must be a valid number between -200 and 100.' });
    }
    if (rawTmax !== '') {
      tempMaxC = parseStrictPositiveNumber(rawTmax, { allowZero: true, allowNegative: true });
      if (tempMaxC === null || tempMaxC < -200 || tempMaxC > 100) errors.push({ code: 'INVALID_TEMPERATURE', field: 'tempMaxC', message: 'Maximum temperature (C) must be a valid number between -200 and 100.' });
    }
    if (tempMinC !== null && tempMaxC !== null && tempMaxC < tempMinC) {
      errors.push({ code: 'INVALID_TEMP_RANGE', field: 'tempMaxC', message: 'Maximum design temperature cannot be lower than minimum temperature.' });
    }
    if (tempMinC === null) {
      errors.push({ code: 'MISSING_TEMPERATURE', field: 'tempMinC', message: 'Design temperature (C) is required for Intermodal Containers (§84.54(a)(6)) and IPR (§84.58(a)(6)).' });
    } else {
      const rangeStr = tempMaxC !== null ? `${tempMinC} C to ${tempMaxC} C` : `${tempMinC} C`;
      const lbl = sub.id === 'rachp_intermodal' ? 'BOX TEMP' : (sub.id === 'rachp_chiller_ipr' ? 'EXITING FLUID TEMP' : 'EVAPORATOR ENTRY TEMP');
      tempLine = `${lbl}: ${rangeStr}`;
    }
  }

  const semiLte100 = Boolean(st.semiconductorLte100);
  if (semiLte100) {
    if (sub && sub.id !== 'rachp_chiller_ipr' && sub.id !== 'rachp_ipr_no_chiller') {
      errors.push({ code: 'SEMICONDUCTOR_INVALID_SUBSECTOR', field: 'semiconductorLte100', message: 'Semiconductor 2030 extension applies only to IPR Chillers or IPR Systems <= 100 lb.' });
    } else if (chargeBand !== 'exact') {
      errors.push({ code: 'SEMICONDUCTOR_REQUIRES_EXACT_CHARGE', field: 'chargeBand', message: '91 FR 31329 semiconductor 2030 extension requires exact refrigerant charge <= 100 lb (threshold bands such as < 200 lb are insufficient).' });
    } else if (chargeLb === null) {
      if (rawChargeVal === '') {
        errors.push({ code: 'SEMICONDUCTOR_REQUIRES_EXACT_CHARGE', field: 'chargeValue', message: '91 FR 31329 semiconductor 2030 extension requires an explicit exact charge value <= 100 lb.' });
      }
    } else if (chargeLb > 100) {
      errors.push({ code: 'SEMICONDUCTOR_EXCEEDS_100LB', field: 'chargeValue', message: '91 FR 31329 semiconductor 2030 extension requires refrigerant charge <= 100 lb.' });
    }
  }
  const labCentrifuge = Boolean(st.labCentrifuge);
  if (labCentrifuge && sub && (sub.id !== 'rachp_ipr_no_chiller' || role !== 'product')) {
    errors.push({ code: 'LAB_CENTRIFUGE_PRODUCT_ONLY', field: 'labCentrifuge', message: '§84.54(a)(12)(v) 2028 lab centrifuge/shaker table extension applies only to IPR non-chiller products.' });
  }
  const aerosolExempt = Boolean(st.aerosolExemptUse);
  if (aerosolExempt && gwpInfo.ok && sub) {
    const validSub = sub.id === 'aerosol_general';
    const validHfc = gwpInfo.regulatedHfcs.every((h) => h === 'HFC-134a' || h === 'HFC-43-10mee' || h === 'HFC-245fa');
    if (!validSub || !validHfc) {
      errors.push({ code: 'AEROSOL_EXEMPT_INVALID_SUBSTANCE', field: 'aerosolExemptUse', message: '§84.54(a)(16)(i) 2028 exemption applies only to aerosols using HFC-134a (15 listed uses), HFC-43-10mee, or HFC-245fa.' });
    }
  }

  let rule = null, isRestricted = false, servicingOnlyRequired = false, sellThroughCutoff = null, foamClaimLine = '';
  const chemLabelText = chemicalDisplayIn || (gwpInfo.ok ? gwpInfo.defaultDisplay : '');

  if (sub && gwpInfo.ok && gwpInfo.hasRegulatedHfc && errors.length === 0) {
    rule = resolveSubsectorRule(sub, {
      effIso, isSystem: role === 'system', isProduct: role === 'product',
      chargeLb, chargeG, isGte200, isGt500g, cascadeHighSide: Boolean(st.cascadeHighSide),
      pre2025: Boolean(st.pre2025Components), permit2023: Boolean(st.buildingPermit2023),
      semiLte100, labCentrifuge, ul621: Boolean(st.ul621Scope), aerosolExempt,
      iceType, isGtIceLimit, tempMinC: tempMinC ?? 0, modelYear: modelYear ?? 2025, gwpInfo
    });
    if (role === 'product' && sub.sellThroughYears > 0 && rule.complianceDate) {
      sellThroughCutoff = addYearsIso(rule.complianceDate, sub.sellThroughYears);
    }
    const active = rule.forceActive !== undefined ? rule.forceActive : (effIso >= rule.complianceDate);
    let exceeds = false;
    let matchedListCode = '';
    if (rule.kind === 'gwp' && rule.limit !== null) exceeds = gwpInfo.gwp >= rule.limit;
    else if (rule.kind === 'list') {
      const m = matchSubstanceInList(gwpInfo, chemLabelText, rule.listSet);
      exceeds = m.matched;
      matchedListCode = m.matchedCode;
    }

    if (st.pre2025Components && role === 'specified_component' && (sub.id === 'rachp_res_lc_ac_hp_split' || sub.id === 'rachp_vrf')) {
      advisories.push({ code: 'PRE2025_SYSTEM_ONLY_IGNORED', message: 'Pre-2025/pre-2026 component installation exemption applies only to field-assembled systems, not newly manufactured specified components (§84.58(b)).' });
    }
    if (rule.exempt && rule.exemptReason) advisories.push({ code: 'REGULATORY_EXEMPTION', message: rule.exemptReason });
    if (rule.nextPhaseDate) advisories.push({ code: 'PHASE2_TIGHTENING_NOTICE', message: `Phase 2 limit tightens to GWP < 150 / < 300 effective ${rule.nextPhaseDate}.` });

    if (active && exceeds && !rule.exempt) {
      isRestricted = true;
      if (role === 'specified_component') {
        servicingOnlyRequired = true;
        advisories.push({ code: 'SERVICING_ONLY_MANDATED', message: `40 CFR §84.58(b): Exceeds ${rule.phaseLabel} — mandatory "${SERVICING_ONLY_VERBATIM}" banner locked.` });
      } else {
        const subDesc = (gwpInfo.canonicalCode === 'CUSTOM_BLEND' && matchedListCode)
          ? `CUSTOM_BLEND (matches prohibited formulation ${matchedListCode})`
          : gwpInfo.canonicalCode;
        const detail = rule.kind === 'gwp'
          ? `GWP ${gwpInfo.displayGwp} violates strict inequality GWP < ${rule.limit} (${rule.phaseLabel})`
          : `${subDesc} is prohibited on ${rule.listName} (eff. ${rule.complianceDate})`;
        errors.push({ code: 'AIM_SUBSTANCE_RESTRICTED', field: 'refrigerantPreset', message: `${detail}. Export blocked (Fail-Closed). Use a compliant substitute or switch to specified_component for servicing.` });
      }
    }

    if (sub.sector === 'foam' || sub.sector === 'aerosol') {
      const claimMode = st.foamGwpClaim === 'gwp_lt_150' ? 'gwp_lt_150' : 'weights';
      const needsC2 = gwpInfo.regulatedHfcCount > 1 || gwpInfo.gwp >= 150;
      if (claimMode === 'gwp_lt_150') {
        if (gwpInfo.gwp >= 150) {
          errors.push({ code: 'AIM_FALSE_GWP150_CLAIM', field: 'foamGwpClaim', message: `Calculated GWP is ${gwpInfo.displayGwp} (>= 150). Printing "GWP<150" violates 40 CFR §84.54(i) & §84.58(c)(2).` });
        } else {
          foamClaimLine = 'GWP<150';
        }
      } else if (needsC2 || foamWeightsIn) {
        const autoW = gwpInfo.breakdown.map((b) => `${b.id} ${b.pct}%`).join(', ');
        foamClaimLine = `HFC WEIGHTS: ${foamWeightsIn || autoW}`;
      }
    }
  }

  // QR code validation & local matrix encoding
  const qrEnabled = Boolean(st.qrEnabled);
  let qrMatrix = null, qrCaption = '';
  if (qrEnabled) {
    if (modeSpec && !modeSpec.supportsQr) {
      errors.push({ code: 'MODE_NO_QR', field: 'qrEnabled', message: `Modality "${modeSpec.label}" does not include a QR panel. Choose 5"x3" QR Nameplate, 4"x2", 3"x2", or 4"x4" Card.` });
    }
    const qv = validateQrUrl(st.qrUrl);
    if (!qv.ok) errors.push({ code: qv.code, field: 'qrUrl', message: qv.message });
    qrCaption = checkTextField(errors, st.qrCaption, 'qrCaption', 'Adjacent QR purpose caption', FIELD_LIMITS.qrCaption, true);
    if (qv.ok && errors.length === 0) {
      try { qrMatrix = encodeQrMatrix(qv.url); } catch (err) {
        errors.push({ code: 'QR_ENCODE_ERROR', field: 'qrUrl', message: err.message });
      }
    }
  }

  let layout = null;
  if (errors.length === 0 && modeSpec && sub && gwpInfo.ok) {
    const layoutRes = buildLabelLayout({
      modeSpec, colorMode, subsector: sub, entityRole: role, componentLabel,
      chemicalText: chemLabelText, gwpInfo, dateLabel, dateDisplay,
      chargeLine, iceLine, tempLine, foamClaimLine,
      servicingOnlyRequired, oemName, modelNumber, serialNumber,
      qrEnabled, qrMatrix, qrCaption,
      includeBleed: Boolean(st.includeBleed), includeCutline: Boolean(st.includeCutline)
    });
    if (!layoutRes.ok) errors.push(...layoutRes.errors);
    else layout = layoutRes.layout;
  }

  return {
    ok: errors.length === 0 && Boolean(layout),
    errors,
    advisories,
    modeSpec,
    subsector: sub,
    rule,
    gwpInfo: gwpInfo.ok ? gwpInfo : null,
    isRestricted,
    servicingOnlyRequired,
    sellThroughCutoff,
    qrMatrix,
    cfr: sub ? `${sub.cfr} | ${modeSpec ? modeSpec.cfr : '40 CFR §84.58'}` : '40 CFR Part 84 Subpart B',
    trim: modeSpec ? { wIn: modeSpec.wIn, hIn: modeSpec.hIn, trimKey: modeSpec.trimKey, multiUpLabel: modeSpec.multiUpLabel, sheetBleedPt: modeSpec.sheetBleedPt } : null,
    layout
  };
}
