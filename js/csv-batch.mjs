// Pure Local Zero-Dependency RFC-4180 18-Column Batch CSV Validator — AimHfcLabel Local v1.0.1
// STRICT: Exact 18 headers, zero CDN/SheetJS, duplicate sanitized row_id collision blocked, Fail-Closed per row
import { FIELD_LIMITS, MODE_SPECS } from './aim-constants.mjs';
import { evaluateAimLabel, parseAimDate, SUBSECTORS } from './aim-rules.mjs';
import { sanitizeFilename } from './export-utils.mjs';
import { createBlankState } from './presets.mjs';
import { findControlChars, findNonWinAnsiChars } from './winansi.mjs';

export const MAX_BATCH_ROWS = 100;

export const BATCH_CSV_HEADERS = [
  'row_id', 'label_mode', 'subsector', 'entity_role', 'component_type', 'refrigerant_code',
  'mfg_date', 'charge_value', 'charge_unit', 'cascade_high_side', 'ice_type', 'harvest_rate',
  'temp_min_c', 'temp_max_c', 'foam_gwp_claim', 'qr_url', 'qr_caption', 'copies'
];

const ALLOWED_HEADERS = new Set(BATCH_CSV_HEADERS);

export function parseRfc4180Strict(csvText) {
  const clean = String(csvText ?? '').replace(/^\uFEFF/, '');
  if (!clean.trim()) return { ok: false, error: 'CSV input is empty.', rows: [] };
  const rows = [];
  let row = [], field = '', inQuotes = false, i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false;
        const next = clean[i + 1];
        if (next !== undefined && next !== ',' && next !== '\r' && next !== '\n') {
          return { ok: false, error: `Invalid character "${next}" immediately after closing quote on row ${rows.length + 1}.`, rows: [] };
        }
        i += 1; continue;
      }
      field += ch; i += 1; continue;
    }
    if (ch === '"') {
      if (field.length > 0) return { ok: false, error: `Unexpected quote inside unquoted field on row ${rows.length + 1}.`, rows: [] };
      inQuotes = true; i += 1; continue;
    }
    if (ch === ',') { row.push(field); field = ''; i += 1; continue; }
    if (ch === '\r' || ch === '\n') {
      row.push(field); field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      if (ch === '\r' && clean[i + 1] === '\n') i += 2;
      else i += 1;
      continue;
    }
    field += ch; i += 1;
  }
  if (inQuotes) return { ok: false, error: 'Unclosed double-quoted CSV field.', rows: [] };
  row.push(field);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return { ok: true, error: '', rows };
}

function parseOptionalBool(raw, fieldName, extraErrors) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s === '' || s === 'false' || s === '0' || s === 'no') return false;
  if (s === 'true' || s === '1' || s === 'yes') return true;
  extraErrors.push({ code: 'INVALID_BOOLEAN', field: fieldName, message: `Column "${fieldName}" must be true/false or blank (got "${raw}").` });
  return false;
}

