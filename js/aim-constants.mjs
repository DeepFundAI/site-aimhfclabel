// 40 CFR Part 84 Subpart B (91 FR 31329, eff. 2026-07-27) Constants & Modalities — AimHfcLabel Local v1.0.1
export const APP_NAME = 'AimHfcLabel Local';
export const APP_VERSION = '1.0.1';
export const WORK_ID = 'aimhfclabel-local';
export const PT_PER_IN = 72;
export const BLEED_IN = 0.125;
export const BLEED_PT = 9;
export const BLEED_16TH_PT = 4.5;

export const COPYRIGHT_NOTICE = '© 2026 DeepFundAI · Original Work. All Rights Reserved. Unauthorized mirroring, scraping, or redistribution is prohibited.';
export const SERVICING_ONLY_VERBATIM = 'For servicing existing equipment only';
export const DEFAULT_QR_CAPTION = 'Scan QR code for 40 CFR 84.58 HFC compliance disclosure';

export const CMYK_PALETTE = {
  black: { cmyk: '0 0 0 1', hex: '#000000' },
  white: { cmyk: '0 0 0 0', hex: '#ffffff' },
  muted: { cmyk: '0 0 0 0.72', hex: '#474747' },
  rule: { cmyk: '0 0 0 0.35', hex: '#a6a6a6' },
  softBg: { cmyk: '0 0 0 0.06', hex: '#f0f0f0' },
  safetyYellow: { cmyk: '0 0.12 0.95 0', hex: '#ffd900' },
  warnRed: { cmyk: '0 0.92 0.88 0', hex: '#e6141f' }
};

export const COLOR_MODES = ['cmyk_industrial', 'mono_etch'];
export const ENTITY_ROLES = ['product', 'system', 'specified_component'];
export const COMPONENT_TYPES = {
  condensing_unit: 'Condensing Unit',
  condenser: 'Condenser',
  compressor: 'Compressor',
  evaporator_unit: 'Evaporator Unit',
  evaporator: 'Evaporator'
};

export const MODE_SPECS = {
  nameplate_4x2: {
    id: 'nameplate_4x2',
    label: 'Equipment Nameplate (4" x 2")',
    trimKey: 'plate_4x2',
    wIn: 4.0,
    hIn: 2.0,
    trimW: 288,
    trimH: 144,
    multiUpLabel: 'US Letter 8-Up',
    sheetBleedPt: BLEED_16TH_PT,
    cfr: '40 CFR §84.58(a)-(d)',
    supportsQr: true,
    defaultQr: false,
    supportsPng: false
  },
  nameplate_5x3_qr: {
    id: 'nameplate_5x3_qr',
    label: 'HVACR Nameplate + QR (5" x 3")',
    trimKey: 'plate_5x3',
    wIn: 5.0,
    hIn: 3.0,
    trimW: 360,
    trimH: 216,
    multiUpLabel: 'US Letter Landscape 4-Up',
    sheetBleedPt: BLEED_PT,
    cfr: '40 CFR §84.58(a)-(e)',
    supportsQr: true,
    defaultQr: true,
    supportsPng: false
  },
  compact_component_3x1_5: {
    id: 'compact_component_3x1_5',
    label: 'Specified Component (3" x 1.5")',
    trimKey: 'plate_3x1_5',
    wIn: 3.0,
    hIn: 1.5,
    trimW: 216,
    trimH: 108,
    multiUpLabel: 'US Letter 10-Up',
    sheetBleedPt: BLEED_PT,
    cfr: '40 CFR §84.58(b)',
    supportsQr: false,
    defaultQr: false,
    supportsPng: false
  },
  foam_aerosol_3x2: {
    id: 'foam_aerosol_3x2',
    label: 'Foam / Aerosol Label (3" x 2")',
    trimKey: 'plate_3x2',
    wIn: 3.0,
    hIn: 2.0,
    trimW: 216,
    trimH: 144,
    multiUpLabel: 'US Letter 10-Up',
    sheetBleedPt: BLEED_16TH_PT,
    cfr: '40 CFR §84.58(c)',
    supportsQr: true,
    defaultQr: false,
    supportsPng: false
  },
  ecommerce_card_4x4: {
    id: 'ecommerce_card_4x4',
    label: 'E-Commerce Compliance Card (4" x 4")',
    trimKey: 'card_4x4',
    wIn: 4.0,
    hIn: 4.0,
    trimW: 288,
    trimH: 288,
    multiUpLabel: 'US Letter 4-Up / 1200x1200 PNG',
    sheetBleedPt: BLEED_16TH_PT,
    cfr: '40 CFR §84.58(f)',
    supportsQr: true,
    defaultQr: true,
    supportsPng: true
  }
};

