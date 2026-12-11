import { useEffect, useRef, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { education } from '../../data/profile';
import { SectionHeader } from '../ui/SectionHeader';
import { RevealHeading } from '../ui/RevealHeading';
import { EducationCard } from './education/EducationCard';
import { AwardCard } from './education/AwardCard';
import { CertificationList } from './education/CertificationList';

const GLOW = (x: string, y: string) => `radial-gradient(600px at ${x} ${y}, rgba(59, 82, 23, 0.06), transparent 70%)`;
const SUBHEADING = 'font-display text-xl font-medium tracking-[-0.02em] text-ink md:text-[26px]';

export const Education = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  // The glow follows the cursor by writing the style directly, so React never re-renders.
  const handleMouseMove = (event: MouseEvent) => {
    if (rafRef.current !== null) return;
    const { clientX, clientY } = event;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const glow = glowRef.current;
      const container = containerRef.current;
      if (!glow || !container) return;
      const rect = container.getBoundingClientRect();
      glow.style.background = GLOW(`${clientX - rect.left}px`, `${clientY - rect.top}px`);
    });
  };

  useEffect(
    () => () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    },
    []
  );

  return (
    <section id="education" className="relative overflow-hidden bg-page px-4 py-[50px] md:px-[60px] md:py-[90px]">
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        style={{ background: GLOW('50%', '50%') }}
      />

      <div ref={containerRef} onMouseMove={handleMouseMove} className="relative z-[1] mx-auto max-w-[1100px]">
        <SectionHeader title="Education & Qualifications." className="mb-[50px]" />

        <EducationCard education={education} />

        <div className="mb-[50px]">
          <RevealHeading as="h3" text="Honors & Awards" className={`mb-6 ${SUBHEADING}`} />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid gap-5 md:grid-cols-2"
          >
            {education.awards.map((award) => (
              <AwardCard key={award.id} award={award} />
            ))}
          </motion.div>
        </div>

        <RevealHeading as="h3" text="Certifications & Licenses" className={`mb-[30px] text-left ${SUBHEADING}`} />
        <CertificationList certifications={education.certifications} />
      </div>
    </section>
  );
};