export function evaluateBatchCsv(csvText) {
  const parsed = parseRfc4180Strict(csvText);
  if (!parsed.ok) return { ok: false, fatalError: parsed.error, results: [], totalCopies: 0 };
  if (parsed.rows.length < 2) return { ok: false, fatalError: 'CSV must contain a header row and at least 1 data row.', results: [], totalCopies: 0 };

  const headers = parsed.rows[0].map((h) => h.trim().toLowerCase());
  const seenHdr = new Set();
  const unknownHdrs = [];
  for (const h of headers) {
    if (!h) return { ok: false, fatalError: 'CSV contains an empty column header.', results: [], totalCopies: 0 };
    if (seenHdr.has(h)) return { ok: false, fatalError: `Duplicate CSV header "${h}" is prohibited.`, results: [], totalCopies: 0 };
    seenHdr.add(h);
    if (!ALLOWED_HEADERS.has(h)) unknownHdrs.push(h);
  }
  if (unknownHdrs.length > 0) {
    return { ok: false, fatalError: `Unknown CSV column header(s): ${unknownHdrs.join(', ')}. Expected exact 18-column template.`, results: [], totalCopies: 0 };
  }
  const missing = BATCH_CSV_HEADERS.filter((h) => !seenHdr.has(h));
  if (missing.length > 0) {
    return { ok: false, fatalError: `Missing required CSV header(s): ${missing.join(', ')}.`, results: [], totalCopies: 0 };
  }

  const dataRows = parsed.rows.slice(1);
  if (dataRows.length > MAX_BATCH_ROWS) {
    return { ok: false, fatalError: `Batch exceeds maximum limit (${dataRows.length} > ${MAX_BATCH_ROWS} rows). Split into chunks of <= 100 rows.`, results: [], totalCopies: 0 };
  }

  const results = [];
  const seenRowIds = new Map();
  const seenFileSlugs = new Map();
  let totalCopies = 0;

  for (let idx = 0; idx < dataRows.length; idx += 1) {
    const cells = dataRows[idx];
    const rowNum = idx + 2;
    if (cells.length !== headers.length) {
      results.push({
        rowNum, rowId: cells[0] || `Row-${rowNum}`, labelMode: '', copies: 0, ok: false,
        errors: [{ code: 'COLUMN_COUNT_MISMATCH', field: 'csv', message: `Row ${rowNum} has ${cells.length} columns; expected ${headers.length}.` }],
        advisories: [], evalResult: null, layout: null
      });
      continue;
    }

    const rawRec = {}, rec = {};
    for (let c = 0; c < headers.length; c += 1) { rawRec[headers[c]] = cells[c]; rec[headers[c]] = cells[c].trim(); }
    const extraErrors = [];

    for (const col of headers) {
      const ctrl = findControlChars(rawRec[col]);
      if (ctrl.length > 0) extraErrors.push({ code: 'CONTROL_CHAR_NOT_ALLOWED', field: col, message: `Column "${col}" cannot contain control chars (${ctrl.join(', ')}).` });
    }

    if (!rec.row_id) extraErrors.push({ code: 'MISSING_REQUIRED_FIELD', field: 'row_id', message: 'row_id is required.' });
    else {
      if (rec.row_id.length > FIELD_LIMITS.rowId) extraErrors.push({ code: 'FIELD_TOO_LONG', field: 'row_id', message: `row_id exceeds ${FIELD_LIMITS.rowId} chars.` });
      const badId = findNonWinAnsiChars(rec.row_id);
      if (badId.length > 0) extraErrors.push({ code: 'NON_WINANSI_CHAR', field: 'row_id', message: `row_id has non-WinAnsi chars (${badId.join(' ')}).` });
      const normId = rec.row_id.toLowerCase();
      const slugId = sanitizeFilename(rec.row_id);
      if (seenRowIds.has(normId)) {
        extraErrors.push({ code: 'DUPLICATE_ROW_ID', field: 'row_id', message: `Duplicate row_id "${rec.row_id}" (matches row ${seenRowIds.get(normId)}).` });
      } else if (seenFileSlugs.has(slugId)) {
        extraErrors.push({ code: 'DUPLICATE_ROW_ID_FILENAME', field: 'row_id', message: `Row "${rec.row_id}" collides with row ${seenFileSlugs.get(slugId)} on filename slug "${slugId}".` });
      } else { seenRowIds.set(normId, rowNum); seenFileSlugs.set(slugId, rowNum); }
    }

    let copies = 0;
    if (!/^\d+$/.test(rec.copies)) extraErrors.push({ code: 'INVALID_COPIES', field: 'copies', message: `copies must be integer 1..${FIELD_LIMITS.maxCopies} (got "${rec.copies}").` });
    else {
      copies = Number(rec.copies);
      if (copies < 1 || copies > FIELD_LIMITS.maxCopies) extraErrors.push({ code: 'INVALID_COPIES', field: 'copies', message: `copies must be between 1 and ${FIELD_LIMITS.maxCopies}.` });
    }

    if (!MODE_SPECS[rec.label_mode]) {
      extraErrors.push({ code: 'INVALID_LABEL_MODE', field: 'label_mode', message: `Unsupported label_mode "${rec.label_mode}".` });
    }
    const cascadeHigh = parseOptionalBool(rec.cascade_high_side, 'cascade_high_side', extraErrors);
    if (rec.charge_unit && rec.charge_unit !== 'lb' && rec.charge_unit !== 'g') {
      extraErrors.push({ code: 'INVALID_CHARGE_UNIT', field: 'charge_unit', message: `charge_unit must be "lb", "g", or blank (got "${rec.charge_unit}").` });
    }
    if (rec.charge_value !== '' && rec.charge_unit === '') {
      extraErrors.push({ code: 'MISSING_CHARGE_UNIT', field: 'charge_unit', message: 'charge_unit ("lb" or "g") is required whenever charge_value is provided (no silent fallback).' });
    }
    if (rec.foam_gwp_claim && rec.foam_gwp_claim !== 'weights' && rec.foam_gwp_claim !== 'gwp_lt_150') {
      extraErrors.push({ code: 'INVALID_FOAM_CLAIM', field: 'foam_gwp_claim', message: `foam_gwp_claim must be "weights", "gwp_lt_150", or blank (got "${rec.foam_gwp_claim}").` });
    }

    const subInfo = SUBSECTORS[rec.subsector] || null;
    const st = createBlankState();
    st.labelMode = rec.label_mode;
    st.colorMode = 'cmyk_industrial';
    st.subsector = rec.subsector;
    st.entityRole = rec.entity_role;
    st.componentType = rec.component_type;
    if (rec.refrigerant_code.includes(':')) {
      st.refrigerantPreset = 'custom_blend';
      st.customBlendSpec = rec.refrigerant_code;
    } else {
      st.refrigerantPreset = rec.refrigerant_code;
    }
    st.modelYear = '';
    if (rec.mfg_date.toUpperCase() === 'BLANK') {
      st.fieldChargeBlank = true;
      st.mfgDate = '';
    } else if (/^MY\s*\d{4}$/i.test(rec.mfg_date)) {
      if (subInfo && subInfo.isMvacModelYear) {
        st.modelYear = rec.mfg_date.replace(/^MY\s*/i, '');
        st.mfgDate = `${st.modelYear}-01-01`;
      } else {
        st.mfgDate = rec.mfg_date;
      }
    } else {
      st.mfgDate = rec.mfg_date;
      if (subInfo && subInfo.isMvacModelYear) {
        const dt = parseAimDate(rec.mfg_date);
        if (dt.ok) st.modelYear = String(dt.year);
        else extraErrors.push({ code: dt.code, field: 'mfg_date', message: `Invalid MVAC model year/date "${rec.mfg_date}". Use "MY YYYY", "YYYY", or a valid calendar date.` });
      }
    }
    st.chargeValue = rec.charge_value;
    st.chargeUnit = rec.charge_unit;
    st.chargeBand = 'exact';
    st.cascadeHighSide = cascadeHigh;
    st.iceType = rec.ice_type;
    st.harvestRate = rec.harvest_rate;
    st.harvestBand = 'exact';
    st.tempMinC = rec.temp_min_c;
    st.tempMaxC = rec.temp_max_c;
    st.foamGwpClaim = rec.foam_gwp_claim || 'weights';
    st.qrEnabled = Boolean(rec.qr_url || rec.qr_caption);
    st.qrUrl = rec.qr_url;
    st.qrCaption = rec.qr_caption;

    const ev = evaluateAimLabel(st);
    const allErrors = [...extraErrors, ...ev.errors];
    const ok = allErrors.length === 0 && ev.ok;
    if (ok) totalCopies += copies;

    results.push({
      rowNum, rowId: rec.row_id || `Row-${rowNum}`, labelMode: rec.label_mode, copies, ok,
      errors: allErrors, advisories: ev.advisories || [], evalResult: ev, layout: ok ? ev.layout : null
    });
  }
  return { ok: results.every((r) => r.ok), fatalError: '', results, totalCopies };
}

