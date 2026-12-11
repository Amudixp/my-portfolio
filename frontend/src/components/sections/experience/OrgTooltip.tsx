import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { TooltipPlacement } from '../../../types';
import type { LeaderLine } from './geometry';
import {
  MAX_TOOLTIP_WIDTH,
  choosePlacement,
  computeTooltipBox,
  estimateTooltipSize,
  toRect,
} from './tooltipPlacement';
import type { Rect, TooltipBox } from './tooltipPlacement';

interface OrgTooltipProps {
  label: string;
  orgId: string;
  center: { cx: number; cy: number };
  containerRef: RefObject<HTMLDivElement | null>;
  cardRefs: RefObject<Record<number, HTMLDivElement | null>>;
  logoRefs: RefObject<Record<string, HTMLDivElement | null>>;
  lines: LeaderLine[];
  activeOrgId: string | null;
  override?: TooltipPlacement;
  version: number;
}

const rectsOf = (els: Record<string | number, HTMLElement | null>): Rect[] =>
  Object.values(els).flatMap((el) => (el ? [toRect(el.getBoundingClientRect())] : []));

/** The organisation name beside its logo, portalled so no card can clip it. */
export const OrgTooltip = ({
  label,
  orgId,
  center,
  containerRef,
  cardRefs,
  logoRefs,
  lines,
  activeOrgId,
  override,
  version,
}: OrgTooltipProps) => {
  const tipRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<TooltipBox | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const trigger = logoRefs.current?.[orgId];
      const tip = tipRef.current;
      if (!trigger || !tip) return;

      const rect = trigger.getBoundingClientRect();
      tip.style.maxWidth = `${MAX_TOOLTIP_WIDTH}px`;
      const t = tip.getBoundingClientRect();
      const tipW = t.width || estimateTooltipSize(label).w;
      const tipH = t.height || estimateTooltipSize(label).h;

      const base = containerRef.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
      const placement =
        override ??
        choosePlacement(toRect(rect), tipW, tipH, {
          cards: rectsOf(cardRefs.current),
          logos: rectsOf(logoRefs.current),
          lines: lines.map((line) => ({
            ...line,
            x1: base.left + line.x1,
            y1: base.top + line.y1,
            x2: base.left + line.x2,
            y2: base.top + line.y2,
          })),
          activeOrgId,
          viewportW: window.innerWidth,
          viewportH: window.innerHeight,
          dx: center.cx - rect.left - rect.width / 2,
          dy: center.cy - (rect.top + rect.height / 2),
        });

      setBox(computeTooltipBox(toRect(rect), tipW, tipH, placement));
    };

    measure();
    let raf = 0;
    const onChange = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, { capture: true, passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onChange);
      window.removeEventListener('scroll', onChange, { capture: true });
    };
  }, [orgId, label, center, containerRef, cardRefs, logoRefs, lines, activeOrgId, override, version]);

  return createPortal(
    <div
      ref={tipRef}
      className="org-tooltip"
      role="tooltip"
      style={{ top: box?.top ?? 0, left: box?.left ?? 0, opacity: box ? 1 : 0 }}
    >
      {label}
    </div>,
    document.body
  );
};
