import { motion, type Variants } from 'framer-motion';
import type { CertificationData } from '../../../types';

const listVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

/** A ledger of certificates; a row opens up and turns green on hover. */
export const CertificationList = ({ certifications }: { certifications: CertificationData[] }) => (
  <motion.ul
    variants={listVariants}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: '-100px' }}
    className="flex flex-col border-y border-subtle"
  >
    {certifications.map((cert) => (
      <motion.li
        key={cert.id}
        variants={itemVariants}
        className="group border-b border-subtle transition-colors duration-300 hover:bg-pill"
      >
        <a href={cert.link} target="_blank" rel="noopener noreferrer" className="block w-full no-underline">
          <div className="relative flex min-h-20 flex-col justify-between px-4 py-2 transition-[padding] duration-200 group-hover:py-4 md:px-6 md:py-3 md:group-hover:py-5">
            <div className="mb-3 flex items-start justify-between">
              <span className="shrink-0 text-left font-text text-base font-medium text-muted transition-all duration-200 group-hover:text-lg group-hover:text-accent md:min-w-10">
                {cert.id}
              </span>
            </div>

            <div className="mb-3 flex flex-1 flex-col items-start gap-3 md:flex-row md:items-center">
              <span className="text-sm leading-[1.4] font-medium text-ink transition-colors duration-200 group-hover:text-accent md:text-[15px]">
                {cert.title}
              </span>
              <span aria-hidden="true" className="hidden text-sm text-muted md:inline">
                |
              </span>
              <span className="text-xs font-medium tracking-[0.1px] text-muted md:text-[13px]">{cert.issuer}</span>
            </div>

            <div className="text-left font-text text-xs font-medium text-muted md:text-[13px]">{cert.date}</div>
          </div>
        </a>
      </motion.li>
    ))}
  </motion.ul>
);
