/**
 * Pure TypeScript ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level M, Versions 1-6).
 * Zero external dependencies; outputs a boolean module matrix and crisp SVG with 4-module quiet zone.
 */

// Version 1..6 Level M parameters: [size, totalCodewords, eccPerBlock, numBlocks, alignmentCenters]
const VERSION_TABLE: Array<[number, number, number, number, number[]]> = [
  [21, 26, 10, 1, []], // V1: 16 data bytes
  [25, 44, 16, 1, [6, 18]], // V2: 28 data bytes
  [29, 70, 26, 1, [6, 22]], // V3: 44 data bytes
  [33, 100, 18, 2, [6, 26]], // V4: 64 data bytes
  [37, 134, 24, 2, [6, 30]], // V5: 86 data bytes
  [41, 172, 16, 4, [6, 34]], // V6: 108 data bytes
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], eccCount: number): number[] {
  const gen = rsGeneratorPoly(eccCount);
  const res = new Array(eccCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ res.shift()!;
    res.push(0);
    for (let i = 0; i < eccCount; i++) {
      res[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return res;
}

function formatBitsMask0LevelM(): number {
  // ECC Level M = 00, Mask 0 = 000 -> data = 00000 (0x00)
  // BCH(15,5) remainder for 0 is 0; XOR with 0x5412 -> 0x5412
  return 0x5412;
}

export function encodeQrMatrix(text: string): { version: number; size: number; modules: boolean[][] } {
  const bytes = Array.from(new TextEncoder().encode(text));
  let verIdx = -1;
  for (let i = 0; i < VERSION_TABLE.length; i++) {
    const [, totalCw, eccPerBlock, numBlocks] = VERSION_TABLE[i];
    const dataCap = totalCw - eccPerBlock * numBlocks;
    // Byte mode overhead: 4 bits mode + 8 bits len + 4 bits terminator = 2 bytes
    if (bytes.length + 2 <= dataCap) {
      verIdx = i;
      break;
    }
  }
  if (verIdx === -1) {
    throw new Error('QR payload exceeds 106-byte Version 6 Level M limit; shorten URI or query params.');
  }

  const [size, totalCw, eccPerBlock, numBlocks, align] = VERSION_TABLE[verIdx];
  const dataCapacity = totalCw - eccPerBlock * numBlocks;

  // Build bit buffer (Byte mode = 0100)
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = dataCapacity * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataCw.push(b);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataCw.length < dataCapacity) {
    dataCw.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  // Split into blocks & compute Reed-Solomon ECC
  const blockLen = Math.floor(dataCapacity / numBlocks);
  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  for (let b = 0; b < numBlocks; b++) {
    const slice = dataCw.slice(b * blockLen, (b + 1) * blockLen);
    dataBlocks.push(slice);
    eccBlocks.push(rsRemainder(slice, eccPerBlock));
  }

  // Interleave codewords
  const finalCw: number[] = [];
  for (let i = 0; i < blockLen; i++) {
    for (let b = 0; b < numBlocks; b++) finalCw.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < eccPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) finalCw.push(eccBlocks[b][i]);
  }

  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunc: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setFunc = (r: number, c: number, val: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      modules[r][c] = val;
      isFunc[r][c] = true;
    }
  };

  // Finder patterns + separators
  const drawFinder = (tr: number, tc: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCenter));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  for (const ar of align) {
    for (const ac of align) {
      if (isFunc[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const val = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFunc(ar + dr, ac + dc, val);
        }
      }
    }
  }

  // Reserve format info + dark module
  const fmt = formatBitsMask0LevelM();
  for (let i = 0; i <= 5; i++) setFunc(8, i, ((fmt >>> (14 - i)) & 1) === 1);
  setFunc(8, 7, ((fmt >>> 8) & 1) === 1);
  setFunc(8, 8, ((fmt >>> 7) & 1) === 1);
  setFunc(7, 8, ((fmt >>> 6) & 1) === 1);
  for (let i = 0; i <= 5; i++) setFunc(5 - i, 8, ((fmt >>> (5 - i)) & 1) === 1);

  for (let i = 0; i <= 7; i++) setFunc(8, size - 1 - i, ((fmt >>> i) & 1) === 1);
  for (let i = 0; i <= 6; i++) setFunc(size - 7 + i, 8, ((fmt >>> (14 - i)) & 1) === 1);
  setFunc(size - 8, 8, true); // Dark module

  // Place data bits with Mask 0: (r + c) % 2 === 0
  const dataBits: number[] = [];
  for (const cw of finalCw) {
    for (let i = 7; i >= 0; i--) dataBits.push((cw >>> i) & 1);
  }

  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let colOff = 0; colOff < 2; colOff++) {
        const c = right - colOff;
        if (isFunc[r][c]) continue;
        const bit = bitIdx < dataBits.length ? dataBits[bitIdx++] === 1 : false;
        const mask = (r + c) % 2 === 0;
        modules[r][c] = bit !== mask;
      }
    }
    upward = !upward;
  }

  return { version: verIdx + 1, size, modules };
}

export function renderQrSvg(text: string, quietZoneModules = 4): { svg: string; version: number; size: number } {
  const { version, size, modules } = encodeQrMatrix(text);
  const total = size + quietZoneModules * 2;
  const rects: string[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        rects.push(`<rect x="${c + quietZoneModules}" y="${r + quietZoneModules}" width="1" height="1"/>`);
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="GS1 Digital Link QR Code"><rect width="${total}" height="${total}" fill="#ffffff"/><g fill="#000000">${rects.join('')}</g></svg>`;
  return { svg, version, size };
}
