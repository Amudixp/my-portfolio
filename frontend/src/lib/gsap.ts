import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { getScroller } from './scroller';

gsap.registerPlugin(ScrollTrigger);
// Triggers measure against whichever element scrolls the page.
ScrollTrigger.defaults({ scroller: getScroller() });

let refreshWatcherStarted = false;

/**
 * Sections are lazy-loaded and their images arrive later, so the page keeps
 * growing after a ScrollTrigger has measured its start/end. One shared
 * ResizeObserver on the page content re-measures every trigger once the layout
 * settles. (<body> alone is not enough: on touch devices it stays one screen
 * tall while #root scrolls.)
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
  const content = document.getElementById('root')?.firstElementChild;
  if (content) observer.observe(content);
}

export { gsap, ScrollTrigger };
