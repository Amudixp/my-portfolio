import { useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import heroBg from '../../assets/images/hero-bg.webp';
import { useParallax } from '../../hooks/useParallax';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

// The page-colour fade over the hero is off so the photo parallax stays visible
// while scrolling away. Set to true to bring the fade back.
const SHOW_SCROLL_FADE = false;

export const Hero = () => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const parallax = useParallax();
  const { scrollY } = useScroll();

  // From 0 to 450px of scroll the page colour fades in over the hero.
  const scrollOpacity = useTransform(scrollY, [0, 450], [0, 1]);
  const heroImageScale = useTransform(scrollY, [0, 500], [1, 1.1]);
  // Parallax: the photo trails the page (a quarter of the scroll speed) and the
  // copy drifts down and fades, so the hero reads as layers. Desktop only (useParallax).
  const heroImageY = useTransform(scrollY, [0, 1000], [0, 250]);
  const heroContentY = useTransform(scrollY, [0, 600], [0, 140]);
  const heroContentOpacity = useTransform(scrollY, [0, 420], [1, 0]);

  return (
    <section id="hero" className="relative flex min-h-svh w-full items-center justify-center overflow-hidden">
      {/* Background as a real <img> so it is an LCP candidate fetched at high priority. */}
      <motion.img
        src={heroBg}
        alt=""
        aria-hidden="true"
        width={1280}
        height={853}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        onLoad={() => setIsImageLoaded(true)}
        className="hero-parallax-img pointer-events-none absolute inset-0 z-0 h-full w-full bg-[#0A0A0A] object-cover object-center opacity-85"
        style={parallax ? { scale: heroImageScale, y: heroImageY } : undefined}
      />

      {/* Loading placeholder: stays mounted and crossfades out to avoid a flash. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-dark"
        animate={
          isImageLoaded
            ? { opacity: 0 }
            : shouldReduceMotion
              ? { opacity: 0.7 }
              : { opacity: [0.3, 0.7, 0.3] }
        }
        transition={
          isImageLoaded
            ? { duration: 0.5, ease: 'easeOut' }
            : { duration: 1.5, repeat: shouldReduceMotion ? 0 : Infinity, ease: 'easeInOut' }
        }
      />

      {/* Gradient that keeps the copy readable over the photo. */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(20,26,10,0.08)_0%,rgba(20,26,10,0.22)_45%,rgba(20,26,10,0.5)_75%,rgba(20,26,10,0.78)_100%)]" />

      {/* Page colour fading in as the visitor scrolls away (off: see SHOW_SCROLL_FADE). */}
      {SHOW_SCROLL_FADE && (
        <motion.div className="pointer-events-none absolute inset-0 z-20 bg-page" style={{ opacity: scrollOpacity }} />
      )}

      <motion.div
        style={parallax ? { y: heroContentY, opacity: heroContentOpacity } : undefined}
        className="hero-parallax-content relative z-30 flex w-full max-w-[1000px] items-center justify-center px-5 py-[50px] lg:px-10 lg:py-20"
      >
        {/* The h1 is the LCP element: only `y` animates, never opacity, so it paints at once. */}
        <motion.div
          initial={{ y: 30 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
          className="flex max-w-[850px] flex-col items-center text-center"
        >
          <motion.h1
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
            className="mb-6 font-display text-[clamp(32px,8vw,44px)] leading-[1.05] font-medium tracking-[-0.02em] text-on-dark [text-shadow:0_4px_20px_rgba(28,42,7,0.6)] lg:text-[64px]"
          >
            Hi, I&apos;m Amudi Purba.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mb-10 max-w-[720px] font-text text-[15px] leading-[1.7] font-medium text-on-dark-muted [text-shadow:0_2px_10px_rgba(0,0,0,0.7)] lg:text-lg"
          >
            Information Systems &amp; Technology student at ITB specializing in AI Systems integration,
            full SDLC software engineering, and STLC quality assurance.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-col items-center gap-5 sm:flex-row sm:gap-7"
          >
            <ViewProjectsButton />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

/* Two boxes that swap shapes on hover or keyboard focus: the pill shrinks into a
   lime arrow square while the arrow circle grows into a text rectangle. Pure CSS
   via `group`, so no re-render runs on hover. */
// Radius is exactly half the 52px height: a larger value (50px, rounded-full)
// would animate through radii that still render fully round, so the corners
// would only start squaring off late in the hover.
const MORPH = 'transition-all duration-[350ms] ease-out-expo will-change-[width,border-radius,background-color,box-shadow]';
const FADE = 'absolute transition-[opacity,transform] duration-[250ms] ease-out';
const LABEL = 'font-display text-[15px] font-medium tracking-[0.2px] whitespace-nowrap text-ink';

const ViewProjectsButton = () => (
  <a
    href="#projects"
    className="group inline-flex items-center gap-3 rounded-full transition-[gap] duration-[350ms] ease-out-expo hover:gap-1.5 focus-visible:gap-1.5"
  >
    <span
      data-ripple
      className={`relative flex h-[52px] w-[170px] [--ripple-color:rgba(28,42,7,0.22)] shrink-0 items-center justify-center overflow-hidden rounded-[26px] bg-page-light shadow-[0_4px_20px_rgba(10,10,10,0.35)] ${MORPH} group-hover:w-[52px] group-hover:rounded-none group-hover:bg-lime group-hover:shadow-[0_10px_25px_rgba(226,250,106,0.3)] group-focus-visible:w-[52px] group-focus-visible:rounded-none group-focus-visible:bg-lime`}
    >
      <span className={`${FADE} ${LABEL} group-hover:scale-[0.85] group-hover:opacity-0 group-focus-visible:opacity-0`}>
        View Projects
      </span>
      <span className={`${FADE} flex scale-[0.6] text-ink opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100`}>
        <ArrowUpRight size={24} strokeWidth={2.5} />
      </span>
    </span>

    <span
      aria-hidden="true"
      data-ripple
      className={`relative flex h-[52px] w-[52px] [--ripple-color:rgba(28,42,7,0.22)] shrink-0 items-center justify-center overflow-hidden rounded-[26px] bg-accent shadow-[0_4px_15px_rgba(10,10,10,0.35)] ${MORPH} group-hover:w-[170px] group-hover:rounded-none group-hover:bg-page-light group-hover:shadow-[0_10px_25px_rgba(10,10,10,0.3)] group-focus-visible:w-[170px] group-focus-visible:rounded-none group-focus-visible:bg-page-light`}
    >
      <span className={`${FADE} flex text-lime group-hover:scale-[0.6] group-hover:opacity-0 group-focus-visible:opacity-0`}>
        <ArrowUpRight size={24} strokeWidth={2.5} />
      </span>
      <span className={`${FADE} ${LABEL} scale-[0.85] opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100`}>
        View Projects
      </span>
    </span>
  </a>
);
