import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import {
  BriefcaseBusiness,
  GraduationCap,
  House,
  LayoutGrid,
  Mail,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

const navLinks = [
  { name: 'About', href: '#about' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
];

/** Mobile tab bar: Home doubles as back-to-top, so it needs no separate button. */
const tabLinks: { name: string; href: string; icon: LucideIcon }[] = [
  { name: 'Home', href: '#hero', icon: House },
  { name: 'About', href: '#about', icon: UserRound },
  { name: 'Experience', href: '#experience', icon: BriefcaseBusiness },
  { name: 'Projects', href: '#projects', icon: LayoutGrid },
  { name: 'Education', href: '#education', icon: GraduationCap },
  { name: 'Contact', href: '#contact', icon: Mail },
];

const SECTION_IDS = ['hero', 'about', 'experience', 'projects', 'education', 'contact'];

/** Tracks which section sits in the middle band of the viewport. */
function useActiveSection() {
  const [activeSection, setActiveSection] = useState('#hero');

  useEffect(() => {
    const visible = new Set<string>();
    const observed = new WeakSet<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).id;
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        });
        const current = SECTION_IDS.find((id) => visible.has(id));
        if (current) setActiveSection(`#${current}`);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );

    // Sections are lazy-loaded, so keep observing new ones as they mount.
    const observeSections = () => {
      SECTION_IDS.forEach((id) => {
        const element = document.getElementById(id);
        if (element && !observed.has(element)) {
          observed.add(element);
          observer.observe(element);
        }
      });
    };
    observeSections();

    const mutationObserver = new MutationObserver(observeSections);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return activeSection;
}

export const Navbar = () => {
  const activeSection = useActiveSection();
  const showSidebar = activeSection !== '#hero';

  return (
    <>
      {/* Desktop: text-only section list, hidden on the hero, slides in on scroll. */}
      <nav
        aria-label="Section navigation"
        className={`pointer-events-none fixed top-1/2 left-7 z-[100] hidden -translate-y-1/2 flex-col items-start gap-4 transition-[opacity,transform,visibility] duration-300 ease-out-expo lg:flex ${
          showSidebar ? 'visible translate-x-0 opacity-100' : 'invisible -translate-x-6 opacity-0'
        }`}
      >
        {navLinks.map((link) => {
          const active = activeSection === link.href;
          return (
            <a
              key={link.name}
              href={link.href}
              aria-current={active ? 'location' : undefined}
              className={`sidebar-nav-link relative inline-flex items-center py-1 pl-3.5 text-xl whitespace-nowrap no-underline ${
                active ? 'sidebar-nav-link--active' : 'sidebar-nav-link--inactive'
              } ${showSidebar ? 'pointer-events-auto' : 'pointer-events-none'}`}
            >
              {link.name}
            </a>
          );
        })}
      </nav>

      {/* Mobile: a floating glass tab bar at the bottom, icons only. The lens
          behind the active icon slides between tabs (static under reduced motion). */}
      <MotionConfig reducedMotion="user">
        <nav
          aria-label="Section navigation"
          className="liquid-glass fixed bottom-[max(14px,calc(env(safe-area-inset-bottom)+4px))] left-1/2 z-[9999] -translate-x-1/2 rounded-full lg:hidden"
        >
          <ul className="m-0 flex list-none items-center gap-0.5 p-1.5">
            {tabLinks.map(({ name, href, icon: Icon }) => {
              const active = activeSection === href;
              return (
                <li key={name}>
                  <motion.a
                    href={href}
                    aria-label={name}
                    aria-current={active ? 'location' : undefined}
                    whileTap={{ scale: 0.86 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 30 }}
                    className="relative flex h-12 w-12 touch-manipulation items-center justify-center rounded-full no-underline [-webkit-tap-highlight-color:transparent]"
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-tab-lens"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_12px_rgba(28,42,7,0.35)]"
                        transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                      />
                    )}
                    <Icon
                      aria-hidden="true"
                      size={21}
                      strokeWidth={active ? 2.3 : 1.9}
                      className={`relative transition-colors duration-200 ${active ? 'text-lime' : 'text-ink'}`}
                    />
                  </motion.a>
                </li>
              );
            })}
          </ul>
        </nav>
      </MotionConfig>
    </>
  );
};
