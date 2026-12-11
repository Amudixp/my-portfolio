import { motion, type Variants } from 'framer-motion';
import { Mail, Linkedin, Github, type LucideIcon } from 'lucide-react';
import { profile } from '../../../data/profile';

const listVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, staggerChildren: 0.1, delayChildren: 0.2 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

const LINKS: Array<{ label: string; href: string; icon: LucideIcon; external: boolean }> = [
  { label: 'Email', href: `mailto:${profile.email}`, icon: Mail, external: false },
  { label: 'LinkedIn', href: profile.linkedin, icon: Linkedin, external: true },
  { label: 'GitHub', href: profile.github, icon: Github, external: true },
];

/** Round icon links for email, LinkedIn and GitHub. */
export const SocialLinks = () => (
  <motion.ul
    initial="hidden"
    whileInView="visible"
    variants={listVariants}
    viewport={{ once: true }}
    className="mt-6 flex justify-center gap-4 lg:justify-start"
  >
    {LINKS.map(({ label, href, icon: Icon, external }) => (
      <motion.li key={label} variants={itemVariants}>
        <motion.a
          href={href}
          aria-label={label}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-subtle bg-transparent text-muted no-underline transition-[color,border-color,box-shadow] duration-300 hover:border-accent hover:text-accent hover:shadow-[0_0_15px_rgba(59,82,23,0.3)] md:h-12 md:w-12"
        >
          <Icon className="size-[18px] md:size-5" />
        </motion.a>
      </motion.li>
    ))}
  </motion.ul>
);
