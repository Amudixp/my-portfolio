import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProjectData } from '../../../types';

const VISIBLE_DOTS = 5;
const ARROW =
  'relative flex h-11 w-11 overflow-hidden shrink-0 items-center justify-center rounded-full border border-subtle bg-card text-ink transition-all duration-200 enabled:cursor-pointer enabled:hover:bg-accent enabled:hover:text-white disabled:cursor-not-allowed disabled:text-subtle disabled:opacity-35';

interface ProjectPaginationProps {
  projects: ProjectData[];
  activeSlide: number;
  compact: boolean;
  onSelect: (index: number) => void;
}

/** Prev / next arrows around a fixed number badge that sits over a sliding dot track. */
export const ProjectPagination = ({ projects, activeSlide, compact, onSelect }: ProjectPaginationProps) => {
  // Geometry stays in JS: the track offset is computed from the slot size.
  const slotSize = compact ? 36 : 42;
  const dotGap = compact ? 6 : 8;
  const slotStep = slotSize + dotGap;
  const trackWidth = VISIBLE_DOTS * slotSize + (VISIBLE_DOTS - 1) * dotGap;
  const trackOffset = (2 - activeSlide) * slotStep;
  const isFirst = activeSlide === 0;
  const isLast = activeSlide === projects.length - 1;

  return (
    <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-3.5 lg:mt-8">
      <button type="button" onClick={() => onSelect(activeSlide - 1)} disabled={isFirst} aria-label="Previous project" className={ARROW} data-ripple>
        <ChevronLeft size={20} />
      </button>

      <div
        role="tablist"
        aria-label="Project slides"
        className="relative max-w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)]"
        style={{ width: trackWidth, height: slotSize }}
      >
        <div
          className="absolute top-0 left-0 flex transition-transform duration-[400ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform"
          style={{ gap: dotGap, transform: `translateX(${trackOffset}px)` }}
        >
          {projects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              role="tab"
              aria-selected={activeSlide === index}
              aria-label={`Go to project ${index + 1}: ${project.title}`}
              onClick={() => onSelect(index)}
              className="flex shrink-0 cursor-pointer items-center justify-center border-none bg-transparent p-0"
              style={{ width: slotSize, height: slotSize }}
            >
              <span className="block h-2.5 w-2.5 rounded-full bg-[rgba(17,17,17,0.25)] transition-colors duration-300" />
            </button>
          ))}
        </div>

        {/* The badge stays on the centre slot (index 2); the dots slide under it. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 flex items-center justify-center rounded-full bg-accent font-display text-[15px] leading-none font-medium tracking-[-0.02em] text-white shadow-[0_2px_14px_rgba(59,82,23,0.45)]"
          style={{ left: 2 * slotStep, width: slotSize, height: slotSize }}
        >
          {activeSlide + 1}
        </span>
      </div>

      <button type="button" onClick={() => onSelect(activeSlide + 1)} disabled={isLast} aria-label="Next project" className={ARROW} data-ripple>
        <ChevronRight size={20} />
      </button>
    </div>
  );
};