export const FIELD_LIMITS = {
  chemicalDisplay: 80,
  customBlendSpec: 220,
  oemName: 56,
  modelNumber: 40,
  serialNumber: 36,
  foamWeightsText: 84,
  qrUrl: 200,
  qrCaption: 96,
  rowId: 40,
  maxCopies: 24,
  minYear: 2020,
  maxYear: 2040,
  minModelYear: 2025,
  maxModelYear: 2035
};

// Statutory restricted lists verbatim from 40 CFR §84.54(a)(7), (c)(8), (c)(14) (21 entries)
export const RESTRICTED_LIST_21 = [
  'R-402A', 'R-402B', 'R-404A', 'R-407B', 'R-408A', 'R-410B', 'R-417A', 'R-421A', 'R-421B',
  'R-422A', 'R-422B', 'R-422C', 'R-422D', 'R-424A', 'R-428A', 'R-434A', 'R-438A', 'R-507A',
  'R-125/290/134a/600a (55/1/42.5/1.5)', 'RS-44 (2003 formulation)', 'GHG-X5'
];

// Statutory restricted list verbatim from 40 CFR §84.54(a)(8)(ii) (37 entries)
export const RESTRICTED_LIST_37_ICE = [
  'R-402A', 'R-402B', 'R-404A', 'R-407A', 'R-407B', 'R-407C', 'R-407F', 'R-408A', 'R-410A',
  'R-410B', 'R-411A', 'R-411B', 'R-417A', 'R-417C', 'R-420A', 'R-421A', 'R-421B', 'R-422A',
  'R-422B', 'R-422C', 'R-422D', 'R-424A', 'R-426A', 'R-428A', 'R-434A', 'R-437A', 'R-438A',
  'R-442A', 'R-507A', 'HFC-134a', 'R-125/290/134a/600a (55/1/42.5/1.5)', 'RB-276',
  'RS-24 (2002 formulation)', 'RS-44 (2003 formulation)', 'GHG-X5', 'G2018C', 'Freeze 12'
];

// Statutory restricted list verbatim from 40 CFR §84.54(a)(9)(ii)-(iii) & (c)(15) (38 entries)
export const RESTRICTED_LIST_38_FOOD = [
  'R-402A', 'R-402B', 'R-404A', 'R-407A', 'R-407B', 'R-407C', 'R-407F', 'R-407H', 'R-408A',
  'R-410A', 'R-410B', 'R-411A', 'R-411B', 'R-417A', 'R-417C', 'R-420A', 'R-421A', 'R-421B',
  'R-422A', 'R-422B', 'R-422C', 'R-422D', 'R-424A', 'R-426A', 'R-427A', 'R-428A', 'R-434A',
  'R-437A', 'R-438A', 'R-507A', 'HFC-134a', 'HFC-227ea', 'R-125/290/134a/600a (55/1/42.5/1.5)',
  'RB-276', 'RS-24 (2002 formulation)', 'RS-44 (2003 formulation)', 'GHG-X5', 'Freeze 12'
];

