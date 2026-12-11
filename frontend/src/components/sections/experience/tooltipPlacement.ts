import type { TooltipPlacement } from '../../../types';
import type { LeaderLine } from './geometry';

/**
 * Picks the side of an organisation logo for its name tooltip: the side with
 * the most empty space, crossing the fewest leader lines, inside the viewport.
 */

const TOOLTIP_OFFSET = 12;
const TOOLTIP_MARGIN = 8;
const MIN_TOOLTIP_WIDTH = 140;
const AVG_CHAR_WIDTH = 6.6;
export const MAX_TOOLTIP_WIDTH = 240;
const TOOLTIP_PADDING = 24;
const PENALTY_OVERLAP = 1000;
const PENALTY_VIEWPORT = 400;
const CENTER_BONUS = 30;

const PLACEMENT_ORDER: TooltipPlacement[] = ['right', 'left', 'bottom', 'top'];

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface TooltipBox extends Rect {
  placement: TooltipPlacement;
}

export interface PlacementScoringContext {
  cards: Rect[];
  logos: Rect[];
  lines: LeaderLine[];
  activeOrgId: string | null;
  viewportW: number;
  viewportH: number;
  dx: number;
  dy: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const toRect = (r: DOMRect): Rect => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });

export const estimateTooltipSize = (label: string) => {
  const chars = Math.max(1, label.length);
  const width = clamp(MIN_TOOLTIP_WIDTH, chars * AVG_CHAR_WIDTH + TOOLTIP_PADDING, MAX_TOOLTIP_WIDTH);
  const lines = Math.max(1, Math.ceil((chars * AVG_CHAR_WIDTH) / width));
  return { w: Math.round(width), h: Math.round(18 * lines + 20) };
};

// Anchor a tooltip box of `tipW` x `tipH` to the trigger rect on `placement`.
export const computeTooltipBox = (rect: Rect, tipW: number, tipH: number, placement: TooltipPlacement): TooltipBox => {
  const midX = rect.left + (rect.right - rect.left) / 2 - tipW / 2;
  const midY = rect.top + (rect.bottom - rect.top) / 2 - tipH / 2;
  let left: number;
  let top: number;
  if (placement === 'top') {
    left = midX;
    top = rect.top - tipH - TOOLTIP_OFFSET;
  } else if (placement === 'bottom') {
    left = midX;
    top = rect.bottom + TOOLTIP_OFFSET;
  } else if (placement === 'left') {
    left = rect.left - tipW - TOOLTIP_OFFSET;
    top = midY;
  } else {
    left = rect.right + TOOLTIP_OFFSET;
    top = midY;
  }
  return { left, top, right: left + tipW, bottom: top + tipH, placement };
};

const rectsOverlap = (a: Rect, b: Rect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

const overlapArea = (a: Rect, b: Rect) => {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
};

const segmentsIntersect = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  x4: number,
  y4: number
): boolean => {
  const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
  if (d === 0) return false;
  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
  const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
};

const segmentIntersectsRect = (x1: number, y1: number, x2: number, y2: number, rect: Rect): boolean => {
  if (x1 >= rect.left && x1 <= rect.right && y1 >= rect.top && y1 <= rect.bottom) return true;
  if (x2 >= rect.left && x2 <= rect.right && y2 >= rect.top && y2 <= rect.bottom) return true;
  const edges: Array<[number, number, number, number]> = [
    [rect.left, rect.top, rect.right, rect.top],
    [rect.right, rect.top, rect.right, rect.bottom],
    [rect.right, rect.bottom, rect.left, rect.bottom],
    [rect.left, rect.bottom, rect.left, rect.top],
  ];
  return edges.some(([ax, ay, bx, by]) => segmentsIntersect(x1, y1, x2, y2, ax, ay, bx, by));
};

// Direction pointing away from the cluster center. Used only as a tie-breaker.
const computeAutoPlacement = (dx: number, dy: number): TooltipPlacement => {
  if (Math.abs(dy) >= Math.abs(dx)) return dy < 0 ? 'top' : 'bottom';
  return dx < 0 ? 'left' : 'right';
};

// Score a candidate side: prefer empty space (no card/logo overlap), avoid
// cutting other organisations' leader lines, stay inside the viewport. The
// "away from cluster" direction only acts as a small tie-breaker bonus.
const scorePlacement = (placement: TooltipPlacement, box: TooltipBox, ctx: PlacementScoringContext): number => {
  let score = 0;

  for (const rect of [...ctx.cards, ...ctx.logos]) {
    if (rectsOverlap(box, rect)) score -= PENALTY_OVERLAP + overlapArea(box, rect);
  }
  for (const line of ctx.lines) {
    if (!segmentIntersectsRect(line.x1, line.y1, line.x2, line.y2, box)) continue;
    score -= line.orgId === ctx.activeOrgId ? 30 : 120;
  }

  if (box.left < TOOLTIP_MARGIN || box.right > ctx.viewportW - TOOLTIP_MARGIN) score -= PENALTY_VIEWPORT;
  if (box.top < TOOLTIP_MARGIN || box.bottom > ctx.viewportH - TOOLTIP_MARGIN) score -= PENALTY_VIEWPORT;

  if (placement === computeAutoPlacement(ctx.dx, ctx.dy)) score += CENTER_BONUS;

  return score;
};

export const choosePlacement = (
  trigger: Rect,
  tipW: number,
  tipH: number,
  ctx: PlacementScoringContext
): TooltipPlacement => {
  let best = PLACEMENT_ORDER[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const placement of PLACEMENT_ORDER) {
    const score = scorePlacement(placement, computeTooltipBox(trigger, tipW, tipH, placement), ctx);
    if (score > bestScore) {
      bestScore = score;
      best = placement;
    }
  }
  return best;
};
