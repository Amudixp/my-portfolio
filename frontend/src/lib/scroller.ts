/**
 * Which element scrolls the page.
 *
 * Mobile browsers shrink and grow their address and tab bars while the window
 * scrolls. On touch devices the page therefore scrolls inside #root instead
 * (see the matching media query in index.css): the window itself never moves,
 * so the browser bars stay put. Everywhere else the window scrolls as usual.
 *
 * Keep TOUCH_SCROLL_QUERY in sync with the @media block in index.css.
 */
export const TOUCH_SCROLL_QUERY = '(hover: none) and (pointer: coarse)';

export function getScroller(): HTMLElement | Window {
  if (typeof window === 'undefined') return globalThis as unknown as Window;
  const root = document.getElementById('root');
  return root && window.matchMedia(TOUCH_SCROLL_QUERY).matches ? root : window;
}

/** Current vertical scroll offset of the page, whichever element scrolls it. */
export function getScrollTop(scroller: HTMLElement | Window = getScroller()) {
  return scroller instanceof Window ? scroller.scrollY : scroller.scrollTop;
}
