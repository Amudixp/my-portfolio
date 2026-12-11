import { motion } from 'framer-motion';
import { RevealHeading } from './RevealHeading';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  /** Small label above the title. */
  eyebrow?: string;
  align?: 'center' | 'left';
  className?: string;
}

/**
 * The title block every section shares: a heading revealed word by word on
 * scroll, the short green rule, and an optional one-line subtitle.
 */
export function SectionHeader({ title, subtitle, eyebrow, align = 'center', className = '' }: SectionHeaderProps) {
  const centered = align === 'center';

  return (
    <div className={`${centered ? 'text-center' : 'text-left'} ${className}`}>
      {eyebrow ? (
        <span className="mb-2 block font-text text-xs font-medium tracking-[0.3px] text-accent">{eyebrow}</span>
      ) : null}
      <RevealHeading
        text={title}
        className="mb-4 font-display text-[clamp(28px,6vw,32px)] font-medium tracking-[-0.02em] text-ink md:text-5xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        <div className={`mb-4 h-1 w-20 rounded-[2px] bg-accent ${centered ? 'mx-auto' : ''}`} />
        {subtitle ? <p className="font-text text-sm text-muted md:text-base">{subtitle}</p> : null}
      </motion.div>
    </div>
  );
}
