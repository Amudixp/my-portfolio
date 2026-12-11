import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import type { ExperienceData, OrganizationData } from '../../../types';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const ONGOING = /present|now|sekarang|current/i;

const DatePill = ({ children }: { children: ReactNode }) => (
  <span className="inline-block rounded-full border border-[rgba(226,250,106,0.35)] bg-[rgba(226,250,106,0.14)] px-3 py-[5px] text-xs font-medium tracking-[0.2px] text-lime">
    {children}
  </span>
);

/** The card surface: the mobile timeline is solid, the desktop hub is glass. */
const surfaceClass = (isTimeline: boolean, isOpen: boolean, active: boolean) => {
  if (isTimeline) {
    return isOpen
      ? 'gap-2.5 rounded-[18px] px-4 py-3.5 border-(--exp-card-border-open) bg-(--exp-card-bg-open) shadow-[0_14px_30px_rgba(28,42,7,0.28)]'
      : 'gap-2.5 rounded-[18px] px-4 py-3.5 border-(--exp-card-border) bg-(--exp-card-bg) shadow-[0_10px_24px_rgba(28,42,7,0.22)]';
  }
  const border = isOpen
    ? 'border-[rgba(226,250,106,0.55)]'
    : active
      ? 'border-[rgba(226,250,106,0.30)]'
      : 'border-[rgba(255,255,255,0.22)]';
  const fill = active ? 'bg-glass-dark shadow-[0_18px_40px_rgba(10,16,4,0.35)]' : 'bg-glass shadow-[0_14px_32px_rgba(10,16,4,0.22)]';
  return `gap-3.5 rounded-[22px] px-6 py-[22px] backdrop-blur-[8px] ${border} ${fill}`;
};

const chipClass = (isTimeline: boolean, isOpen: boolean) => {
  if (isOpen) return 'bg-lime text-dark';
  return isTimeline ? 'bg-(--exp-card-chip) text-lime' : 'bg-[rgba(255,255,255,0.14)] text-lime';
};

interface ExperienceCardProps {
  exp: ExperienceData;
  org?: OrganizationData;
  index: number;
  isOpen: boolean;
  active: boolean;
  dimmed: boolean;
  entered: boolean;
  settled: boolean;
  prefersReduced: boolean;
  showLogo: boolean;
  isTimeline?: boolean;
  onToggle: () => void;
  onActivate?: () => void;
  onDeactivate?: () => void;
}

export const ExperienceCard = ({
  exp,
  org,
  index,
  isOpen,
  active,
  dimmed,
  entered,
  settled,
  prefersReduced,
  showLogo,
  isTimeline = false,
  onToggle,
  onActivate,
  onDeactivate,
}: ExperienceCardProps) => {
  const ongoing = exp.endDate === null || ONGOING.test(exp.year);
  const muted = isTimeline ? 'text-(--exp-card-text-muted)' : '';
  // Organization hover/active highlighting is a desktop-only affordance; on
  // the mobile timeline the cards stay visually neutral.
  const highlight = isTimeline ? {} : { onMouseEnter: onActivate, onMouseLeave: onDeactivate, onFocus: onActivate, onBlur: onDeactivate };

  return (
    <motion.button
      type="button"
      className={`experience-card flex w-full cursor-pointer touch-manipulation flex-col border text-left font-text text-on-dark transition-[background-color,border-color,box-shadow] duration-[250ms] motion-reduce:transition-none ${surfaceClass(isTimeline, isOpen, active)}`}
      onClick={onToggle}
      {...highlight}
      aria-expanded={isOpen}
      aria-controls={`experience-details-${exp.id}`}
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: !entered ? 0 : dimmed ? 0.55 : 1, y: !entered ? 18 : 0 }}
      transition={{
        duration: prefersReduced ? 0 : 0.5,
        delay: prefersReduced || settled ? 0 : 0.15 + index * 0.06,
        ease: EASE_OUT_EXPO,
      }}
    >
      {/* w-full: Safari does not stretch the children of a flex <button>, which
          left the + chip right after short titles instead of at the edge. */}
      <div className={`flex w-full items-start justify-between ${isTimeline ? 'gap-2.5' : 'gap-4'}`}>
        <div className={`flex min-w-0 flex-1 items-start ${isTimeline ? 'gap-2.5' : ''}`}>
          {showLogo && org ? (
            <div
              className={`inline-flex shrink-0 items-center justify-center bg-page-light ${
                isTimeline ? 'mt-0.5 size-[34px] rounded-[9px] p-[5px]' : 'mb-3 size-11 rounded-xl p-[7px]'
              }`}
            >
              <img
                src={org.logo}
                alt={org.name}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                className="size-full object-contain"
              />
            </div>
          ) : null}
          <div className="min-w-0">
            <h3
              className={`m-0 font-display font-medium leading-[1.22] tracking-[-0.02em] text-white [overflow-wrap:anywhere] ${
                isTimeline ? 'text-[17px]' : 'text-[21px]'
              }`}
            >
              {exp.title}
              {isTimeline && ongoing ? (
                <span className="ml-1.5 inline-block rounded-full bg-lime px-1.5 py-0.5 align-super text-[9px] font-bold leading-none tracking-[0.4px] text-dark">
                  NOW
                </span>
              ) : null}
            </h3>
            <p
              className={`text-sm leading-[1.4] [overflow-wrap:anywhere] ${
                isTimeline ? `mt-[3px] ${muted}` : 'mt-2 text-[rgba(255,255,255,0.74)]'
              }`}
            >
              {exp.organization}
            </p>
            {isTimeline ? null : (
              <span className="mt-3 inline-block">
                <DatePill>{exp.year}</DatePill>
              </span>
            )}
          </div>
        </div>

        <span
          aria-hidden="true"
          className={`flex shrink-0 items-center justify-center ${isTimeline ? '-mr-1.5 -mt-1.5 size-11' : 'size-8'}`}
        >
          <span
            className={`flex size-8 items-center justify-center rounded-full transition-colors duration-[250ms] motion-reduce:transition-none ${chipClass(isTimeline, isOpen)}`}
          >
            {isOpen ? <X size={16} strokeWidth={2.5} /> : <Plus size={16} strokeWidth={2.5} />}
          </span>
        </span>
      </div>

      <motion.div
        id={`experience-details-${exp.id}`}
        className="w-full overflow-hidden"
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0, marginTop: isOpen ? 4 : 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.25, ease: EASE_OUT_EXPO }}
        aria-hidden={!isOpen}
        onClick={(event) => {
          // Tapping/selecting text inside the expanded content must not collapse
          // the card; only the header (or the × target) toggles.
          if (isTimeline) event.stopPropagation();
        }}
      >
        {isTimeline ? (
          <div className="mb-3">
            <DatePill>{exp.year}</DatePill>
          </div>
        ) : null}
        <p className={`text-sm leading-[1.7] ${isTimeline ? muted : 'text-[rgba(255,255,255,0.82)]'}`}>
          {exp.description}
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {exp.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded-full border px-3 py-[5px] text-xs font-normal ${
                isTimeline ? `border-(--exp-card-border) ${muted}` : 'border-[rgba(255,255,255,0.3)] text-white'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.button>
  );
};
