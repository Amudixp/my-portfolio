import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useParallax } from '../../../hooks/useParallax';
import { ExternalLink } from 'lucide-react';
import type { ProjectData } from '../../../types';

/* 16:9 mask on a phone (ratio set by --project-media-ratio) and a 16:9 frame on
   desktop that follows the column width, so the screenshot is never cropped
   when the column narrows. */
const FRAME =
  'relative flex w-full max-w-full aspect-[var(--project-media-ratio,16/9)] items-center justify-center overflow-hidden rounded-2xl border border-subtle bg-dark shadow-md will-change-transform lg:aspect-video lg:shadow-2xl';

export const ProjectMedia = ({ project }: { project: ProjectData }) => {
  // Parallax: the screenshot drifts a few percent inside its frame while the
  // frame crosses the viewport. Scaled up 7% so the edges never show.
  const ref = useRef<HTMLDivElement>(null);
  const parallax = useParallax();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-3%', '3%']);

  const image = (
    <motion.img
      src={project.image}
      alt={project.title}
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
      className={`project-shot-parallax h-full w-full bg-dark object-cover transition-transform duration-500 ease-out ${project.link ? 'group-hover:scale-105' : ''}`}
      style={{ objectPosition: project.objectPosition || 'center', ...(parallax ? { y, scale: 1.07 } : {}) }}
    />
  );

  return (
    <div ref={ref} className="flex w-full min-w-0 items-center justify-center lg:h-full">
      {project.link ? (
        <a href={project.link} target="_blank" rel="noopener noreferrer" className={`group cursor-pointer ${FRAME}`}>
          {image}
          <span className="pointer-events-none absolute inset-0 z-10 bg-[rgba(28,42,7,0.4)] opacity-0 transition-opacity duration-300 ease-in-out group-hover:opacity-100" />
          <span className="absolute top-4 right-4 z-20 scale-75 text-lime opacity-0 drop-shadow-lg transition-all duration-300 ease-out group-hover:scale-100 group-hover:opacity-100">
            <ExternalLink size={26} strokeWidth={2.5} />
          </span>
        </a>
      ) : (
        <div className={FRAME} aria-label={`${project.title} preview, confidential project`}>
          {image}
          <span className="absolute right-3.5 bottom-3.5 rounded-full border border-lime/35 bg-[rgba(28,42,7,0.72)] px-2.5 py-1.5 font-text text-[10px] font-medium tracking-[0.2px] text-lime">
            Confidential Project
          </span>
        </div>
      )}
    </div>
  );
};
