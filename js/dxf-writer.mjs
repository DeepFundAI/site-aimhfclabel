// AutoCAD R12 (AC1009) ASCII DXF 1:1 Die-Cut & Laser-Etch Nameplate Exporter (Exact Inches)
// Emits CUTLINE, optional BLEED, ENGRAVE_FRAME, and when QR is active: 1:1 vector QR_ETCH modules
import { BLEED_IN, PT_PER_IN } from './aim-constants.mjs';

function d4(v) { return Number(v).toFixed(4); }
function pushPair(out, code, val) { out.push(String(code), String(val)); }

function pushLayerDef(out, name, colorNum) {
  pushPair(out, 0, 'LAYER');
  pushPair(out, 2, name);
  pushPair(out, 70, 0);
  pushPair(out, 62, colorNum);
  pushPair(out, 6, 'CONTINUOUS');
}

function pushClosedRectPolyline(out, layer, x0, y0, x1, y1) {
  const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  pushPair(out, 0, 'POLYLINE');
  pushPair(out, 8, layer);
  pushPair(out, 66, 1);
  pushPair(out, 70, 1);
  for (const [x, y] of pts) {
    pushPair(out, 0, 'VERTEX');
    pushPair(out, 8, layer);
    pushPair(out, 10, d4(x)); pushPair(out, 20, d4(y)); pushPair(out, 30, '0.0000');
  }
  pushPair(out, 0, 'SEQEND');
  pushPair(out, 8, layer);
}

export function generateLabelR12Dxf(layout, options = {}) {
  if (!layout) throw new Error('Cannot export DXF from invalid/blocked label layout.');
  const useBleed = options.includeBleed !== undefined ? Boolean(options.includeBleed) : Boolean(layout.includeBleed);
  const hasQr = Boolean(layout.qrGeom);
  const wIn = layout.trimWIn;
  const hIn = layout.trimHIn;
  const extMinX = useBleed ? -BLEED_IN : 0;
  const extMinY = useBleed ? -BLEED_IN : 0;
  const extMaxX = useBleed ? wIn + BLEED_IN : wIn;
  const extMaxY = useBleed ? hIn + BLEED_IN : hIn;

  const layerCount = 2 + (useBleed ? 1 : 0) + (hasQr ? 1 : 0);
  const out = [];

  pushPair(out, 0, 'SECTION'); pushPair(out, 2, 'HEADER');
  pushPair(out, 9, '$ACADVER'); pushPair(out, 1, 'AC1009');
  pushPair(out, 9, '$INSUNITS'); pushPair(out, 70, 1);
  pushPair(out, 9, '$MEASUREMENT'); pushPair(out, 70, 0);
  pushPair(out, 9, '$EXTMIN'); pushPair(out, 10, d4(extMinX)); pushPair(out, 20, d4(extMinY)); pushPair(out, 30, '0.0000');
  pushPair(out, 9, '$EXTMAX'); pushPair(out, 10, d4(extMaxX)); pushPair(out, 20, d4(extMaxY)); pushPair(out, 30, '0.0000');
  pushPair(out, 0, 'ENDSEC');

  pushPair(out, 0, 'SECTION'); pushPair(out, 2, 'TABLES');
  pushPair(out, 0, 'TABLE'); pushPair(out, 2, 'LTYPE'); pushPair(out, 70, 1);
  pushPair(out, 0, 'LTYPE'); pushPair(out, 2, 'CONTINUOUS'); pushPair(out, 70, 0);
  pushPair(out, 3, 'Solid line'); pushPair(out, 72, 65); pushPair(out, 73, 0); pushPair(out, 40, '0.0');
  pushPair(out, 0, 'ENDTAB');

  pushPair(out, 0, 'TABLE'); pushPair(out, 2, 'LAYER'); pushPair(out, 70, layerCount);
  pushLayerDef(out, 'CUTLINE', 1);
  pushLayerDef(out, 'ENGRAVE_FRAME', 3);
  if (useBleed) pushLayerDef(out, 'BLEED', 5);
  if (hasQr) pushLayerDef(out, 'QR_ETCH', 7);
  pushPair(out, 0, 'ENDTAB'); pushPair(out, 0, 'ENDSEC');

  pushPair(out, 0, 'SECTION'); pushPair(out, 2, 'BLOCKS'); pushPair(out, 0, 'ENDSEC');

  pushPair(out, 0, 'SECTION'); pushPair(out, 2, 'ENTITIES');
  pushClosedRectPolyline(out, 'CUTLINE', 0, 0, wIn, hIn);
  if (useBleed) pushClosedRectPolyline(out, 'BLEED', -BLEED_IN, -BLEED_IN, wIn + BLEED_IN, hIn + BLEED_IN);

  // Outer etched border frame from layout.rects[0]
  if (layout.rects.length > 0) {
    const f0 = layout.rects[0];
    const x0 = f0.x / PT_PER_IN;
    const x1 = (f0.x + f0.w) / PT_PER_IN;
    const y0 = (layout.trimH - (f0.y + f0.h)) / PT_PER_IN;
    const y1 = (layout.trimH - f0.y) / PT_PER_IN;
    pushClosedRectPolyline(out, 'ENGRAVE_FRAME', x0, y0, x1, y1);
  }

  // Vector QR dark strips on QR_ETCH layer (Y-up inches)
  if (hasQr) {
    const { x, y, modPt, matrix } = layout.qrGeom;
    const qz = matrix.quietZone;
    const n = matrix.size;
    for (let r = 0; r < n; r += 1) {
      let c = 0;
      while (c < n) {
        if (matrix.modules[r][c] === 1) {
          const start = c;
          while (c < n && matrix.modules[r][c] === 1) c += 1;
          const rx0 = (x + (qz + start) * modPt) / PT_PER_IN;
          const rx1 = (x + (qz + c) * modPt) / PT_PER_IN;
          const ryTop = (layout.trimH - (y + (qz + r) * modPt)) / PT_PER_IN;
          const ryBot = (layout.trimH - (y + (qz + r + 1) * modPt)) / PT_PER_IN;
          pushClosedRectPolyline(out, 'QR_ETCH', rx0, ryBot, rx1, ryTop);
        } else {
          c += 1;
        }
      }
    }
  }

  pushPair(out, 0, 'ENDSEC');
  pushPair(out, 0, 'EOF');
  return out.join('\r\n') + '\r\n';
}
