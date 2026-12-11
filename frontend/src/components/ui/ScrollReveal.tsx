import React, { useEffect, useRef, useMemo } from 'react';
import type { ReactNode, RefObject, CSSProperties } from 'react';
import { gsap } from '../../lib/gsap';
import { getScroller } from '../../lib/scroller';


interface ScrollRevealProps {
  children: ReactNode;
  scrollContainerRef?: RefObject<HTMLElement>;
  enableBlur?: boolean;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  containerClassName?: string;
  textClassName?: string;
  style?: CSSProperties;
  wordChunkSize?: number;
}

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  scrollContainerRef,
  enableBlur = true,
  baseOpacity = 0.15,
  baseRotation = 1,
  blurStrength = 4,
  containerClassName = '',
  style,
  wordChunkSize = 1
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const splitText = useMemo(() => {
    const text = typeof children === 'string' ? children : '';
    if (!text) return text;
    const words = text.split(/\s+/).filter(Boolean);
    const chunkSize = Math.max(1, Math.floor(wordChunkSize));
    const chunks: string[][] = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize));
    }
    const nodes: ReactNode[] = [];
    chunks.forEach((chunk, index) => {
      nodes.push(
        <span
          className="word inline-block"
          key={index}
          style={{
            // Starting state for the one-time reveal below.
            opacity: reduceMotion ? 1 : baseOpacity,
            filter: reduceMotion || !enableBlur ? 'none' : `blur(${blurStrength}px)`,
          }}
        >
          {chunk.join(' ')}
        </span>
      );
      if (index < chunks.length - 1) nodes.push(' ');
    });
    return nodes;
  }, [children, baseOpacity, blurStrength, enableBlur, reduceMotion, wordChunkSize]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reduceMotion) return;

    const scroller = scrollContainerRef && scrollContainerRef.current ? scrollContainerRef.current : getScroller();
    const wordElements = el.querySelectorAll<HTMLElement>('.word');

    // One timeline, played once the first time the text comes into view. The
    // trigger removes itself afterwards, so scrolling back never replays it.
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, scroller, start: 'top 85%', once: true },
    });
    tl.fromTo(
      el,
      { transformOrigin: '0% 50%', rotate: baseRotation },
      { rotate: 0, duration: 1.2, ease: 'power3.out' },
      0
    );
    tl.fromTo(
      wordElements,
      { opacity: baseOpacity, filter: enableBlur ? `blur(${blurStrength}px)` : 'none' },
      { opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out', stagger: 0.025 },
      0
    );

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [scrollContainerRef, enableBlur, baseRotation, baseOpacity, blurStrength, reduceMotion]);

  return (
    <div
      ref={containerRef}
      className={`m-0 font-medium break-words ${containerClassName}`}
      style={style}
    >
      <p className="m-0">{splitText}</p>
    </div>
  );
};

export default ScrollReveal;
