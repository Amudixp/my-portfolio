import { useState, useRef, useCallback } from 'react';
import { projects } from '../../data/projects';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { SectionHeader } from '../ui/SectionHeader';
import { ProjectText } from './projects/ProjectText';
import { ProjectMedia } from './projects/ProjectMedia';
import { ProjectPagination } from './projects/ProjectPagination';

export const Projects = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  // Only one slide can be expanded at a time; reset whenever the slide changes.
  const [expandedSlide, setExpandedSlide] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const compact = useMediaQuery('(max-width: 1023px)');
  const isScrollingRef = useRef(false);
  const scrollRafRef = useRef<number | null>(null);

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const container = scrollContainerRef.current;
      if (!container || isScrollingRef.current || container.clientWidth === 0) return;

      const slide = Math.max(0, Math.min(Math.round(container.scrollLeft / container.clientWidth), projects.length - 1));
      setActiveSlide((prev) => {
        if (prev === slide) return prev;
        // Collapse any expanded description so the carousel height stays uniform.
        setExpandedSlide(null);
        return slide;
      });
    });
  }, []);

  const scrollToSlide = (index: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = Math.max(0, Math.min(index, projects.length - 1));
    isScrollingRef.current = true;
    setActiveSlide(target);
    setExpandedSlide(null);
    container.scrollTo({ left: target * container.clientWidth, behavior: 'smooth' });
    // Release the flag once the smooth scroll has finished.
    window.setTimeout(() => {
      isScrollingRef.current = false;
    }, 400);
  };

  return (
    <section id="projects" className="bg-page px-4 py-[var(--section-gap)] lg:px-10 lg:pb-20">
      <div className="mx-auto w-full max-w-[1400px] min-w-0">
        <SectionHeader eyebrow="PORTFOLIO SHOWCASE" title="Featured Projects." align="left" className="mb-6 lg:mb-10" />

        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="project-shots-timeline flex w-full max-w-full min-w-0 snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] lg:pb-5"
        >
          {projects.map((project, index) => (
            <div
              key={project.id}
              className="grid w-full max-w-full min-w-0 flex-[0_0_100%] snap-start grid-cols-[minmax(0,1fr)] items-start gap-[18px] px-2.5 lg:min-h-[480px] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-[50px] lg:px-5"
            >
              {/* Text first in the DOM; on desktop every other slide puts the image in the wide column. */}
              <div className={`min-w-0 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                <ProjectText
                  project={project}
                  compact={compact}
                  expanded={expandedSlide === project.id}
                  onToggleExpand={() => setExpandedSlide((prev) => (prev === project.id ? null : project.id))}
                />
              </div>
              <div className={`min-w-0 lg:h-full ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                <ProjectMedia project={project} />
              </div>
            </div>
          ))}
        </div>

        <ProjectPagination projects={projects} activeSlide={activeSlide} compact={compact} onSelect={scrollToSlide} />
      </div>
    </section>
  );
};
