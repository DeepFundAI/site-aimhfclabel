// Deterministic High-Contrast Vector Layout Engine (5 Modalities) — AimHfcLabel Local v1.0.1
// ZERO copyright/brand/disclaimer leaks inside exported regulatory labels; strict AFM overflow gate
import { SERVICING_ONLY_VERBATIM } from './aim-constants.mjs';
import { fitFontSizeSingleLine, wrapTextStrict } from './text-metrics.mjs';

function buildQrRects(qrMatrix, boxX, boxY, boxSize) {
  const total = qrMatrix.totalModules; // size + 8 (4-module quiet zone each side)
  const modPt = boxSize / total;
  const qz = qrMatrix.quietZone;
  const rects = [{ x: boxX, y: boxY, w: boxSize, h: boxSize, fill: 'white', stroke: 'black', sw: 0.6 }];
  const n = qrMatrix.size;
  for (let r = 0; r < n; r += 1) {
    let c = 0;
    while (c < n) {
      if (qrMatrix.modules[r][c] === 1) {
        const start = c;
        while (c < n && qrMatrix.modules[r][c] === 1) c += 1;
        rects.push({
          x: boxX + (qz + start) * modPt,
          y: boxY + (qz + r) * modPt,
          w: (c - start) * modPt,
          h: modPt,
          fill: 'black',
          stroke: '',
          sw: 0
        });
      } else {
        c += 1;
      }
    }
  }
  return { rects, qrGeom: { x: boxX, y: boxY, sizePt: boxSize, modPt, matrix: qrMatrix } };
}

function fitLinesBlock(text, maxW, maxFs, minFs, maxLines, bold = false) {
  for (let fs = maxFs; fs >= minFs - 0.01; fs = Math.round((fs - 0.3) * 10) / 10) {
    const wrapped = wrapTextStrict(text, maxW, fs, bold);
    if (wrapped.ok && wrapped.lines.length <= maxLines) {
      return { ok: true, fs, lines: wrapped.lines };
    }
  }
  return { ok: false, fs: minFs, lines: [] };
}

