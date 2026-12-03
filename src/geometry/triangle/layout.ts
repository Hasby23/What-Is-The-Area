import type { AngleKey, FieldKey, SideKey, TriangleAngles, TriangleSides } from './types';

export const SVG_WIDTH = 640;
export const SVG_HEIGHT = 460;

export interface Point2D {
  x: number;
  y: number;
}

export interface PillPosition {
  field: FieldKey;
  anchor: Point2D;
  center: Point2D;
  needsLeader: boolean;
}

export interface AltitudeGeometry {
  top: Point2D;
  foot: Point2D;
  extensionFrom?: Point2D;
  footRightSquare?: string;
}

export interface TriangleLayout {
  vertices: Record<AngleKey, Point2D>;
  pills: Record<FieldKey, PillPosition>;
  angleArcs: Record<AngleKey, string>;
  rightAngleSquare?: string;
  altitude: AltitudeGeometry;
}

const DEFAULT_SIDES: TriangleSides = { a: 5, b: 5.5, c: 6 };
const DEFAULT_ANGLES: TriangleAngles = { A: 53.13, B: 61.93, C: 64.94 };

function vecSub(p: Point2D, q: Point2D): Point2D {
  return { x: p.x - q.x, y: p.y - q.y };
}

function vecAdd(p: Point2D, q: Point2D): Point2D {
  return { x: p.x + q.x, y: p.y + q.y };
}

function vecScale(p: Point2D, s: number): Point2D {
  return { x: p.x * s, y: p.y * s };
}

function vecLen(p: Point2D): number {
  return Math.hypot(p.x, p.y);
}

function vecNorm(p: Point2D): Point2D {
  const len = vecLen(p);
  if (len < 1e-9) return { x: 0, y: -1 };
  return { x: p.x / len, y: p.y / len };
}

function dot(p: Point2D, q: Point2D): number {
  return p.x * q.x + p.y * q.y;
}

function outwardNormal(p1: Point2D, p2: Point2D, centroid: Point2D): Point2D {
  const mid = vecScale(vecAdd(p1, p2), 0.5);
  const edge = vecSub(p2, p1);
  const n1 = vecNorm({ x: -edge.y, y: edge.x });
  const toMid = vecSub(mid, centroid);
  return dot(n1, toMid) >= 0 ? n1 : vecScale(n1, -1);
}

