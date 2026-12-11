import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { experiences, organizations } from '../../../data/experience';
import type { OrganizationData } from '../../../types';
import {
  CARD_WIDTH,
  DESIGN_H,
  GRACE_MS,
  LAYERS,
  TRANSITION_MS,
  cardSlot,
  computeClusterCenter,
  computeLeaderLines,
  computeLogoGeom,
  resolveCardLayout,
  slotTop,
} from './geometry';
import type { CardMeasure, LeaderLine, Offset, Size } from './geometry';
import { ExperienceCard } from './ExperienceCard';
import { OrgTooltip } from './OrgTooltip';

const EXPERIENCE_IDS = experiences.map((exp) => exp.id);
const ORG_BY_ID = new Map<string, OrganizationData>(organizations.map((org) => [org.id, org]));
const CARD_EASE = [0.22, 1, 0.36, 1] as const;
const LINE_STROKE = 'rgba(59, 82, 23, 0.55)';
const DOT_FILL = 'rgba(59, 82, 23, 0.7)';

const sameSizes = (a: Record<number, Size>, b: Record<number, Size>) => {
  const keys = Object.keys(b);
  if (Object.keys(a).length !== keys.length) return false;
  return keys.every((key) => {
    const x = a[Number(key)];
    const y = b[Number(key)];
    return x && Math.abs(x.w - y.w) <= 0.5 && Math.abs(x.h - y.h) <= 0.5;
  });
};

interface ExperienceHubProps {
  openId: number | null;
  onToggle: (id: number) => void;
  onClose: () => void;
  entered: boolean;
  settled: boolean;
  prefersReduced: boolean;
}

/**
 * Desktop (≥1200px) Experience: organisation logos clustered in the middle,
 * one card per role around them, joined by leader lines. Hovering a logo,
 * line or card highlights everything belonging to that organisation.
 */