export function buildLabelLayout(p) {
  const errors = [];
  const { modeSpec, colorMode, subsector, entityRole, componentLabel, chemicalText, gwpInfo,
    dateLabel, dateDisplay, chargeLine, iceLine, tempLine, foamClaimLine,
    servicingOnlyRequired, oemName, modelNumber, serialNumber,
    qrEnabled, qrMatrix, qrCaption, includeBleed, includeCutline } = p;

  const isColor = colorMode === 'cmyk_industrial';
  const W = modeSpec.trimW;
  const H = modeSpec.trimH;
  const isCompact = modeSpec.id === 'compact_component_3x1_5';
  const isEcom = modeSpec.id === 'ecommerce_card_4x4';
  const is5x3 = modeSpec.id === 'nameplate_5x3_qr';
  const is3x2 = modeSpec.id === 'foam_aerosol_3x2';
  const pad = isCompact ? 5 : (isEcom ? 10 : 7);

  const rects = [];
  const lines = [];
  const texts = [];
  let qrGeom = null;
  let minBodyFontSizePt = 99;

  const addText = (x, y, text, fs, bold, color, align = 'left') => {
    if (!text) return;
    if (fs < minBodyFontSizePt) minBodyFontSizePt = fs;
    texts.push({ x, y, text, fs, bold, color, align });
  };

  // Outer frame border
  rects.push({ x: pad, y: pad, w: W - pad * 2, h: H - pad * 2, fill: 'white', stroke: 'black', sw: isCompact ? 1.0 : 1.3 });

  // Top Header Band
  const hdrH = isCompact ? 16 : (isEcom ? 30 : (is5x3 ? 24 : 20));
  const hdrFill = isColor ? (servicingOnlyRequired ? 'black' : 'safetyYellow') : 'black';
  const hdrInk = hdrFill === 'safetyYellow' ? 'black' : 'white';
  rects.push({ x: pad, y: pad, w: W - pad * 2, h: hdrH, fill: hdrFill, stroke: 'black', sw: 0.9 });

  const hdrTitle = isCompact
    ? '40 CFR 84.58(b) SPECIFIED COMPONENT'
    : (isEcom ? '40 CFR 84.58(f) EPA AIM ACT HFC DISCLOSURE' : '40 CFR 84.58 EPA AIM ACT HFC LABEL');
  const fitHdr = fitFontSizeSingleLine(hdrTitle, W - pad * 2 - 10, isEcom ? 10.5 : (is5x3 ? 9.8 : (isCompact ? 7.6 : 8.4)), 5.4, true);
  if (!fitHdr.ok) errors.push({ code: 'TEXT_OVERFLOW', field: 'labelMode', message: 'Header text overflows trim width.' });
  else addText(W / 2, pad + hdrH * 0.69, hdrTitle, fitHdr.fs, true, hdrInk, 'center');

  let curY = pad + hdrH + (isCompact ? 3 : 5);

  // Mandatory Servicing-Only Banner (§84.58(b)) — high-contrast black bg / white text
  if (servicingOnlyRequired) {
    const banH = isCompact ? 15 : (isEcom ? 22 : 18);
    rects.push({ x: pad + 3, y: curY, w: W - pad * 2 - 6, h: banH, fill: 'black', stroke: 'black', sw: 0.6 });
    const fitSrv = fitFontSizeSingleLine(SERVICING_ONLY_VERBATIM, W - pad * 2 - 14, isEcom ? 10.2 : (isCompact ? 7.8 : 9.2), 5.6, true);
    if (!fitSrv.ok) errors.push({ code: 'TEXT_OVERFLOW', field: 'entityRole', message: 'Mandatory servicing banner overflows trim width.' });
    else addText(W / 2, curY + banH * 0.69, SERVICING_ONLY_VERBATIM, fitSrv.fs, true, 'white', 'center');
    curY += banH + (isCompact ? 3 : 4);
  }

  // Compute text content box vs QR side/bottom box
  let textX = pad + 5;
  let textW = W - pad * 2 - 10;
  let textBottom = H - pad - 4;

  if (qrEnabled && qrMatrix) {
    if (isEcom) {
      // Bottom-right QR panel for 4x4 E-Commerce Card
      const qrBoxSize = 72;
      const qrPanelW = 104;
      const qrPanelX = W - pad - qrPanelW - 4;
      const qrPanelTop = H - pad - 102;
      const qrX = qrPanelX + (qrPanelW - qrBoxSize) / 2;
      const qrBuilt = buildQrRects(qrMatrix, qrX, qrPanelTop, qrBoxSize);
      rects.push(...qrBuilt.rects);
      qrGeom = qrBuilt.qrGeom;
      const capFit = fitLinesBlock(qrCaption, qrPanelW - 4, 6.2, 5.0, 3, false);
      if (!capFit.ok) errors.push({ code: 'TEXT_OVERFLOW', field: 'qrCaption', message: 'QR adjacent purpose caption overflows card panel; shorten caption.' });
      else {
        let cy = qrPanelTop + qrBoxSize + 8;
        for (const ln of capFit.lines) { addText(qrPanelX + qrPanelW / 2, cy, ln, capFit.fs, false, 'black', 'center'); cy += capFit.fs * 1.42; }
      }
      textBottom = qrPanelTop - 4;
    } else {
      // Right-hand QR column for 5x3, 4x2, 3x2
      const qrColW = is5x3 ? 112 : (is3x2 ? 68 : 80);
      const qrSize = is5x3 ? 90 : (is3x2 ? 52 : 62);
      const colX = W - pad - qrColW - 3;
      lines.push({ x1: colX - 3, y1: curY, x2: colX - 3, y2: H - pad - 4, sw: 0.65, color: 'rule' });
      const qrX = colX + (qrColW - qrSize) / 2;
      const qrBuilt = buildQrRects(qrMatrix, qrX, curY + 1, qrSize);
      rects.push(...qrBuilt.rects);
      qrGeom = qrBuilt.qrGeom;

      const availCapH = (H - pad - 4) - (curY + qrSize + 5);
      const maxCapLines = is5x3 ? 5 : 4;
      const capFit = fitLinesBlock(qrCaption, qrColW - 4, is5x3 ? 6.5 : 5.6, 5.0, maxCapLines, false);
      if (!capFit.ok || (capFit.lines.length * capFit.fs * 1.42 > availCapH + 1)) {
        errors.push({ code: 'TEXT_OVERFLOW', field: 'qrCaption', message: 'QR adjacent purpose text exceeds QR panel height; shorten qr_caption or use 5"x3" QR Nameplate.' });
      } else {
        let cy = curY + qrSize + 8;
        for (const ln of capFit.lines) { addText(colX + qrColW / 2, cy, ln, capFit.fs, false, 'black', 'center'); cy += capFit.fs * 1.42; }
      }
      textW = colX - 7 - textX;
    }
  }

  // Assemble statutory content rows
  const rows = [];
  const roleTag = entityRole === 'specified_component'
    ? `COMPONENT: ${componentLabel.toUpperCase()} (${subsector.shortLabel})`
    : `SUBSECTOR: ${subsector.shortLabel} (${entityRole.toUpperCase()})`;
  rows.push({ text: roleTag, bold: true, maxFs: isEcom ? 8.2 : (isCompact ? 6.2 : 7.0), minFs: 5.0, color: 'muted', maxLines: 1, field: 'subsector' });

  const subPrefix = (subsector.sector === 'foam' || subsector.sector === 'aerosol') ? 'HFC AGENT' : 'REFRIGERANT';
  rows.push({ text: `${subPrefix}: ${chemicalText}`, bold: true, maxFs: isEcom ? 13.0 : (is5x3 ? 11.2 : (isCompact ? 8.0 : 9.4)), minFs: 5.5, color: 'black', maxLines: 2, field: 'chemicalDisplay' });

  const gwpBadge = `100-YR GWP: ${gwpInfo.displayGwp}${foamClaimLine === 'GWP<150' ? '  |  GWP<150' : ''}`;
  rows.push({ text: gwpBadge, bold: true, maxFs: isEcom ? 10.5 : (isCompact ? 7.2 : 8.5), minFs: 5.2, color: 'black', maxLines: 1, field: 'refrigerantPreset', highlight: foamClaimLine === 'GWP<150' });

  if (foamClaimLine && foamClaimLine !== 'GWP<150') {
    rows.push({ text: foamClaimLine, bold: false, maxFs: isEcom ? 8.2 : 6.8, minFs: 5.0, color: 'black', maxLines: 2, field: 'foamWeightsText' });
  }
  rows.push({ text: `${dateLabel}: ${dateDisplay}`, bold: true, maxFs: isEcom ? 9.2 : (isCompact ? 6.8 : 7.8), minFs: 5.2, color: 'black', maxLines: 1, field: 'mfgDate' });

  if (chargeLine) rows.push({ text: chargeLine, bold: false, maxFs: isEcom ? 8.6 : (isCompact ? 6.2 : 7.4), minFs: 5.0, color: 'black', maxLines: 1, field: 'chargeValue' });
  if (iceLine) rows.push({ text: iceLine, bold: false, maxFs: isEcom ? 8.4 : 7.0, minFs: 5.0, color: 'black', maxLines: 2, field: 'harvestRate' });
  if (tempLine) rows.push({ text: tempLine, bold: false, maxFs: isEcom ? 8.4 : 7.0, minFs: 5.0, color: 'black', maxLines: 1, field: 'tempMinC' });

  const idParts = [];
  if (oemName) idParts.push(`OEM: ${oemName}`);
  if (modelNumber) idParts.push(`MODEL: ${modelNumber}`);
  if (serialNumber) idParts.push(`S/N: ${serialNumber}`);
  const idText = idParts.join(' | ');
  if (idText && !isEcom) {
    rows.push({ text: idText, bold: false, maxFs: isCompact ? 5.8 : 6.6, minFs: 5.0, color: 'muted', maxLines: 2, field: 'oemName' });
  }

  // Fit rows vertically with strict zero-contact bbox clearance (leading >= 1.42x)
  const availH = (isEcom && qrEnabled ? H - pad - 108 : textBottom) - curY;
  let fittedRows = null;
  for (let scale = 1.0; scale >= 0.64; scale = Math.round((scale - 0.04) * 100) / 100) {
    let yAcc = 0;
    const trial = [];
    let ok = true;
    for (const r of rows) {
      const targetFs = Math.max(r.minFs, Math.round(r.maxFs * scale * 10) / 10);
      const res = r.maxLines === 1
        ? (() => {
            const f1 = fitFontSizeSingleLine(r.text, textW - (r.highlight ? 8 : 0), targetFs, r.minFs, r.bold);
            return f1.ok ? { ok: true, fs: f1.fs, lines: [r.text] } : { ok: false, fs: r.minFs, lines: [] };
          })()
        : fitLinesBlock(r.text, textW, targetFs, r.minFs, r.maxLines, r.bold);
      if (!res.ok) { ok = false; break; }
      const lh = res.fs * 1.42;
      const boxH = res.lines.length * lh + (r.highlight ? 4.5 : 2.5);
      trial.push({ ...r, fs: res.fs, lines: res.lines, lh, boxH });
      yAcc += boxH;
    }
    if (ok && yAcc <= availH + 0.5) { fittedRows = trial; break; }
  }

  if (!fittedRows) {
    errors.push({ code: 'TEXT_OVERFLOW', field: 'chemicalDisplay', message: 'Text exceeds label trim area without shrinking below readable 5.0 pt floor. Shorten optional fields or use a larger modality.' });
  } else {
    let y = curY;
    for (const r of fittedRows) {
      if (r.highlight) {
        const bg = isColor ? 'safetyYellow' : 'softBg';
        rects.push({ x: textX - 2, y, w: textW + 4, h: r.boxH - 1, fill: bg, stroke: 'black', sw: 0.65 });
      }
      let ly = y + r.fs * 1.02 + (r.highlight ? 1.5 : 0.5);
      for (const ln of r.lines) {
        addText(r.highlight ? textX + 2 : textX, ly, ln, r.fs, r.bold, r.color, 'left');
        ly += r.lh;
      }
      y += r.boxH;
    }
  }

  // Bottom-left OEM & §84.58(f) info panel on E-Commerce 4x4 card
  if (isEcom) {
    const botTop = H - pad - 102;
    lines.push({ x1: pad + 4, y1: botTop - 5, x2: W - pad - 4, y2: botTop - 5, sw: 0.8, color: 'rule' });
    const leftW = qrEnabled ? (W - pad * 2 - 118) : (W - pad * 2 - 10);
    const ecomFoot = [
      oemName ? `MANUFACTURER: ${oemName}` : '',
      modelNumber ? `MODEL: ${modelNumber}` : '',
      serialNumber ? `SERIAL / LOT: ${serialNumber}` : '',
      `RULE: ${subsector.cfr}`
    ].filter(Boolean);
    let ey = botTop + 10;
    for (const item of ecomFoot) {
      const fItem = fitLinesBlock(item, leftW, 7.6, 5.2, 2, false);
      if (!fItem.ok) errors.push({ code: 'TEXT_OVERFLOW', field: 'oemName', message: `E-commerce footer field overflows card width: ${item}` });
      else {
        for (const ln of fItem.lines) {
          if (ey > H - pad - 4) errors.push({ code: 'TEXT_OVERFLOW', field: 'oemName', message: 'E-commerce footer exceeds card height.' });
          else { addText(pad + 6, ey, ln, fItem.fs, false, 'black', 'left'); ey += fItem.fs * 1.42; }
        }
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors, layout: null };
  return {
    ok: true,
    errors: [],
    layout: {
      mode: modeSpec.id, trimKey: modeSpec.trimKey, trimW: W, trimH: H,
      trimWIn: modeSpec.wIn, trimHIn: modeSpec.hIn, bgColor: 'white',
      includeBleed, includeCutline, rects, lines, texts, qrGeom, minBodyFontSizePt
    }
  };
}