function buildAngleArc(vertex: Point2D, adj1: Point2D, adj2: Point2D, radius: number): string {
  const d1 = vecNorm(vecSub(adj1, vertex));
  const d2 = vecNorm(vecSub(adj2, vertex));
  const len1 = vecLen(vecSub(adj1, vertex));
  const len2 = vecLen(vecSub(adj2, vertex));
  const r = Math.min(radius, len1 * 0.35, len2 * 0.35);
  if (r < 4) return '';

  const p1 = vecAdd(vertex, vecScale(d1, r));
  const p2 = vecAdd(vertex, vecScale(d2, r));
  const cross = d1.x * d2.y - d1.y * d2.x;
  const sweepFlag = cross >= 0 ? 1 : 0;

  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${sweepFlag} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

function buildRightAngleSquare(vertex: Point2D, adj1: Point2D, adj2: Point2D, size: number): string {
  const d1 = vecNorm(vecSub(adj1, vertex));
  const d2 = vecNorm(vecSub(adj2, vertex));
  const len1 = vecLen(vecSub(adj1, vertex));
  const len2 = vecLen(vecSub(adj2, vertex));
  const s = Math.min(size, len1 * 0.3, len2 * 0.3);
  if (s < 4) return '';

  const p1 = vecAdd(vertex, vecScale(d1, s));
  const p2 = vecAdd(p1, vecScale(d2, s));
  const p3 = vecAdd(vertex, vecScale(d2, s));

  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} L ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`;
}

function resolvePillCollisions(
  items: Array<{ field: FieldKey; anchor: Point2D; center: Point2D }>,
): Record<FieldKey, PillPosition> {
  const boxW = 92;
  const boxH = 38;
  const minX = 56;
  const maxX = SVG_WIDTH - 56;
  const minY = 30;
  const maxY = SVG_HEIGHT - 30;

  const positions = items.map((item) => ({
    ...item,
    center: { ...item.center },
  }));

  for (let iter = 0; iter < 30; iter++) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const a = positions[i].center;
        const b = positions[j].center;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const overlapX = boxW - Math.abs(dx);
        const overlapY = boxH - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          if (overlapX < overlapY) {
            const sign = dx >= 0 ? 1 : -1;
            const shift = overlapX * 0.52;
            a.x -= sign * shift;
            b.x += sign * shift;
          } else {
            const sign = dy >= 0 ? 1 : -1;
            const shift = overlapY * 0.52;
            a.y -= sign * shift;
            b.y += sign * shift;
          }
        }
      }
    }

    for (const pos of positions) {
      pos.center.x = Math.max(minX, Math.min(maxX, pos.center.x));
      pos.center.y = Math.max(minY, Math.min(maxY, pos.center.y));
    }
  }

  const record = {} as Record<FieldKey, PillPosition>;
  for (const pos of positions) {
    const dist = vecLen(vecSub(pos.center, pos.anchor));
    record[pos.field] = {
      field: pos.field,
      anchor: pos.anchor,
      center: pos.center,
      needsLeader: dist > 52,
    };
  }
  return record;
}

export function computeTriangleLayout(
  sides?: TriangleSides,
  angles?: TriangleAngles,
  rightAngleVertex?: AngleKey,
): TriangleLayout {
  const s = sides ?? DEFAULT_SIDES;
  const ang = angles ?? DEFAULT_ANGLES;
  const radA = (ang.A * Math.PI) / 180;

  const rawA: Point2D = { x: 0, y: 0 };
  const rawB: Point2D = { x: s.c, y: 0 };
  const rawC: Point2D = { x: s.b * Math.cos(radA), y: s.b * Math.sin(radA) };

  const minRawX = Math.min(rawA.x, rawB.x, rawC.x);
  const maxRawX = Math.max(rawA.x, rawB.x, rawC.x);
  const minRawY = Math.min(rawA.y, rawB.y, rawC.y);
  const maxRawY = Math.max(rawA.y, rawB.y, rawC.y);

  const rawW = Math.max(1e-6, maxRawX - minRawX);
  const rawH = Math.max(1e-6, maxRawY - minRawY);

  const availW = SVG_WIDTH - 220;
  const availH = SVG_HEIGHT - 190;
  const scale = Math.min(availW / rawW, availH / rawH);

  const scaledW = rawW * scale;
  const scaledH = rawH * scale;
  const offsetX = (SVG_WIDTH - scaledW) / 2 - minRawX * scale;
  const offsetY = (SVG_HEIGHT + scaledH) / 2 + minRawY * scale;

  const toSvg = (p: Point2D): Point2D => ({
    x: offsetX + p.x * scale,
    y: offsetY - p.y * scale,
  });

  const A = toSvg(rawA);
  const B = toSvg(rawB);
  const C = toSvg(rawC);
  const centroid: Point2D = {
    x: (A.x + B.x + C.x) / 3,
    y: (A.y + B.y + C.y) / 3,
  };

  // Altitude from vertex C to base line AB
  const foot: Point2D = { x: C.x, y: A.y };
  let extensionFrom: Point2D | undefined;
  if (foot.x < A.x - 1) {
    extensionFrom = A;
  } else if (foot.x > B.x + 1) {
    extensionFrom = B;
  }
  const footRefX = foot.x <= (A.x + B.x) / 2 ? B : A;
  const footRightSquare =
    Math.abs(C.y - foot.y) > 12
      ? buildRightAngleSquare(foot, C, footRefX, 10)
      : undefined;

  const altitude: AltitudeGeometry = {
    top: C,
    foot,
    extensionFrom,
    footRightSquare,
  };

  const sideEdges: Record<SideKey, [Point2D, Point2D]> = {
    a: [B, C],
    b: [A, C],
    c: [A, B],
  };

  const sidePillItems = (['a', 'b', 'c'] as SideKey[]).map((key) => {
    const [p1, p2] = sideEdges[key];
    const mid = vecScale(vecAdd(p1, p2), 0.5);
    const normal = outwardNormal(p1, p2, centroid);
    return {
      field: key as FieldKey,
      anchor: mid,
      center: vecAdd(mid, vecScale(normal, 32)),
    };
  });

  const vertexAdj: Record<AngleKey, [Point2D, Point2D]> = {
    A: [B, C],
    B: [A, C],
    C: [A, B],
  };
  const vertexPts: Record<AngleKey, Point2D> = { A, B, C };

  const anglePillItems = (['A', 'B', 'C'] as AngleKey[]).map((key) => {
    const v = vertexPts[key];
    const [adj1, adj2] = vertexAdj[key];
    const u1 = vecNorm(vecSub(adj1, v));
    const u2 = vecNorm(vecSub(adj2, v));
    const sum = vecAdd(u1, u2);
    const extDir =
      vecLen(sum) > 0.15 ? vecNorm(vecScale(sum, -1)) : vecNorm(vecSub(v, centroid));
    return {
      field: key as FieldKey,
      anchor: v,
      center: vecAdd(v, vecScale(extDir, 38)),
    };
  });

  const altMid: Point2D = { x: C.x, y: (C.y + foot.y) / 2 };
  const heightPillItem = {
    field: 'h' as FieldKey,
    anchor: altMid,
    center: { x: altMid.x + 4, y: altMid.y },
  };

  const pills = resolvePillCollisions([...sidePillItems, ...anglePillItems, heightPillItem]);

  const angleArcs: Record<AngleKey, string> = {
    A: rightAngleVertex === 'A' ? '' : buildAngleArc(A, B, C, 28),
    B: rightAngleVertex === 'B' ? '' : buildAngleArc(B, A, C, 28),
    C: rightAngleVertex === 'C' ? '' : buildAngleArc(C, A, B, 28),
  };

  let rightAngleSquare: string | undefined;
  if (rightAngleVertex) {
    const [adj1, adj2] = vertexAdj[rightAngleVertex];
    rightAngleSquare = buildRightAngleSquare(vertexPts[rightAngleVertex], adj1, adj2, 16);
  }

  return {
    vertices: { A, B, C },
    pills,
    angleArcs,
    rightAngleSquare,
    altitude,
  };
}
