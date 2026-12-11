import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { ProjectData } from '../../../types';

/**
 * Measures whether a clamped element overflows its visible box. Re-runs on
 * resize (ResizeObserver) and once web fonts finish loading, since both can
 * change the number of wrapped lines.
 */
function useOverflow(ref: RefObject<HTMLElement | null>, deps: unknown[]) {
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setOverflowing(el.scrollHeight - el.clientHeight > 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if ('fonts' in document) document.fonts.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return overflowing;
}

const PILL = 'max-w-full rounded-[20px] border border-subtle bg-pill px-3.5 py-1.5 text-xs font-medium [overflow-wrap:anywhere]';

interface ProjectTextProps {
  project: ProjectData;
  /** Below the desktop breakpoint the title, description and metrics are
   *  clamped to fixed heights so the slides stay close in height; the tags
   *  and the Show more button only take the room they need. */
  compact: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
}

export const ProjectText = ({ project, compact, expanded, onToggleExpand }: ProjectTextProps) => {
  const descRef = useRef<HTMLParagraphElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);
  const descOverflows = useOverflow(descRef, [project.id, compact, expanded]);
  const tagsOverflow = useOverflow(tagsRef, [project.id, compact]);
  const descText = project.fullDescription || project.description;
  const descId = `project-desc-${project.id}`;

  return (
    <div className="flex w-full min-w-0 flex-col gap-3.5 lg:pl-5">
      <div className="min-w-0">
        <span
          className={`mb-1.5 block font-text text-[11px] font-medium tracking-[0.4px] text-accent ${
            compact ? 'truncate' : '[overflow-wrap:anywhere]'
          }`}
        >
          {project.subtitle}
        </span>
        <h3
          className={`font-display text-[clamp(22px,6vw,32px)] leading-[1.15] font-medium tracking-[-0.02em] text-accent [overflow-wrap:anywhere] lg:text-[42px] ${
            compact ? 'line-clamp-2 min-h-[2.3em]' : ''
          }`}
        >
          {project.title}
        </h3>
      </div>

      <div className="min-w-0">
        <p
          id={descId}
          ref={descRef}
          className={`min-w-0 text-sm leading-[1.7] tracking-[0.2px] text-muted [overflow-wrap:anywhere] lg:text-base ${
            compact && !expanded ? 'line-clamp-5 min-h-[8.5em]' : ''
          }`}
        >
          {descText}
        </p>
        {/* Only rendered when the text is actually clamped, so a short
            description leaves no empty gap above the tags. The negative
            margin keeps the 44px tap target without adding visual space. */}
        {compact && (descOverflows || expanded) ? (
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            aria-controls={descId}
            className="-my-2 inline-flex min-h-11 cursor-pointer items-center border-none bg-transparent font-text text-[13px] font-medium tracking-[0.2px] text-accent"
          >
            {expanded ? 'Show less' : 'Show more'}
          </button>
        ) : null}
      </div>

      {/* Compact: at most two rows of tags (2 x 26.4px + 8px gap), the rest hidden behind "+more". */}
      <div
        ref={tagsRef}
        className={`flex min-w-0 flex-wrap gap-2 ${compact ? 'max-h-[60.8px] content-start overflow-hidden' : 'mt-1'}`}
      >
        {project.tech.map((tech) => (
          <span key={tech} className={`${PILL} text-ink ${compact ? 'h-fit leading-[1.2]' : ''}`}>
            {tech}
          </span>
        ))}
        {compact && tagsOverflow ? (
          <span aria-hidden="true" className={`${PILL} h-fit leading-[1.2] text-muted`}>
            +more
          </span>
        ) : null}
      </div>

      <div
        className={`flex min-w-0 border-t border-subtle pt-4 ${
          compact ? 'h-[calc(16px+3.1em)] flex-nowrap gap-5 overflow-hidden' : 'mt-3 flex-wrap gap-8'
        }`}
      >
        {project.metrics.map((metric) => (
          <div key={metric.label} className={`flex min-w-0 flex-col gap-1 ${compact ? 'flex-1' : ''}`}>
            <div
              className={`font-display leading-none font-medium tracking-[-0.02em] text-accent ${
                compact ? 'truncate text-2xl' : 'text-[32px] [overflow-wrap:anywhere]'
              }`}
            >
              {metric.value}
            </div>
            <div className={`text-[10px] font-medium tracking-[0.2px] text-muted ${compact ? 'truncate' : '[overflow-wrap:anywhere]'}`}>
              {metric.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
