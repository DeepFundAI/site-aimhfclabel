// Curated 40 CFR §84.54 / §84.58 Presets & Strict JSON Importer — AimHfcLabel Local v1.0.1
import { DEFAULT_QR_CAPTION, MODE_SPECS } from './aim-constants.mjs';
import { SUBSECTORS } from './aim-rules.mjs';

export function createBlankState() {
  return {
    labelMode: 'nameplate_5x3_qr',
    colorMode: 'cmyk_industrial',
    subsector: 'rachp_res_lc_ac_hp_split',
    entityRole: 'system',
    componentType: 'condensing_unit',
    refrigerantPreset: 'R-454B',
    customBlendSpec: '',
    chemicalDisplay: '',
    mfgDate: '2026-08-15',
    fieldChargeBlank: false,
    modelYear: '2026',
    chargeValue: '',
    chargeUnit: 'lb',
    chargeBand: 'exact',
    cascadeHighSide: false,
    pre2025Components: false,
    semiconductorLte100: false,
    labCentrifuge: false,
    buildingPermit2023: false,
    ul621Scope: false,
    aerosolExemptUse: false,
    iceType: 'batch',
    harvestRate: '',
    harvestBand: 'exact',
    tempMinC: '',
    tempMaxC: '',
    foamGwpClaim: 'gwp_lt_150',
    foamWeightsText: '',
    oemName: '',
    modelNumber: '',
    serialNumber: '',
    qrEnabled: false,
    qrUrl: '',
    qrCaption: DEFAULT_QR_CAPTION,
    includeBleed: true,
    includeCutline: true
  };
}

export const PRESETS = {
  res_split_r454b_qr: {
    id: 'res_split_r454b_qr',
    label: 'Res AC Split R-454B (5x3 QR)',
    state: {
      ...createBlankState(),
      labelMode: 'nameplate_5x3_qr',
      subsector: 'rachp_res_lc_ac_hp_split',
      entityRole: 'system',
      refrigerantPreset: 'R-454B',
      chemicalDisplay: 'R-454B (HFC-32 / HFO-1234yf)',
      mfgDate: '2026-08-15',
      fieldChargeBlank: true,
      oemName: 'NORTHSTAR HVAC SYSTEMS INC.',
      modelNumber: 'NS-HP454-36A',
      serialNumber: '2608-44901',
      qrEnabled: true,
      qrUrl: 'https://compliance.northstar-hvac.example/epa-84-58/NS-HP454-36A',
      qrCaption: DEFAULT_QR_CAPTION
    }
  },
  supermarket_r448a_2026: {
    id: 'supermarket_r448a_2026',
    label: 'Retail Remote R-448A (2026 <1400)',
    state: {
      ...createBlankState(),
      labelMode: 'nameplate_4x2',
      subsector: 'rachp_retail_remote',
      entityRole: 'system',
      refrigerantPreset: 'R-448A',
      chemicalDisplay: 'R-448A',
      mfgDate: '2026-09-01',
      chargeValue: '240',
      chargeUnit: 'lb',
      chargeBand: 'exact',
      oemName: 'SUMMIT COLD CHAIN MFG.',
      modelNumber: 'SC-RCU-240',
      serialNumber: 'RC26-9012',
      qrEnabled: false
    }
  },
  servicing_comp_r410a: {
    id: 'servicing_comp_r410a',
    label: 'R-410A Service Component (3x1.5)',
    state: {
      ...createBlankState(),
      labelMode: 'compact_component_3x1_5',
      subsector: 'rachp_res_lc_ac_hp_split',
      entityRole: 'specified_component',
      componentType: 'condensing_unit',
      refrigerantPreset: 'R-410A',
      chemicalDisplay: 'R-410A (HFC-32 / HFC-125)',
      mfgDate: '2026-08-20',
      oemName: 'APEX THERM COMPONENTS',
      modelNumber: 'ATC-CU410-3T',
      serialNumber: 'SRV-88124',
      qrEnabled: false
    }
  },
  foam_hfc152a_3x2: {
    id: 'foam_hfc152a_3x2',
    label: 'Foam HFC-152a GWP<150 (3x2)',
    state: {
      ...createBlankState(),
      labelMode: 'foam_aerosol_3x2',
      subsector: 'foam_general',
      entityRole: 'product',
      refrigerantPreset: 'HFC-152a',
      chemicalDisplay: 'HFC-152a (1,1-Difluoroethane)',
      mfgDate: '2026-08-10',
      foamGwpClaim: 'gwp_lt_150',
      oemName: 'POLYSHIELD INSULATION CORP.',
      modelNumber: 'PS-XPS-200',
      serialNumber: 'LOT-26H08'
    }
  },
  ecom_ice_card_4x4: {
    id: 'ecom_ice_card_4x4',
    label: 'E-Commerce Card + QR (4x4 PNG)',
    state: {
      ...createBlankState(),
      labelMode: 'ecommerce_card_4x4',
      subsector: 'rachp_ice_self',
      entityRole: 'product',
      refrigerantPreset: 'R-454C',
      chemicalDisplay: 'R-454C',
      mfgDate: '2026-08-25',
      iceType: 'batch',
      harvestRate: '850',
      harvestBand: 'exact',
      oemName: 'GLACIERPRO COMMERCIAL ICE',
      modelNumber: 'GP-B850-454C',
      serialNumber: 'ICE-260825',
      qrEnabled: true,
      qrUrl: 'https://glacierpro.example/aim-compliance/GP-B850-454C',
      qrCaption: 'Scan QR for 40 CFR 84.58(e)-(f) compliance sheet'
    }
  }
};

