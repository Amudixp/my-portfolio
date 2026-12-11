import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import BorderGlow from '../../ui/BorderGlow';
import profileImage from '../../../assets/images/profil.webp';
import qrLinkedin from '../../../assets/images/qr-linkedin.webp';

const FACE = 'absolute inset-0 h-full w-full rounded-2xl shadow-[0_20px_50px_rgba(28,42,7,0.18)] [backface-visibility:hidden] lg:rounded-[20px]';

/**
 * Floating photo card that flips to a LinkedIn QR code. One component for every
 * width: 320px wide on a phone, 350x420 from the desktop breakpoint.
 */
export const ProfileFlipCard = () => {
  const [isFlipped, setIsFlipped] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const flip = () => setIsFlipped((flipped) => !flipped);

  return (
    <motion.div
      animate={shouldReduceMotion ? {} : { y: [0, -14, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      className="relative z-10 w-[min(320px,calc(100vw-40px))] lg:w-[350px]"
    >
      <BorderGlow borderRadius={20} className="block aspect-[320/380] w-full [perspective:1200px] lg:aspect-auto lg:h-[420px]">
        <motion.button
          type="button"
          onClick={flip}
          aria-pressed={isFlipped}
          aria-label={isFlipped ? 'Show photo' : 'Flip card to show the LinkedIn QR code'}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          className="relative h-full w-full cursor-pointer border-none bg-transparent p-0 [transform-style:preserve-3d]"
        >
          <span className={FACE}>
            <img
              src={profileImage}
              alt="Amudi Purba"
              width={900}
              height={1200}
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-2xl object-cover lg:rounded-[20px]"
            />
          </span>

          <span className={`${FACE} flex [transform:rotateY(180deg)] flex-col items-center justify-center gap-3.5 bg-glass p-5 backdrop-blur-[10px] lg:gap-5 lg:p-[30px]`}>
            <img
              src={qrLinkedin}
              alt="LinkedIn QR code"
              width={600}
              height={600}
              loading="lazy"
              decoding="async"
              className="h-[120px] w-[120px] rounded-lg border-2 border-lime/70 bg-white object-contain lg:h-40 lg:w-40 lg:rounded-xl lg:border-[3px] lg:border-lime/80 lg:p-2.5"
            />
            <span className="text-center">
              <span className="mb-1 block font-display text-sm font-medium tracking-[-0.02em] text-white lg:mb-1.5 lg:text-lime">SCAN ME</span>
              <span className="block font-text text-[11px] text-on-dark-muted">Connect on LinkedIn</span>
            </span>
          </span>
        </motion.button>
      </BorderGlow>

      <div className="mt-5 flex flex-col items-center text-center lg:mt-6">
        <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-ink lg:text-[28px]">Amudi Purba</h3>
        <p className="mt-1.5 font-text text-xs text-muted lg:mt-2 lg:text-sm">
          Information System &amp; Technology at ITB | Based in Bandung, ID
        </p>
        <motion.button
          type="button"
          onClick={flip}
          animate={shouldReduceMotion ? {} : { opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-3 min-h-11 cursor-pointer border-none bg-transparent px-2 font-text text-[11px] font-medium tracking-[0.02em] text-accent lg:mt-4 lg:text-xs"
        >
          ↻ CLICK PHOTO TO FLIP
        </motion.button>
      </div>
    </motion.div>
  );
};
