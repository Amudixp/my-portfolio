import { useMediaQuery } from './useMediaQuery';

/**
 * Scroll-linked parallax runs only on desktop with a mouse. On touch screens the
 * browser scrolls on its own thread while these transforms are set from JS, so
 * they trail the page by a frame or two and the layers visibly jitter. Also off
 * under prefers-reduced-motion.
 */
const PARALLAX_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export const useParallax = () => useMediaQuery(PARALLAX_QUERY);
