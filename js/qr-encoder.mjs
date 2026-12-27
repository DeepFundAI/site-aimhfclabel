// Pure Local Zero-Dependency ISO/IEC 18004 QR Code Encoder (Model 2, ECC Level M, Versions 1-11)
// Supports up to 251-byte https:// URLs with exact 4-module Quiet Zone for SVG, DeviceCMYK PDF & R12 DXF
import { FIELD_LIMITS } from './aim-constants.mjs';
import { findControlChars, findNonWinAnsiChars } from './winansi.mjs';

// [totalDataCw, ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw] for ECC Level M
const VERSION_M_SPECS = [
  null,
  [16, 10, 1, 16, 0, 0],
  [28, 16, 1, 28, 0, 0],
  [44, 26, 1, 44, 0, 0],
  [64, 18, 2, 32, 0, 0],
  [86, 24, 2, 43, 0, 0],
  [108, 16, 4, 27, 0, 0],
  [124, 18, 4, 31, 0, 0],
  [154, 22, 2, 38, 2, 39],
  [182, 22, 3, 36, 2, 37],
  [216, 26, 4, 43, 1, 44],
  [254, 30, 1, 50, 4, 51]
];

const ALIGN_POS = [
  null,
  [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54]
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    for (let i = 0; i < ecLen - 1; i += 1) rem[i] = rem[i + 1];
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let i = 0; i < ecLen; i += 1) rem[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return Array.from(rem);
}

export function validateQrUrl(rawUrl) {
  const url = String(rawUrl ?? '').trim();
  if (!url) return { ok: false, code: 'QR_URL_REQUIRED', message: 'HTTPS URL is required when 40 CFR §84.58(e) QR code is enabled.' };
  const ctrl = findControlChars(url);
  if (ctrl.length > 0) return { ok: false, code: 'CONTROL_CHAR_NOT_ALLOWED', message: `QR URL cannot contain control chars (${ctrl.join(', ')}).` };
  const bad = findNonWinAnsiChars(url);
  if (bad.length > 0) return { ok: false, code: 'NON_WINANSI_CHAR', message: `QR URL contains non-WinAnsi chars (${bad.join(' ')}).` };
  if (url.length > FIELD_LIMITS.qrUrl) return { ok: false, code: 'FIELD_TOO_LONG', message: `QR URL exceeds ${FIELD_LIMITS.qrUrl} chars.` };
  if (/\s/.test(url)) return { ok: false, code: 'QR_URL_INVALID', message: 'QR URL must not contain whitespace.' };
  if (/^(?:javascript|data|vbscript|file|http):/i.test(url)) {
    return { ok: false, code: 'QR_URL_UNSAFE_SCHEME', message: 'QR URL must use https:// (http://, javascript:, data:, file: are blocked).' };
  }
  if (!/^https:\/\/[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+(?::\d{1,5})?(?:\/[^\s]*)?$/.test(url)) {
    return { ok: false, code: 'QR_URL_INVALID', message: 'QR URL must be a valid https://domain/path URL.' };
  }
  return { ok: true, url };
}

function buildCodewords(bytes, version) {
  const [totalDataCw, ecLen, g1B, g1D, g2B, g2D] = VERSION_M_SPECS[version];
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1); };

  // Mode: Byte (0100), Length: 8 bits for V1-9, 16 bits for V10+
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const capBits = totalDataCw * 8;
  const termLen = Math.min(4, capBits - bits.length);
  for (let i = 0; i < termLen; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let k = 0; k < 8; k += 1) v = (v << 1) | bits[i + k];
    data.push(v);
  }
  let padIdx = 0;
  while (data.length < totalDataCw) {
    data.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx += 1;
  }

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < g1B; i += 1) {
    const blk = data.slice(offset, offset + g1D);
    offset += g1D;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEc(blk, ecLen));
  }
  for (let i = 0; i < g2B; i += 1) {
    const blk = data.slice(offset, offset + g2D);
    offset += g2D;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEc(blk, ecLen));
  }

  const out = [];
  const maxD = Math.max(g1D, g2D);
  for (let i = 0; i < maxD; i += 1) {
    for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i]);
  }
  for (let i = 0; i < ecLen; i += 1) {
    for (const blk of ecBlocks) out.push(blk[i]);
  }
  return out;
}

function computeFormatBits(mask) {
  // ECC Level M = 00
  const data = (0b00 << 3) | (mask & 7);
  let rem = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version) {
  let rem = version << 12;
  for (let i = 17; i >= 12; i -= 1) {
    if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
  }
  return (version << 12) | rem;
}

function createEmptyGrid(size) {
  return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
}

function placeFinder(grid, r0, c0) {
  const size = grid.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const dark = inBox && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      grid[r][c] = dark ? 1 : 0;
    }
  }
}

function placeAlignment(grid, cr, cc) {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      grid[cr + dr][cc + dc] = dist === 1 ? 0 : 1;
    }
  }
}

