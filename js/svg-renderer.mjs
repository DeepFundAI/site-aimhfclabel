// Layered Native Vector SVG Renderer — AimHfcLabel Local v1.0.1
// Strictly separates <g id="bleed-layer">, <g id="artwork-layer">, and <g id="cutline-layer">
// ZERO copyright/brand/disclaimer copy inside exported 40 CFR §84.58 regulatory artwork
import { BLEED_PT, CMYK_PALETTE, PT_PER_IN } from './aim-constants.mjs';

function escXml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function f(n) { return Number(n).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') || '0'; }
function hexOf(colorKey) { return (CMYK_PALETTE[colorKey] || CMYK_PALETTE.black).hex; }

export function renderLabelSvg(layout, options = {}) {
  if (!layout) {
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 288 144" width="4.000in" height="2.000in" role="img" aria-label="Label blocked by compliance errors">',
      '<rect x="1.5" y="1.5" width="285" height="141" fill="#fef2f2" stroke="#b91c1c" stroke-width="2" stroke-dasharray="5,3"/>',
      '<text x="144" y="64" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="13" font-weight="700" fill="#991b1b">EXPORT BLOCKED</text>',
      '<text x="144" y="88" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="9" fill="#7f1d1d">Resolve 40 CFR 84.54 / 84.58 errors to preview</text>',
      '</svg>'
    ].join('\n');
  }

  const useBleed = options.includeBleed !== undefined ? Boolean(options.includeBleed) : Boolean(layout.includeBleed);
  const useCutline = options.includeCutline !== undefined ? Boolean(options.includeCutline) : Boolean(layout.includeCutline);
  const pad = useBleed ? BLEED_PT : 0;
  const totalW = layout.trimW + pad * 2;
  const totalH = layout.trimH + pad * 2;
  const wIn = (totalW / PT_PER_IN).toFixed(3);
  const hIn = (totalH / PT_PER_IN).toFixed(3);

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(totalW)} ${f(totalH)}" width="${wIn}in" height="${hIn}in" role="img" aria-label="${escXml(layout.mode)} regulatory label">`);

  out.push('<g id="bleed-layer">');
  out.push(`  <rect x="0" y="0" width="${f(totalW)}" height="${f(totalH)}" fill="${hexOf(layout.bgColor)}"/>`);
  out.push('</g>');

  out.push(`<g id="artwork-layer" transform="translate(${f(pad)},${f(pad)})">`);
  for (const r of layout.rects) {
    const fill = r.fill ? hexOf(r.fill) : 'none';
    const stroke = r.stroke ? ` stroke="${hexOf(r.stroke)}" stroke-width="${f(r.sw)}"` : '';
    const dash = r.dash ? ` stroke-dasharray="${r.dash.replace(/\s+/g, ',')}"` : '';
    out.push(`  <rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" fill="${fill}"${stroke}${dash}/>`);
  }
  for (const l of layout.lines) {
    const dash = l.dash ? ` stroke-dasharray="${l.dash.replace(/\s+/g, ',')}"` : '';
    out.push(`  <line x1="${f(l.x1)}" y1="${f(l.y1)}" x2="${f(l.x2)}" y2="${f(l.y2)}" stroke="${hexOf(l.color)}" stroke-width="${f(l.sw)}" stroke-linecap="butt"${dash}/>`);
  }
  for (const t of layout.texts) {
    const anchor = t.align === 'center' ? 'middle' : t.align === 'right' ? 'end' : 'start';
    const weight = t.bold ? '700' : '400';
    out.push(`  <text x="${f(t.x)}" y="${f(t.y)}" text-anchor="${anchor}" font-family="Helvetica, Arial, sans-serif" font-size="${f(t.fs)}" font-weight="${weight}" fill="${hexOf(t.color)}">${escXml(t.text)}</text>`);
  }
  out.push('</g>');

  out.push('<g id="cutline-layer">');
  if (useCutline) {
    out.push(`  <rect x="${f(pad)}" y="${f(pad)}" width="${f(layout.trimW)}" height="${f(layout.trimH)}" fill="none" stroke="#ec008c" stroke-width="0.6" stroke-dasharray="4,2"/>`);
  }
  out.push('</g>');
  out.push('</svg>');
  return out.join('\n');
}
