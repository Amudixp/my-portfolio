import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let refreshWatcherStarted = false;

/**
 * Sections are lazy-loaded and their images arrive later, so the page keeps
 * growing after a ScrollTrigger has measured its start/end. One shared
 * ResizeObserver on <body> re-measures every trigger once the layout settles.
 * Safe to call many times: it only starts once per page load.
 */
export function watchLayoutForScrollTriggers() {
  if (refreshWatcherStarted || typeof window === 'undefined' || !('ResizeObserver' in window)) return;
  refreshWatcherStarted = true;

  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => ScrollTrigger.refresh());
  });
  observer.observe(document.body);
}

export { gsap, ScrollTrigger };