export const ExperienceHub = ({ openId, onToggle, onClose, entered, settled, prefersReduced }: ExperienceHubProps) => {
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<number, Offset>>({});
  const [lines, setLines] = useState<LeaderLine[]>([]);
  const [cardSizes, setCardSizes] = useState<Record<number, Size>>({});
  const [layoutHeight, setLayoutHeight] = useState(DESIGN_H);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [measureVersion, setMeasureVersion] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const logoRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const openIdRef = useRef(openId);
  const graceRef = useRef<number | null>(null);

  const openOrgId = experiences.find((exp) => exp.id === openId)?.organizationId ?? null;
  const effectiveOrg = activeOrgId ?? openOrgId;

  // Cluster geometry: center follows the real container width; offsets/size
  // scale down proportionally on narrower desktops.
  const logoGeom = useMemo(() => computeLogoGeom(organizations, containerWidth), [containerWidth]);
  const clusterCenter = useMemo(() => computeClusterCenter(organizations, containerWidth), [containerWidth]);

  useEffect(() => {
    openIdRef.current = openId;
  }, [openId]);

  const clearGrace = useCallback(() => {
    if (graceRef.current !== null) {
      window.clearTimeout(graceRef.current);
      graceRef.current = null;
    }
  }, []);

  useEffect(() => () => clearGrace(), [clearGrace]);

  const bumpMeasure = useCallback(() => setMeasureVersion((v) => v + 1), []);

  // Web fonts change card heights once they arrive.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready
      ?.then(() => {
        if (!cancelled) bumpMeasure();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [bumpMeasure]);

  const activateOrg = useCallback(
    (orgId: string) => {
      clearGrace();
      setActiveOrgId(orgId);
    },
    [clearGrace]
  );

  const deactivateOrg = useCallback(() => {
    clearGrace();
    graceRef.current = window.setTimeout(() => {
      graceRef.current = null;
      setActiveOrgId(null);
    }, GRACE_MS);
  }, [clearGrace]);

  // Click outside: clear the highlight and close the open card. Desktop only:
  // on touch the pointerdown before click would close the card and the click
  // would re-open it at once.
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest?.('[data-org]')) {
        clearGrace();
        setActiveOrgId(null);
      }
      if (openIdRef.current !== null && !target?.closest?.('[data-open-card]')) onClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [clearGrace, onClose]);

  const measureLines = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const base = container.getBoundingClientRect();
    const cards: CardMeasure[] = experiences.flatMap((exp) => {
      const el = cardRefs.current[exp.id];
      if (!el) return [];
      const c = el.getBoundingClientRect();
      return [
        {
          expId: exp.id,
          orgId: exp.organizationId,
          cx: c.left - base.left + c.width / 2,
          cy: c.top - base.top + c.height / 2,
          w: c.width,
          h: c.height,
        },
      ];
    });
    setLines(computeLeaderLines(cards, logoGeom));
  }, [logoGeom]);

  // Track the container width and every card's size.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const next: Record<number, Size> = {};
      experiences.forEach((exp) => {
        const el = cardRefs.current[exp.id];
        if (el) next[exp.id] = { w: el.offsetWidth, h: el.offsetHeight };
      });
      setCardSizes((prev) => (sameSizes(prev, next) ? prev : next));
      const w = container.clientWidth;
      setContainerWidth((prev) => (Math.abs(prev - w) > 0.5 ? w : prev));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    Object.values(cardRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const { offsets: next, height } = resolveCardLayout(EXPERIENCE_IDS, cardSizes, containerWidth, logoGeom, openId);
    const handle = requestAnimationFrame(() => {
      setOffsets(next);
      setLayoutHeight((prev) => (Math.abs(prev - height) > 0.5 ? height : prev));
    });
    return () => cancelAnimationFrame(handle);
  }, [openId, cardSizes, containerWidth, logoGeom]);

  // Re-measure the lines every frame while cards glide to their new offsets.
  useEffect(() => {
    let raf = 0;
    let start = 0;
    const duration = prefersReduced ? 0 : 460;
    const tick = (time: number) => {
      if (!start) start = time;
      measureLines();
      raf = time - start < duration ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [openId, cardSizes, containerWidth, offsets, entered, measureLines, prefersReduced, measureVersion]);

  return (
    <div
      ref={containerRef}
      className="relative w-full transition-[height] duration-300 ease-[ease] motion-reduce:transition-none"
      style={{ height: layoutHeight }}
    >
      {entered ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
          style={{ zIndex: LAYERS.line }}
        >
          {lines.map((line) => {
            const related = effectiveOrg === line.orgId;
            const dim = effectiveOrg !== null && !related;
            const d = `M ${line.x1} ${line.y1} L ${line.x2} ${line.y2}`;
            return (
              <g key={line.expId}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke={related ? 'var(--accent-green)' : LINE_STROKE}
                  strokeWidth={related ? 2 : 1}
                  strokeLinecap="round"
                  animate={{ opacity: dim ? 0.25 : 1 }}
                  transition={{ duration: prefersReduced ? 0 : 0.2 }}
                />
                <circle cx={line.x2} cy={line.y2} r={related ? 4 : 3} fill={related ? 'var(--accent-green)' : DOT_FILL} />
                {/* Wide invisible hit area so the thin line is easy to hover. */}
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={20}
                  strokeLinecap="round"
                  data-org={line.orgId}
                  pointerEvents="stroke"
                  className="cursor-default"
                  onPointerEnter={() => activateOrg(line.orgId)}
                  onPointerLeave={deactivateOrg}
                />
              </g>
            );
          })}
        </svg>
      ) : null}

      {organizations.map((org) => {
        const g = logoGeom.get(org.id);
        if (!g) return null;
        const related = effectiveOrg === org.id;
        const dim = effectiveOrg !== null && !related;
        return (
          <Fragment key={org.id}>
            <div
              ref={(el) => {
                logoRefs.current[org.id] = el;
              }}
              data-org={org.id}
              className="org-logo-trigger absolute -translate-x-1/2 -translate-y-1/2"
              aria-label={org.name}
              tabIndex={0}
              onMouseEnter={() => activateOrg(org.id)}
              onMouseLeave={deactivateOrg}
              onFocus={() => activateOrg(org.id)}
              onBlur={deactivateOrg}
              style={{ left: g.cx, top: g.cy, width: g.size, height: g.size, zIndex: LAYERS.logo }}
            >
              <div
                className={`flex size-full items-center justify-center rounded-[20px] border border-subtle bg-page-light p-3 transition-opacity duration-[250ms] motion-reduce:transition-none ${
                  related ? 'shadow-[0_16px_34px_rgba(10,16,4,0.26)]' : 'shadow-[0_12px_28px_rgba(10,16,4,0.18)]'
                }`}
                style={{ transform: `rotate(${g.rotate}deg)`, opacity: !entered ? 0 : dim ? 0.5 : 1 }}
              >
                <img
                  src={org.logo}
                  alt=""
                  width={200}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  onLoad={bumpMeasure}
                  className={`size-full object-contain transition-transform duration-[250ms] motion-reduce:transition-none ${
                    related ? 'motion-safe:scale-110' : ''
                  }`}
                />
              </div>
            </div>
            {related && activeOrgId === org.id ? (
              <OrgTooltip
                label={org.name}
                orgId={org.id}
                center={clusterCenter}
                containerRef={containerRef}
                cardRefs={cardRefs}
                logoRefs={logoRefs}
                lines={lines}
                activeOrgId={activeOrgId}
                override={org.tooltipPlacement}
                version={measureVersion}
              />
            ) : null}
          </Fragment>
        );
      })}

      {experiences.map((exp, i) => {
        const slot = cardSlot(i);
        const isOpen = openId === exp.id;
        const off = offsets[exp.id] ?? { x: 0, y: 0 };
        return (
          <div
            key={exp.id}
            data-org={exp.organizationId}
            data-open-card={isOpen ? 'true' : undefined}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${slot.x}%`,
              top: slotTop(slot),
              width: CARD_WIDTH,
              zIndex: isOpen ? LAYERS.openCard : LAYERS.card,
            }}
          >
            <motion.div
              ref={(el) => {
                cardRefs.current[exp.id] = el;
              }}
              animate={{ x: off.x, y: off.y }}
              transition={prefersReduced ? { duration: 0 } : { duration: TRANSITION_MS / 1000, ease: CARD_EASE }}
            >
              <ExperienceCard
                exp={exp}
                org={ORG_BY_ID.get(exp.organizationId)}
                index={i}
                isOpen={isOpen}
                active={effectiveOrg === exp.organizationId}
                dimmed={effectiveOrg !== null && effectiveOrg !== exp.organizationId}
                entered={entered}
                settled={settled}
                prefersReduced={prefersReduced}
                showLogo={false}
                onToggle={() => onToggle(exp.id)}
                onActivate={() => activateOrg(exp.organizationId)}
                onDeactivate={deactivateOrg}
              />
            </motion.div>
          </div>
        );
      })}
    </div>
  );
};
