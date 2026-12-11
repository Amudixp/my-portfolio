import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { experiences, organizations } from '../../data/experience';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { sortExperiencesByDate } from '../../utils/experienceSort';
import type { OrganizationData } from '../../types';
import { SectionHeader } from '../ui/SectionHeader';
import { ExperienceCard } from './experience/ExperienceCard';
import { ExperienceHub } from './experience/ExperienceHub';

const ORG_BY_ID = new Map<string, OrganizationData>(organizations.map((org) => [org.id, org]));
// The mobile timeline lists roles most recent first; the desktop hub keeps the
// order of `experiences`, which its card slots are keyed to.
const TIMELINE = sortExperiencesByDate(experiences);

export const Experience = () => {
  // The hub needs real width for its logo cluster and two card columns.
  const isDesktop = useMediaQuery('(min-width: 1200px)');
  const prefersReduced = useReducedMotion() ?? false;

  const [openId, setOpenId] = useState<number | null>(null);
  const [settled, setSettled] = useState(prefersReduced);

  const sectionRef = useRef<HTMLElement>(null);
  const entered = useInView(sectionRef, { once: true, margin: '-120px' });

  // After the first staggered entrance, later state changes animate at once.
  useEffect(() => {
    if (!entered || settled) return;
    const timer = window.setTimeout(() => setSettled(true), prefersReduced ? 0 : 1400);
    return () => window.clearTimeout(timer);
  }, [entered, prefersReduced, settled]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggle = useCallback((id: number) => setOpenId((prev) => (prev === id ? null : id)), []);
  const close = useCallback(() => setOpenId(null), []);

  return (
    <section id="experience" ref={sectionRef} className="relative bg-page px-4 pt-(--section-gap-top-lg) md:px-10">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeader
          title="Experience."
          subtitle="Leadership roles, technical projects, and academic excellence."
          className="mb-7 min-[1200px]:mb-6"
        />

        {isDesktop ? (
          <ExperienceHub
            openId={openId}
            onToggle={toggle}
            onClose={close}
            entered={entered}
            settled={settled}
            prefersReduced={prefersReduced}
          />
        ) : (
          <div className="experience-timeline">
            {TIMELINE.map((exp, idx) => {
              const isOpen = openId === exp.id;
              return (
                <div
                  key={exp.id}
                  className={`experience-timeline__item${isOpen ? ' is-open' : ''}`}
                  data-open-card={isOpen ? 'true' : undefined}
                >
                  <div className="experience-timeline__aside" aria-hidden="true">
                    <span className="experience-timeline__dot" />
                  </div>
                  <ExperienceCard
                    exp={exp}
                    org={ORG_BY_ID.get(exp.organizationId)}
                    index={idx}
                    isOpen={isOpen}
                    active={false}
                    dimmed={false}
                    entered={entered}
                    settled={settled}
                    prefersReduced={prefersReduced}
                    showLogo
                    isTimeline
                    onToggle={() => toggle(exp.id)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