function setupFunctionPatterns(version) {
  const size = version * 4 + 17;
  const grid = createEmptyGrid(size);
  placeFinder(grid, 0, 0);
  placeFinder(grid, 0, size - 7);
  placeFinder(grid, size - 7, 0);

  const centers = ALIGN_POS[version];
  for (const r of centers) {
    for (const c of centers) {
      if (grid[r][c] === -1) placeAlignment(grid, r, c);
    }
  }

  for (let i = 8; i < size - 8; i += 1) {
    if (grid[6][i] === -1) grid[6][i] = i % 2 === 0 ? 1 : 0;
    if (grid[i][6] === -1) grid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Reserve format areas + dark module
  for (let i = 0; i <= 8; i += 1) {
    if (grid[8][i] === -1) grid[8][i] = 0;
    if (grid[i][8] === -1) grid[i][8] = 0;
  }
  for (let i = size - 8; i < size; i += 1) {
    if (grid[8][i] === -1) grid[8][i] = 0;
    if (grid[i][8] === -1) grid[i][8] = 0;
  }
  grid[4 * version + 9][8] = 1;

  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = (vBits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      grid[a][b] = bit;
      grid[b][a] = bit;
    }
  }
  return grid;
}

function applyFormatBits(grid, mask) {
  const size = grid.length;
  const fmt = computeFormatBits(mask);
  const coords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i += 1) {
    const bit = (fmt >> (14 - i)) & 1;
    grid[coords1[i][0]][coords1[i][1]] = bit;
    if (i < 7) grid[size - 1 - i][8] = bit;
    else grid[8][size - 15 + i] = bit;
  }
}

function maskCond(mask, r, c) {
  if (mask === 0) return (r + c) % 2 === 0;
  if (mask === 1) return r % 2 === 0;
  if (mask === 2) return c % 3 === 0;
  if (mask === 3) return (r + c) % 3 === 0;
  if (mask === 4) return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
  if (mask === 5) return ((r * c) % 2) + ((r * c) % 3) === 0;
  if (mask === 6) return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
  return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
}

function penaltyScore(grid) {
  const n = grid.length;
  let score = 0;
  const evalLine = (get) => {
    let run = 1;
    let prev = get(0);
    for (let i = 1; i < n; i += 1) {
      const cur = get(i);
      if (cur === prev) { run += 1; } else {
        if (run >= 5) score += 3 + (run - 5);
        prev = cur; run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
    for (let i = 0; i <= n - 11; i += 1) {
      const p1 = get(i) === 1 && get(i + 1) === 0 && get(i + 2) === 1 && get(i + 3) === 1 && get(i + 4) === 1 && get(i + 5) === 0 && get(i + 6) === 1 && get(i + 7) === 0 && get(i + 8) === 0 && get(i + 9) === 0 && get(i + 10) === 0;
      const p2 = get(i) === 0 && get(i + 1) === 0 && get(i + 2) === 0 && get(i + 3) === 0 && get(i + 4) === 1 && get(i + 5) === 0 && get(i + 6) === 1 && get(i + 7) === 1 && get(i + 8) === 1 && get(i + 9) === 0 && get(i + 10) === 1;
      if (p1 || p2) score += 40;
    }
  };
  for (let r = 0; r < n; r += 1) evalLine((c) => grid[r][c]);
  for (let c = 0; c < n; c += 1) evalLine((r) => grid[r][c]);
  let dark = 0;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const v = grid[r][c];
      if (v === 1) dark += 1;
      if (r < n - 1 && c < n - 1 && v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
    }
  }
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function encodeQrMatrix(text) {
  const str = String(text ?? '');
  const bytes = Array.from(new TextEncoder().encode(str));
  let version = 0;
  for (let v = 1; v < VERSION_M_SPECS.length; v += 1) {
    const capBytes = VERSION_M_SPECS[v][0] - (v <= 9 ? 2 : 3);
    if (bytes.length <= capBytes) { version = v; break; }
  }
  if (!version) throw new Error(`QR payload too long (${bytes.length} bytes > max Version 11 ECC M).`);

  const codewords = buildCodewords(bytes, version);
  const template = setupFunctionPatterns(version);
  const size = template.length;

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = null;

  for (let mask = 0; mask < 8; mask += 1) {
    const grid = template.map((row) => Int8Array.from(row));
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col -= 1;
      for (let step = 0; step < size; step += 1) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx += 1) {
          const c = col - dx;
          if (grid[r][c] !== -1) continue;
          const bit = bitIdx < totalBits ? (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1 : 0;
          bitIdx += 1;
          grid[r][c] = maskCond(mask, r, c) ? (bit ^ 1) : bit;
        }
      }
      upward = !upward;
    }
    applyFormatBits(grid, mask);
    const sc = penaltyScore(grid);
    if (sc < bestScore) { bestScore = sc; bestMask = mask; bestGrid = grid; }
  }

  return {
    version,
    size,
    quietZone: 4,
    totalModules: size + 8,
    ecc: 'M',
    mask: bestMask,
    modules: bestGrid.map((row) => Array.from(row))
  };
}
