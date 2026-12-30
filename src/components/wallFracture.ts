export type ShatterPhase = "flight" | "tremble" | "flash" | "reveal";

export type ShatterRect = {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
  viewportWidth: number;
  viewportHeight: number;
};

export const SHATTER_PHASE_MS: Record<ShatterPhase, number> = {
  flight: 1100,
  tremble: 650,
  flash: 800,
  reveal: 820,
};

export type FracturePoint = {
  x: number;
  y: number;
};

export type FracturePiece = {
  id: number;
  points: FracturePoint[];
  cx: number;
  cy: number;
  thicknessPx: number;
  taper: number;
  backShiftX: number;
  backShiftY: number;
  dxNorm: number;
  dyNorm: number;
  lift: number;
  rx: number;
  ry: number;
  rz: number;
  delay: number;
  duration: number;
  shakePhase: number;
  shakeFreq: number;
  shakeAmp: number;
  shakeRot: number;
  wobblePhase: number;
};

export function hash01(a: number, b: number) {
  let n = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  n ^= n >>> 15;
  n = Math.imul(n, 0x2c1b3c6d);
  n ^= n >>> 12;
  n = Math.imul(n, 0x297a2d39);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967296;
}

function createRandom(seed: number) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function clipHalfPlane(points: FracturePoint[], nx: number, ny: number, c: number) {
  const out: FracturePoint[] = [];

  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = nx * a.x + ny * a.y - c;
    const db = nx * b.x + ny * b.y - c;

    if (da <= 0) out.push(a);

    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      });
    }
  }

  return out;
}

function polygonCentroid(points: FracturePoint[]) {
  let twiceArea = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const cross = a.x * b.y - b.x * a.y;
    twiceArea += cross;
    cx += (a.x + b.x) * cross;
    cy += (a.y + b.y) * cross;
  }

  if (Math.abs(twiceArea) < 1e-6) {
    return { x: points[0].x, y: points[0].y, area: 0 };
  }

  return {
    x: cx / (3 * twiceArea),
    y: cy / (3 * twiceArea),
    area: Math.abs(twiceArea) / 2,
  };
}

export function createFracturePieces(rect: ShatterRect): FracturePiece[] {
  const width = Math.max(rect.width, 1);
  const height = Math.max(rect.height, 1);
  const cols = 5;
  const rows = 3;
  const random = createRandom(0x51a77e);
  const seeds: FracturePoint[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const cellW = width / cols;
      const cellH = height / rows;
      seeds.push({
        x: (col + 0.5 + (random() - 0.5) * 0.62) * cellW,
        y: (row + 0.5 + (random() - 0.5) * 0.62) * cellH,
      });
    }
  }

  const pieces: FracturePiece[] = [];

  seeds.forEach((seed, index) => {
    let polygon: FracturePoint[] = [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: height },
      { x: 0, y: height },
    ];

    for (let other = 0; other < seeds.length; other += 1) {
      if (other === index) continue;
      const rival = seeds[other];
      const nx = rival.x - seed.x;
      const ny = rival.y - seed.y;
      const c = (rival.x * rival.x + rival.y * rival.y - seed.x * seed.x - seed.y * seed.y) / 2;
      polygon = clipHalfPlane(polygon, nx, ny, c);
      if (polygon.length < 3) break;
    }

    if (polygon.length < 3) return;

    const centroid = polygonCentroid(polygon);
    if (centroid.area < 64 || width < 2 || height < 2) return;

    const local = createRandom(0x51a77e + (index + 1) * 7919);
    const dxNorm = ((centroid.x / width - 0.5) * 2) * (0.86 + local() * 0.3);
    const dyNorm = ((centroid.y / height - 0.5) * 2) * (0.86 + local() * 0.3);

    pieces.push({
      id: index,
      points: polygon,
      cx: centroid.x,
      cy: centroid.y,
      thicknessPx: 20 + local() * 36,
      taper: 0.82 + local() * 0.14,
      backShiftX: (local() - 0.5) * 12,
      backShiftY: (local() - 0.5) * 12,
      dxNorm,
      dyNorm,
      lift: 1.7 + local() * 1.7,
      rx: -(dyNorm * 0.42 + (local() - 0.5) * 0.34),
      ry: dxNorm * 0.46 + (local() - 0.5) * 0.38,
      rz: (local() - 0.5) * 0.72,
      delay: local() * 0.12,
      duration: 0.64 + local() * 0.24,
      shakePhase: local() * Math.PI * 2,
      shakeFreq: 26 + local() * 16,
      shakeAmp: 0.01 + local() * 0.016,
      shakeRot: 0.006 + local() * 0.014,
      wobblePhase: local() * Math.PI * 2,
    });
  });

  return pieces;
}
