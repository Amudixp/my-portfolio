import type { OrganizationData } from '../../../types';

/**
 * Layout engine for the desktop Experience hub: the organisation logo cluster
 * in the middle, a card per role in two columns, and the leader lines between
 * them. Everything here is pure geometry in container pixels.
 */

export interface LeaderLine {
  expId: number;
  orgId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface CardLayout {
  x: number;
  y: number;
}

interface Box {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface LayoutCard extends Box {
  id: number;
  baseCx: number;
  baseCy: number;
  movable: boolean;
}

export interface LogoGeom {
  cx: number;
  cy: number;
  size: number;
  rotate: number;
}

export interface CardMeasure {
  expId: number;
  orgId: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export type Offset = { x: number; y: number };
export type Size = { w: number; h: number };

export const LAYERS = {
  line: 2,
  logo: 3,
  label: 4,
  card: 5,
  openCard: 20,
} as const;

export const DESIGN_H = 900;
const DESIGN_W = 1200;
const CLUSTER_X = 0.5;
// Keeps the logo cluster vertically centered on the five card rows.
const CLUSTER_Y = 0.72;
const MIN_LOGO_SCALE = 0.82;
export const CARD_WIDTH = 300;
const GAP = 24;
const SIDE_MARGIN = 24;
const TOP_MARGIN = 8;
const HUB_SAFE_PAD = 12;
// Trim the leading whitespace above the top card row so the header sits close
// to the content. Applied to both card and cluster/cluster-relative geometry,
// so the layout proportions are preserved and only the top gap is removed.
export const HUB_Y_OFFSET = -130;
export const GRACE_MS = 170;
export const TRANSITION_MS = 300;
// Minimum horizontal gap between the cluster edge and the nearest card column.
// Config-driven so the tooltip always has room without covering a card.
// 250px column half-extent minus the widest logo reach (~93px) yields the
// target ~140-160px of free space between logo edge and card edge at >=1280px.
const CLUSTER_CARD_CLEARANCE = 250;
const CARD_COLUMN_HALF = CARD_WIDTH / 2 + CLUSTER_CARD_CLEARANCE;

// Card columns are derived from the cluster center + design half-width so there
// is always CLUSTER_CARD_CLEARANCE of free space between logo edge and card edge.
const LEFT_COL_X = ((DESIGN_W * CLUSTER_X - CARD_COLUMN_HALF) / DESIGN_W) * 100;
const RIGHT_COL_X = ((DESIGN_W * CLUSTER_X + CARD_COLUMN_HALF) / DESIGN_W) * 100;

// One slot per entry in `experiences`, by index, in five rows (y 24/50/76/102/128).
// Each card sits on the side of the cluster nearest its organization's logo.
const CARD_ROW_STEP = 26;
const CARD_LAYOUT: CardLayout[] = [
  { x: RIGHT_COL_X, y: 24 }, // Agung Sedayu (logo top-right)
  { x: LEFT_COL_X, y: 128 }, // Akhdani (logo bottom-left)
  { x: LEFT_COL_X, y: 24 }, // ITB (logo top-left)
  { x: LEFT_COL_X, y: 50 }, // ITB
  { x: LEFT_COL_X, y: 76 }, // ITB
  { x: RIGHT_COL_X, y: 76 }, // TEC (logo right)
  { x: RIGHT_COL_X, y: 50 }, // TEC
  { x: LEFT_COL_X, y: 102 }, // GenBI (logo far left)
  { x: RIGHT_COL_X, y: 102 }, // HMIF (logo bottom-right)
];

// Falls back to alternating columns below the last row, so adding an entry
// to `experiences` without a slot here never breaks the desktop layout.
export const cardSlot = (i: number): CardLayout =>
  CARD_LAYOUT[i] ?? {
    x: i % 2 === 0 ? RIGHT_COL_X : LEFT_COL_X,
    y: 24 + CARD_ROW_STEP * (Math.floor(CARD_LAYOUT.length / 2) + 1 + Math.floor((i - CARD_LAYOUT.length) / 2)),
  };

/** Vertical position of a slot's center, in container pixels. */
export const slotTop = (slot: CardLayout) => (slot.y / 100) * DESIGN_H + HUB_Y_OFFSET;

const MIN_DOT_ANGLE = (22 * Math.PI) / 180;
const BOTTOM_FROM = (60 * Math.PI) / 180;
const BOTTOM_TO = (120 * Math.PI) / 180;

const rectEdgePoint = (cx: number, cy: number, w: number, h: number, tx: number, ty: number) => {
  const dx = tx - cx;
  const dy = ty - cy;
  const sx = dx !== 0 ? w / 2 / Math.abs(dx) : Number.POSITIVE_INFINITY;
  const sy = dy !== 0 ? h / 2 / Math.abs(dy) : Number.POSITIVE_INFINITY;
  const s = Math.min(sx, sy);
  return { x: cx + dx * s, y: cy + dy * s };
};

// Edge point of a rotated square (side `size`) toward a target point.
const rotatedEdgePoint = (cx: number, cy: number, size: number, rotDeg: number, tx: number, ty: number) => {
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = tx - cx;
  const dy = ty - cy;
  // Transform the direction into the square's local (unrotated) frame.
  const ldx = dx * cos + dy * sin;
  const ldy = -dx * sin + dy * cos;
  const hw = size / 2;
  const sx = ldx !== 0 ? hw / Math.abs(ldx) : Number.POSITIVE_INFINITY;
  const sy = ldy !== 0 ? hw / Math.abs(ldy) : Number.POSITIVE_INFINITY;
  const s = Math.min(sx, sy);
  const lx = ldx * s;
  const ly = ldy * s;
  return { x: cx + lx * cos - ly * sin, y: cy + lx * sin + ly * cos };
};

/** Logos shrink proportionally on narrower desktops, down to MIN_LOGO_SCALE. */
const logoScaleFor = (containerWidth: number) => Math.max(MIN_LOGO_SCALE, Math.min(1, containerWidth / DESIGN_W));

export const computeLogoGeom = (orgs: OrganizationData[], containerWidth: number) => {
  const scale = logoScaleFor(containerWidth);
  const map = new Map<string, LogoGeom>();
  orgs.forEach((org) => {
    map.set(org.id, {
      cx: containerWidth * CLUSTER_X + org.x * scale,
      cy: DESIGN_H * CLUSTER_Y + org.y * scale + HUB_Y_OFFSET,
      size: org.size * scale,
      rotate: org.rotate,
    });
  });
  return map;
};

export const computeClusterCenter = (orgs: OrganizationData[], containerWidth: number) => {
  const scale = logoScaleFor(containerWidth);
  let sx = 0;
  let sy = 0;
  orgs.forEach((org) => {
    sx += org.x;
    sy += org.y;
  });
  const count = orgs.length || 1;
  return {
    cx: containerWidth * CLUSTER_X + (sx / count) * scale,
    cy: DESIGN_H * CLUSTER_Y + (sy / count) * scale + HUB_Y_OFFSET,
  };
};

/**
 * One leader line per card, from the card edge to the edge of its rotated
 * logo. Lines sharing a logo are fanned out so their dots never sit closer
 * than MIN_DOT_ANGLE, and none leave a logo straight downward.
 */
export const computeLeaderLines = (cards: CardMeasure[], logoGeom: Map<string, LogoGeom>): LeaderLine[] => {
  const raws = cards.flatMap((card) => {
    const geom = logoGeom.get(card.orgId);
    if (!geom) return [];
    let angle = Math.atan2(card.cy - geom.cy, card.cx - geom.cx);
    if (angle > BOTTOM_FROM && angle < BOTTOM_TO) {
      angle = angle - BOTTOM_FROM < BOTTOM_TO - angle ? BOTTOM_FROM : BOTTOM_TO;
    }
    return [{ ...card, geom, angle }];
  });

  const byOrg = new Map<string, typeof raws>();
  raws.forEach((raw) => {
    const group = byOrg.get(raw.orgId);
    if (group) group.push(raw);
    else byOrg.set(raw.orgId, [raw]);
  });

  byOrg.forEach((group) => {
    group.sort((a, b) => a.angle - b.angle);
    for (let i = 1; i < group.length; i += 1) {
      if (group[i].angle - group[i - 1].angle < MIN_DOT_ANGLE) {
        group[i].angle = group[i - 1].angle + MIN_DOT_ANGLE;
      }
    }
    for (let i = group.length - 2; i >= 0; i -= 1) {
      if (group[i + 1].angle - group[i].angle < MIN_DOT_ANGLE) {
        group[i].angle = group[i + 1].angle - MIN_DOT_ANGLE;
      }
    }
  });

  return raws
    .map((raw) => {
      // Anchor on the rotated logo edge along the final (spread) direction.
      const { cx, cy, size, rotate } = raw.geom;
      const end = rotatedEdgePoint(cx, cy, size, rotate, cx + Math.cos(raw.angle) * 1000, cy + Math.sin(raw.angle) * 1000);
      const start = rectEdgePoint(raw.cx, raw.cy, raw.w, raw.h, end.x, end.y);
      return { expId: raw.expId, orgId: raw.orgId, x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    })
    .filter(
      (line) =>
        Number.isFinite(line.x1) && Number.isFinite(line.y1) && Number.isFinite(line.x2) && Number.isFinite(line.y2)
    );
};

const separate = (a: LayoutCard, b: LayoutCard, gap: number) => {
  const overlapX = (a.w + b.w) / 2 + gap - Math.abs(a.cx - b.cx);
  const overlapY = (a.h + b.h) / 2 + gap - Math.abs(a.cy - b.cy);
  if (overlapX <= 0 || overlapY <= 0) return false;

  if (overlapX <= overlapY) {
    const dir = b.cx >= a.cx ? 1 : -1;
    if (a.movable && b.movable) {
      a.cx -= (dir * overlapX) / 2;
      b.cx += (dir * overlapX) / 2;
    } else if (b.movable) {
      b.cx += dir * overlapX;
    } else if (a.movable) {
      a.cx -= dir * overlapX;
    }
  } else {
    const dir = b.cy >= a.cy ? 1 : -1;
    if (a.movable && b.movable) {
      a.cy -= (dir * overlapY) / 2;
      b.cy += (dir * overlapY) / 2;
    } else if (b.movable) {
      b.cy += dir * overlapY;
    } else if (a.movable) {
      a.cy -= dir * overlapY;
    }
  }
  return true;
};

const pushFromObstacle = (c: LayoutCard, o: Box, gap: number) => {
  if (!c.movable) return false;
  const overlapX = (c.w + o.w) / 2 + gap - Math.abs(c.cx - o.cx);
  const overlapY = (c.h + o.h) / 2 + gap - Math.abs(c.cy - o.cy);
  if (overlapX <= 0 || overlapY <= 0) return false;

  if (overlapX <= overlapY) {
    c.cx += (c.cx >= o.cx ? 1 : -1) * overlapX;
  } else {
    c.cy += (c.cy >= o.cy ? 1 : -1) * overlapY;
  }
  return true;
};

/**
 * Pushes cards apart (and off the logos) until nothing overlaps. The open card
 * stays put and the others make room. Returns each card's offset from its slot
 * and the height the hub needs to hold everything.
 */
export const resolveCardLayout = (
  ids: number[],
  sizes: Record<number, Size>,
  containerWidth: number,
  logoGeom: Map<string, LogoGeom>,
  openId: number | null
): { offsets: Record<number, Offset>; height: number } => {
  const obstacles: Box[] = [...logoGeom.values()].map((g) => ({ cx: g.cx, cy: g.cy, w: g.size, h: g.size }));

  const cards: LayoutCard[] = ids.map((id, i) => {
    const slot = cardSlot(i);
    const size = sizes[id] ?? { w: CARD_WIDTH, h: 156 };
    const baseCx = (slot.x / 100) * containerWidth;
    const baseCy = slotTop(slot);
    return { id, baseCx, baseCy, cx: baseCx, cy: baseCy, w: size.w, h: size.h, movable: id !== openId };
  });

  for (let iter = 0; iter < 10; iter += 1) {
    let moved = false;
    for (let i = 0; i < cards.length; i += 1) {
      for (let j = i + 1; j < cards.length; j += 1) {
        if (separate(cards[i], cards[j], GAP)) moved = true;
      }
    }
    for (const card of cards) {
      for (const obstacle of obstacles) {
        if (pushFromObstacle(card, obstacle, GAP)) moved = true;
      }
    }
    if (!moved) break;
  }

  // Hug the actual content: the lowest element (card or logo) plus a small
  // safe pad. No fixed floor, so no permanent dead space is reserved for
  // push-away / expanded cards (those grow `card.cy`/`card.h` when open).
  let height = HUB_SAFE_PAD;
  for (const box of [...cards, ...obstacles]) {
    height = Math.max(height, box.cy + box.h / 2 + HUB_SAFE_PAD);
  }

  const offsets: Record<number, Offset> = {};
  cards.forEach((card) => {
    const minCx = card.w / 2 + SIDE_MARGIN;
    const maxCx = Math.max(minCx, containerWidth - card.w / 2 - SIDE_MARGIN);
    const minCy = card.h / 2 + TOP_MARGIN;
    const maxCy = Math.max(minCy, height - card.h / 2 - HUB_SAFE_PAD);
    const cx = Math.min(Math.max(card.cx, minCx), maxCx);
    const cy = Math.min(Math.max(card.cy, minCy), maxCy);
    offsets[card.id] = { x: cx - card.baseCx, y: cy - card.baseCy };
  });

  return { offsets, height };
};