export function getSampleBatchCsv() {
  const rows = [
    BATCH_CSV_HEADERS,
    ['AIM-001', 'nameplate_5x3_qr', 'rachp_res_lc_ac_hp_split', 'system', '', 'R-454B', '2026-08-15', '', '', '', '', '', '', '', '', 'https://hvac.example/epa/AIM-001', 'Scan QR for 40 CFR 84.58 HFC disclosure', '2'],
    ['AIM-002', 'nameplate_4x2', 'rachp_retail_remote', 'system', '', 'R-448A', '2026-09-01', '240', 'lb', 'false', '', '', '', '', '', '', '', '2'],
    ['AIM-003', 'compact_component_3x1_5', 'rachp_res_lc_ac_hp_split', 'specified_component', 'condensing_unit', 'R-410A', '2026-08-20', '', '', '', '', '', '', '', '', '', '', '2'],
    ['AIM-004', 'foam_aerosol_3x2', 'foam_general', 'product', '', 'HFC-152a', '2026-08-10', '', '', '', '', '', '', '', 'gwp_lt_150', '', '', '2'],
    ['AIM-005', 'ecommerce_card_4x4', 'rachp_ice_self', 'product', '', 'R-454C', '2026-08-25', '', '', '', 'batch', '850', '', '', '', 'https://ice.example/epa/AIM-005', 'Scan QR for 40 CFR 84.58(f) card', '2']
  ];
  return rows.map((r) => r.join(',')).join('\n');
}
