import { useEffect, useState } from 'react';
import sidebarProfile from '../../assets/images/sidebar-profile.webp';

const navLinks = [
  { name: 'About', href: '#about' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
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
  const [isOpen, setIsOpen] = useState(false);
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

      {/* Mobile: fixed top bar with a drawer. */}
      <nav
        aria-label="Mobile navigation"
        className="fixed top-0 left-0 z-[9999] w-full border-b border-subtle bg-glass-light px-[18px] py-3 backdrop-blur-md lg:hidden"
      >
        <div className="flex items-center justify-between">
          <a href="#hero" aria-label="Back to top" className="flex items-center no-underline">
            <img
              src={sidebarProfile}
              alt="Amudi Purba"
              width={128}
              height={128}
              loading="eager"
              decoding="async"
              className="h-9 w-9 rounded-lg border border-subtle object-cover object-[50%_38%]"
            />
          </a>

          {/* Hamburger toggle, 44x44px touch target. */}
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            className="flex h-11 w-11 flex-col items-center justify-center border-none bg-transparent p-0"
          >
            <span className={`block h-0.5 w-[22px] bg-accent transition-all duration-300 ${isOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
            <span className={`my-[5px] block h-0.5 w-[22px] bg-accent transition-all duration-300 ${isOpen ? 'opacity-0' : 'opacity-100'}`} />
            <span className={`block h-0.5 w-[22px] bg-accent transition-all duration-300 ${isOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
          </button>
        </div>

        {isOpen && (
          <div className="mt-3 flex flex-col gap-1 border-t border-subtle bg-page-light px-2 py-4">
            {navLinks.map((link) => {
              const active = activeSection === link.href;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? 'location' : undefined}
                  className={`relative flex min-h-11 items-center py-1.5 pr-3 font-text text-[19px] text-ink no-underline transition-all duration-200 ${
                    active ? 'pl-4 font-semibold opacity-100' : 'pl-3 font-medium opacity-55'
                  }`}
                >
                  {active && <span aria-hidden="true" className="absolute left-0 h-[18px] w-[3px] rounded-[2px] bg-accent" />}
                  {link.name}
                </a>
              );
            })}
          </div>
        )}
      </nav>
    </>
  );
};