export function clonePreset(id) {
  const p = PRESETS[id] || PRESETS.res_split_r454b_qr;
  return { ...createBlankState(), ...p.state };
}

export function applyModeSwitchPreservingUserInput(state, newMode) {
  const spec = MODE_SPECS[newMode];
  if (!spec) return;
  state.labelMode = newMode;
  if (newMode === 'compact_component_3x1_5') {
    state.entityRole = 'specified_component';
    state.qrEnabled = false;
    state.fieldChargeBlank = false;
    const sub = SUBSECTORS[state.subsector];
    if (!sub || !sub.roles.includes('specified_component')) state.subsector = 'rachp_res_lc_ac_hp_split';
  } else if (newMode === 'foam_aerosol_3x2') {
    state.entityRole = 'product';
    state.fieldChargeBlank = false;
    const sub = SUBSECTORS[state.subsector];
    if (!sub || (sub.sector !== 'foam' && sub.sector !== 'aerosol')) {
      state.subsector = 'foam_general';
      state.refrigerantPreset = 'HFC-152a';
      state.chemicalDisplay = 'HFC-152a (1,1-Difluoroethane)';
      state.foamGwpClaim = 'gwp_lt_150';
    }
  } else if (spec.defaultQr && !state.qrEnabled && state.qrUrl) {
    state.qrEnabled = true;
  }
}

const STRING_KEYS = new Set([
  'labelMode', 'colorMode', 'subsector', 'entityRole', 'componentType', 'refrigerantPreset',
  'customBlendSpec', 'chemicalDisplay', 'mfgDate', 'modelYear', 'chargeValue', 'chargeUnit',
  'chargeBand', 'iceType', 'harvestRate', 'harvestBand', 'tempMinC', 'tempMaxC',
  'foamGwpClaim', 'foamWeightsText', 'oemName', 'modelNumber', 'serialNumber', 'qrUrl', 'qrCaption'
]);
const BOOL_KEYS = new Set([
  'fieldChargeBlank', 'cascadeHighSide', 'pre2025Components', 'semiconductorLte100',
  'labCentrifuge', 'buildingPermit2023', 'ul621Scope', 'aerosolExemptUse',
  'qrEnabled', 'includeBleed', 'includeCutline'
]);

export function parseImportedAimJson(rawText) {
  let obj;
  try { obj = JSON.parse(String(rawText ?? '')); } catch (err) {
    return { ok: false, error: `Invalid JSON syntax: ${err.message}` };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, error: 'Imported JSON must be a non-empty object.' };
  }
  const src = (obj.state && typeof obj.state === 'object' && !Array.isArray(obj.state)) ? obj.state : obj;
  const keys = Object.keys(src);
  if (keys.length === 0) return { ok: false, error: 'Imported JSON state object is empty ({}).' };
  const next = createBlankState();
  let recognized = 0;
  for (const k of keys) {
    const v = src[k];
    if (STRING_KEYS.has(k)) {
      if (typeof v !== 'string' && typeof v !== 'number') return { ok: false, error: `Field "${k}" must be a string.` };
      next[k] = String(v);
      recognized += 1;
    } else if (BOOL_KEYS.has(k)) {
      if (typeof v !== 'boolean') return { ok: false, error: `Field "${k}" must be a boolean (true/false).` };
      next[k] = v;
      recognized += 1;
    }
  }
  if (recognized === 0) return { ok: false, error: 'No recognized AimHfcLabel state fields found in JSON.' };
  return { ok: true, state: next };
}
