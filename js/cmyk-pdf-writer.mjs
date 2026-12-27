// Native DeviceCMYK Vector PDF Writer — AimHfcLabel Local v1.0.1
// 1:1 ISO TrimBox/BleedBox (1/8" bleed) & US Letter Multi-Up Press Sheets (zero crop-mark overlap)
// STRICT: ZERO copyright/brand/disclaimer marks inside exported 40 CFR §84.58 labels
import { BLEED_16TH_PT, BLEED_PT } from './aim-constants.mjs';
import {
  assemblePdfDocument, drawCropMarksCmyk, drawLineCmyk, drawRectCmyk, drawTextCmyk
} from './pdf-primitives.mjs';

const LETTER_W = 612;
const LETTER_H = 792;

function stampLabelOps(ops, layout, ox, oy, pageH, { bleedPt = 0, showCropMarks = false, cropOpts = {} } = {}) {
  const { trimW, trimH, bgColor } = layout;
  drawRectCmyk(ops, ox - bleedPt, oy - bleedPt, trimW + bleedPt * 2, trimH + bleedPt * 2, { fill: bgColor }, pageH);
  for (const r of layout.rects) {
    drawRectCmyk(ops, ox + r.x, oy + r.y, r.w, r.h, { fill: r.fill, stroke: r.stroke, sw: r.sw, dash: r.dash || '' }, pageH);
  }
  for (const l of layout.lines) {
    drawLineCmyk(ops, ox + l.x1, oy + l.y1, ox + l.x2, oy + l.y2, l.sw, l.color, pageH, l.dash || '');
  }
  for (const t of layout.texts) {
    drawTextCmyk(ops, ox + t.x, oy + t.y, t.text, t.fs, t.bold, t.color, pageH, t.align);
  }
  if (showCropMarks) {
    drawCropMarksCmyk(ops, ox, oy, trimW, trimH, pageH, cropOpts);
  }
}

export function generateSingleLabelPdf(layout, options = {}) {
  if (!layout) throw new Error('Cannot generate PDF from invalid/blocked label layout.');
  const useBleed = options.includeBleed !== undefined ? Boolean(options.includeBleed) : Boolean(layout.includeBleed);
  const bleedPt = useBleed ? BLEED_PT : 0;
  const margin = useBleed ? 27 : 0;
  const pageW = layout.trimW + margin * 2;
  const pageH = layout.trimH + margin * 2;
  const trimBox = [margin, margin, margin + layout.trimW, margin + layout.trimH];
  const bleedBox = [margin - bleedPt, margin - bleedPt, margin + layout.trimW + bleedPt, margin + layout.trimH + bleedPt];
  const ops = [];
  stampLabelOps(ops, layout, margin, margin, pageH, {
    bleedPt,
    showCropMarks: useBleed,
    cropOpts: { gap: bleedPt + 3, len: 10, sw: 0.45 }
  });
  return assemblePdfDocument([{ w: pageW, h: pageH, bleedBox, trimBox, ops }]);
}

