import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { profile } from '../../data/profile';
import { SectionHeader } from '../ui/SectionHeader';
import { RevealHeading } from '../ui/RevealHeading';
import { ProfileFlipCard } from './contact/ProfileFlipCard';
import { SocialLinks } from './contact/SocialLinks';
import { useParallax } from '../../hooks/useParallax';

/** Faint code motif in the top-right corner (desktop only). */
const CodeMotif = ({ y }: { y?: MotionValue<number> }) => (
  <motion.svg aria-hidden="true" style={{ y }} className="pointer-events-none absolute top-0 right-0 hidden h-[400px] w-[400px] opacity-5 lg:block" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="codeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--accent-green)" />
        <stop offset="100%" stopColor="#6F716B" />
      </linearGradient>
    </defs>
    <text x="20" y="40" fontSize="12" fill="url(#codeGradient)" fontFamily="monospace">&lt;AI /&gt;</text>
    <text x="40" y="80" fontSize="12" fill="url(#codeGradient)" fontFamily="monospace">Data</text>
    <text x="60" y="120" fontSize="12" fill="url(#codeGradient)" fontFamily="monospace">{'{Model}'}</text>
    <circle cx="100" cy="100" r="40" fill="none" stroke="url(#codeGradient)" strokeWidth="0.5" />
    <circle cx="100" cy="100" r="50" fill="none" stroke="url(#codeGradient)" strokeWidth="0.3" />
  </motion.svg>
);

export const Contact = () => {
  const shouldReduceMotion = useReducedMotion();
  const parallax = useParallax();
  // Parallax: the background motif rises slower than the content.
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  const motifY = useTransform(scrollYProgress, [0, 1], [120, -120]);

  return (
    <section id="contact" ref={sectionRef} className="relative flex items-center overflow-hidden bg-page px-4 py-[60px] md:px-10 md:py-[90px]">
      <CodeMotif y={parallax ? motifY : undefined} />

      <div className="relative z-[1] mx-auto w-full max-w-[1300px]">
        <SectionHeader title="Get In Touch." className="mb-20" />

        <div className="grid items-center gap-[60px] lg:grid-cols-2 lg:gap-[100px]">
          <div className="text-center lg:text-left">
            <RevealHeading
              as="p"
              text={"LET'S BUILD\nSOLUTIONS\nTOGETHER."}
              className="mb-10 font-display text-[clamp(24px,6vw,32px)] leading-[1.1] font-medium tracking-[-0.02em] text-ink md:text-[56px]"
            />

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="mb-10 font-text text-sm leading-[1.8] text-muted md:text-base">
                I&apos;m open to Data &amp; AI internships, project collaborations, or simply a hello. My inbox is always open.
              </p>

              <div className="mb-[30px] flex justify-center lg:justify-start">
                <motion.a
                  href={profile.resume || `mailto:${profile.email}`}
                  {...(profile.resume ? { target: '_blank', rel: 'noreferrer' } : {})}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  data-ripple
                  className="relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-[50px] bg-[#1E1E1E] px-6 py-3 font-display text-xs font-medium tracking-[-0.02em] text-white no-underline transition-shadow duration-300 hover:shadow-[0_15px_40px_rgba(59,82,23,0.4)] md:px-8 md:py-3.5 md:text-[15px]"
                >
                  DOWNLOAD CV ↗
                </motion.a>
              </div>

              <SocialLinks />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative flex w-full items-center justify-center lg:pt-10"
          >
            {/* Soft breathing glow behind the card (desktop). */}
            <motion.div
              aria-hidden="true"
              animate={shouldReduceMotion ? {} : { scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute z-[2] hidden h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(59,82,23,0.08)_0%,transparent_70%)] lg:block"
            />
            <ProfileFlipCard />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
