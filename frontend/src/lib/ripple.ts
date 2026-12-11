/**
 * Material-style ripple for filled buttons. Mark a button (or the visible box
 * inside it) with `data-ripple`; the host must clip its children
 * (`overflow-hidden`) and be positioned. Set `--ripple-color` on the host for
 * light buttons; the default is a white wash for dark and green buttons.
 *
 * One delegated listener serves every button, so components need no extra
 * state or handlers. Skipped under prefers-reduced-motion.
 */

const reducedMotion = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

function spawn(host: HTMLElement, clientX: number, clientY: number) {
  const rect = host.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  // Big enough to reach the farthest corner from the press point.
  const size = 2 * Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));

  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.setAttribute('aria-hidden', 'true');
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
  host.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
}

function hostFor(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const host = target.closest<HTMLElement>('[data-ripple]') ?? target.querySelector<HTMLElement>('[data-ripple]');
  if (!host || host.matches(':disabled') || host.closest(':disabled')) return null;
  return host;
}

// A mouse ripples on press. A finger only ripples once the tap turns into a
// click, so touching a button to start scrolling does not flash one.
function onPointerDown(event: PointerEvent) {
  if (reducedMotion?.matches || event.button !== 0 || event.pointerType !== 'mouse') return;
  const host = hostFor(event.target);
  if (host) spawn(host, event.clientX, event.clientY);
}

function onClick(event: MouseEvent) {
  if (reducedMotion?.matches) return;
  const host = hostFor(event.target);
  if (!host) return;
  // Keyboard activation (Enter/Space) fires a click with detail 0: ripple from the centre.
  if (event.detail === 0) {
    const rect = host.getBoundingClientRect();
    spawn(host, rect.left + rect.width / 2, rect.top + rect.height / 2);
    return;
  }
  // Touch and pen taps arrive here with pointerType set; mouse already rippled on press.
  const pointerType = (event as PointerEvent).pointerType;
  if (pointerType && pointerType !== 'mouse') spawn(host, event.clientX, event.clientY);
}

let started = false;

/** Starts the delegated listeners once; returns a cleanup (StrictMode-safe). */
export function initRipple() {
  if (started) return () => {};
  started = true;
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('click', onClick, true);
    started = false;
  };
}
