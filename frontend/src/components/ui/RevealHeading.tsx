import { useLayoutEffect, useRef } from 'react';
import { gsap, watchLayoutForScrollTriggers } from '../../lib/gsap';

type HeadingTag = 'h2' | 'h3' | 'p';

interface RevealHeadingProps {
  /** Heading text. A `\n` starts a new line. */
  text: string;
  as?: HeadingTag;
  id?: string;
  className?: string;
}

/**
 * A heading whose words rise into place one by one the first time it scrolls
 * into view. Each word sits in its own clipping mask. The reveal runs once per
 * page load and stays revealed afterwards. Screen readers get the plain text;
 * with reduced motion the heading is simply shown.
 */
export function RevealHeading({ text, as: Tag = 'h2', id, className }: RevealHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const lines = text.split('\n');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    watchLayoutForScrollTriggers();

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el.querySelectorAll('[data-word]'),
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          // Plays once, the first time the heading comes into view. The
          // trigger then removes itself, so scrolling back never replays it.
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        }
      );
    });
    return () => mm.revert();
  }, [text]);

  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{lines.join(' ')}</span>
      <span aria-hidden="true">
        {lines.map((line, lineIndex) => (
          <span key={lineIndex} className={lines.length > 1 ? 'block' : undefined}>
            {line.split(/\s+/).filter(Boolean).map((word, wordIndex, words) => (
              <span key={wordIndex}>
                {/* Padding + negative margin keep descenders inside the mask. */}
                <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                  <span data-word className="inline-block will-change-transform">
                    {word}
                  </span>
                </span>
                {wordIndex < words.length - 1 ? ' ' : null}
              </span>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}