// Public nominal mass-fraction signatures for prohibited HFC/HC formulations in 21/37/38 lists
// Prevents bypassing restricted-list gates via custom_blend mass-fraction entry
export const RESTRICTED_BLEND_COMPOSITIONS = {
  'R-404A': [['HFC-125', 44.0], ['HFC-143a', 52.0], ['HFC-134a', 4.0]],
  'R-407A': [['HFC-32', 20.0], ['HFC-125', 40.0], ['HFC-134a', 40.0]],
  'R-407B': [['HFC-32', 10.0], ['HFC-125', 70.0], ['HFC-134a', 20.0]],
  'R-407C': [['HFC-32', 23.0], ['HFC-125', 25.0], ['HFC-134a', 52.0]],
  'R-407F': [['HFC-32', 30.0], ['HFC-125', 30.0], ['HFC-134a', 40.0]],
  'R-407H': [['HFC-32', 32.5], ['HFC-125', 15.0], ['HFC-134a', 52.5]],
  'R-410A': [['HFC-32', 50.0], ['HFC-125', 50.0]],
  'R-410B': [['HFC-32', 45.0], ['HFC-125', 55.0]],
  'R-417A': [['HFC-125', 46.6], ['HFC-134a', 50.0], ['R-600 (butane)', 3.4]],
  'R-417C': [['HFC-125', 19.5], ['HFC-134a', 78.8], ['R-600 (butane)', 1.7]],
  'R-421A': [['HFC-125', 58.0], ['HFC-134a', 42.0]],
  'R-421B': [['HFC-125', 85.0], ['HFC-134a', 15.0]],
  'R-422A': [['HFC-125', 85.1], ['HFC-134a', 11.5], ['R-600a (isobutane)', 3.4]],
  'R-422B': [['HFC-125', 55.0], ['HFC-134a', 42.0], ['R-600a (isobutane)', 3.0]],
  'R-422C': [['HFC-125', 82.0], ['HFC-134a', 15.0], ['R-600a (isobutane)', 3.0]],
  'R-422D': [['HFC-125', 65.1], ['HFC-134a', 31.5], ['R-600a (isobutane)', 3.4]],
  'R-424A': [['HFC-125', 50.5], ['HFC-134a', 47.0], ['R-600a (isobutane)', 0.9], ['R-600 (butane)', 1.0], ['Hydrocarbons (C5-C20)', 0.6]],
  'R-426A': [['HFC-125', 5.1], ['HFC-134a', 93.0], ['R-600 (butane)', 1.3], ['Hydrocarbons (C5-C20)', 0.6]],
  'R-427A': [['HFC-32', 15.0], ['HFC-125', 25.0], ['HFC-143a', 10.0], ['HFC-134a', 50.0]],
  'R-428A': [['HFC-125', 77.5], ['HFC-143a', 20.0], ['R-290 (propane)', 0.6], ['R-600a (isobutane)', 1.9]],
  'R-434A': [['HFC-125', 63.2], ['HFC-143a', 18.0], ['HFC-134a', 16.0], ['R-600a (isobutane)', 2.8]],
  'R-437A': [['HFC-125', 19.5], ['HFC-134a', 78.5], ['R-600 (butane)', 1.4], ['Hydrocarbons (C5-C20)', 0.6]],
  'R-438A': [['HFC-32', 8.5], ['HFC-125', 45.0], ['HFC-134a', 44.2], ['R-600 (butane)', 1.7], ['Hydrocarbons (C5-C20)', 0.6]],
  'R-442A': [['HFC-32', 31.0], ['HFC-125', 31.0], ['HFC-134a', 30.0], ['HFC-152a', 3.0], ['HFC-227ea', 5.0]],
  'R-507A': [['HFC-125', 50.0], ['HFC-143a', 50.0]],
  'R-125/290/134a/600a (55/1/42.5/1.5)': [['HFC-125', 55.0], ['R-290 (propane)', 1.0], ['HFC-134a', 42.5], ['R-600a (isobutane)', 1.5]],
  'HFC-134a': [['HFC-134a', 100.0]],
  'HFC-227ea': [['HFC-227ea', 100.0]]
};
