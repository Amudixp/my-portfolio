import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { getScroller } from './scroller';

/**
 * Page-wide smooth scrolling with Lenis.
 *
 * Lenis drives the real scroll position of the page's scroller (the window,
 * or #root on touch devices: see lib/scroller.ts), so native `scroll` events
 * and GSAP ScrollTrigger keep working unchanged.
 * Under prefers-reduced-motion Lenis tracks the input 1:1 and jumps instantly
 * (its `respectReducedMotion` default). Anchor offsets come from the
 * `scroll-padding-top` on the scroller, which Lenis reads.
 */

let lenis: Lenis | null = null;

export const getLenis = () => lenis;

/** Moves focus to the anchor target without scrolling again, like a native jump. */
function focusTarget(el: HTMLElement) {
  if (!el.hasAttribute('tabindex') && !el.matches('a[href], button, input, select, textarea')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

/** Smooth-scrolls to an in-page target, then updates the hash and focus. */
export function scrollToTarget(target: HTMLElement | number, hash?: string) {
  const done = () => {
    if (hash) history.replaceState(null, '', hash);
    if (target instanceof HTMLElement) focusTarget(target);
  };

  if (lenis) {
    lenis.scrollTo(target, { onComplete: done });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
  else target.scrollIntoView({ behavior: 'smooth' });
  done();
}

// Same-page hash links (navbar, skip link, hero button) glide with Lenis
// instead of jumping. Other links and modified clicks are left to the browser.
function onDocumentClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
  if (!(link instanceof HTMLAnchorElement)) return;
  const hash = link.getAttribute('href') ?? '';
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (!target) return;

  event.preventDefault();
  scrollToTarget(target, hash);
}

/** Starts Lenis once; returns a cleanup that tears it down (StrictMode-safe). */
export function initSmoothScroll() {
  if (lenis) return () => {};

  const scroller = getScroller();
  lenis = new Lenis({
    ...(scroller instanceof HTMLElement
      ? { wrapper: scroller, content: scroller.firstElementChild as HTMLElement }
      : {}),
    autoRaf: true,
    lerp: 0.1,
    // Nested scrollers (the Projects carousel, the activity modal) keep their
    // own native scrolling.
    allowNestedScroll: true,
  });
  document.addEventListener('click', onDocumentClick);

  return () => {
    document.removeEventListener('click', onDocumentClick);
    lenis?.destroy();
    lenis = null;
  };
}