export function getMultiUpGrid(trimKey, useBleed) {
  if (trimKey === 'plate_4x2') {
    // 4"x2" (288x144) -> 2 cols x 4 rows = 8-Up on US Letter Portrait (612x792)
    // X: 2*288=576, gx=16 (half=8), x0=10 -> 1/16" safe bleed; Y: 4*144=576, 3*44=132, y0=42
    const bleedPt = useBleed ? BLEED_16TH_PT : 0;
    return {
      pageW: LETTER_W, pageH: LETTER_H, cols: 2, rows: 4, perPage: 8, x0: 10, y0: 42, gx: 16, gy: 44, bleedPt,
      outerX: useBleed ? { gap: 5.5, len: 3.5 } : { gap: 2.5, len: 6.5 },
      innerX: useBleed ? { gap: 5.2, len: 2.0 } : { gap: 2.5, len: 4.5 },
      outerY: useBleed ? { gap: 6.5, len: 12.0 } : { gap: 3.0, len: 12.0 },
      innerY: useBleed ? { gap: 6.5, len: 10.0 } : { gap: 3.0, len: 12.0 },
      sw: 0.4
    };
  }
  if (trimKey === 'plate_5x3') {
    // 5"x3" (360x216) -> 2 cols x 2 rows = 4-Up on US Letter Landscape (792x612)
    // X: 2*360=720, gx=36 (half=18), x0=18; Y: 2*216=432, gy=60 (half=30), y0=60 -> full 1/8" bleed
    const bleedPt = useBleed ? BLEED_PT : 0;
    return {
      pageW: LETTER_H, pageH: LETTER_W, cols: 2, rows: 2, perPage: 4, x0: 18, y0: 60, gx: 36, gy: 60, bleedPt,
      outerX: useBleed ? { gap: 10.5, len: 6.0 } : { gap: 3.0, len: 12.0 },
      innerX: useBleed ? { gap: 10.5, len: 6.0 } : { gap: 3.0, len: 12.0 },
      outerY: useBleed ? { gap: 11.0, len: 12.0 } : { gap: 3.0, len: 12.0 },
      innerY: useBleed ? { gap: 11.0, len: 12.0 } : { gap: 3.0, len: 12.0 },
      sw: 0.4
    };
  }
  if (trimKey === 'plate_3x1_5') {
    // 3"x1.5" (216x108) -> 2 cols x 5 rows = 10-Up on US Letter Portrait (612x792)
    // X: 2*216=432, gx=60, x0=60; Y: 5*108=540, 4*42=168 (half=21), y0=42 -> full 1/8" bleed
    const bleedPt = useBleed ? BLEED_PT : 0;
    return {
      pageW: LETTER_W, pageH: LETTER_H, cols: 2, rows: 5, perPage: 10, x0: 60, y0: 42, gx: 60, gy: 42, bleedPt,
      outerX: useBleed ? { gap: 11.0, len: 12.0 } : { gap: 3.0, len: 12.0 },
      innerX: useBleed ? { gap: 11.0, len: 12.0 } : { gap: 3.0, len: 12.0 },
      outerY: useBleed ? { gap: 11.0, len: 12.0 } : { gap: 3.0, len: 12.0 },
      innerY: useBleed ? { gap: 10.5, len: 8.5 } : { gap: 3.0, len: 12.0 },
      sw: 0.4
    };
  }
  if (trimKey === 'plate_3x2') {
    // 3"x2" (216x144) -> 2 cols x 5 rows = 10-Up on US Letter Portrait (612x792)
    // X: 2*216=432, gx=60, x0=60; Y: 5*144=720, 4*14=56 (half=7), y0=8 -> 1/16" safe bleed Y
    const bleedPt = useBleed ? BLEED_16TH_PT : 0;
    return {
      pageW: LETTER_W, pageH: LETTER_H, cols: 2, rows: 5, perPage: 10, x0: 60, y0: 8, gx: 60, gy: 14, bleedPt,
      outerX: useBleed ? { gap: 6.5, len: 12.0 } : { gap: 3.0, len: 12.0 },
      innerX: useBleed ? { gap: 6.5, len: 12.0 } : { gap: 3.0, len: 12.0 },
      outerY: useBleed ? { gap: 5.0, len: 2.2 } : { gap: 2.0, len: 5.0 },
      innerY: useBleed ? { gap: 5.0, len: 1.4 } : { gap: 2.0, len: 4.0 },
      sw: 0.4
    };
  }
  // E-Commerce Card 4"x4" (288x288) -> 2 cols x 2 rows = 4-Up on US Letter Portrait (612x792)
  const bleedPt = useBleed ? BLEED_16TH_PT : 0;
  return {
    pageW: LETTER_W, pageH: LETTER_H, cols: 2, rows: 2, perPage: 4, x0: 10, y0: 84, gx: 16, gy: 48, bleedPt,
    outerX: useBleed ? { gap: 5.5, len: 3.5 } : { gap: 2.5, len: 6.5 },
    innerX: useBleed ? { gap: 5.2, len: 2.0 } : { gap: 2.5, len: 4.5 },
    outerY: useBleed ? { gap: 6.5, len: 12.0 } : { gap: 3.0, len: 12.0 },
    innerY: useBleed ? { gap: 6.5, len: 12.0 } : { gap: 3.0, len: 12.0 },
    sw: 0.4
  };
}

export function generateMultiUpSheetPdf(layout, options = {}) {
  if (!layout) throw new Error('Cannot generate Multi-Up PDF from invalid/blocked label layout.');
  const useBleed = options.includeBleed !== undefined ? Boolean(options.includeBleed) : Boolean(layout.includeBleed);
  const grid = getMultiUpGrid(layout.trimKey, useBleed);
  const copies = options.copies ? Number(options.copies) : grid.perPage;
  return generateBatchMultiUpPdf(Array.from({ length: copies }, () => layout), { includeBleed: useBleed });
}

export function generateBatchMultiUpPdf(layouts, options = {}) {
  if (!Array.isArray(layouts) || layouts.length === 0) {
    throw new Error('Batch Multi-Up PDF requires at least 1 compliant label layout.');
  }
  const useBleed = options.includeBleed !== undefined ? Boolean(options.includeBleed) : true;
  const order = ['plate_4x2', 'plate_5x3', 'plate_3x1_5', 'plate_3x2', 'card_4x4'];
  const pages = [];

  for (const key of order) {
    const group = layouts.filter((l) => l.trimKey === key);
    if (group.length === 0) continue;
    const grid = getMultiUpGrid(key, useBleed);
    for (let start = 0; start < group.length; start += grid.perPage) {
      const slice = group.slice(start, start + grid.perPage);
      const ops = [];
      slice.forEach((lay, idx) => {
        const r = Math.floor(idx / grid.cols);
        const c = idx % grid.cols;
        const ox = grid.x0 + c * (lay.trimW + grid.gx);
        const oy = grid.y0 + r * (lay.trimH + grid.gy);
        const cropOpts = {
          left: c === 0 ? grid.outerX : grid.innerX,
          right: c === grid.cols - 1 ? grid.outerX : grid.innerX,
          top: r === 0 ? grid.outerY : grid.innerY,
          bottom: r === grid.rows - 1 ? grid.outerY : grid.innerY,
          sw: grid.sw
        };
        stampLabelOps(ops, lay, ox, oy, grid.pageH, { bleedPt: grid.bleedPt, showCropMarks: true, cropOpts });
      });
      pages.push({ w: grid.pageW, h: grid.pageH, bleedBox: [0, 0, grid.pageW, grid.pageH], trimBox: [0, 0, grid.pageW, grid.pageH], ops });
    }
  }
  return assemblePdfDocument(pages);
}
