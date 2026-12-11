import { lazy, Suspense, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ScrollToTop } from './components/common/ScrollToTop';
import { Hero } from './components/sections/Hero';
import { initSmoothScroll } from './lib/smoothScroll';
import { initRipple } from './lib/ripple';

const About = lazy(() => import('./components/sections/About').then(m => ({ default: m.About })));
const Experience = lazy(() => import('./components/sections/Experience').then(m => ({ default: m.Experience })));
const Projects = lazy(() => import('./components/sections/Projects').then(m => ({ default: m.Projects })));
const Education = lazy(() => import('./components/sections/Education').then(m => ({ default: m.Education })));
const Contact = lazy(() => import('./components/sections/Contact').then(m => ({ default: m.Contact })));

function App() {
  useEffect(() => initSmoothScroll(), []);
  useEffect(() => initRipple(), []);

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-page font-text text-ink">
      {/* Skip to content: off screen until it receives keyboard focus. */}
      <a
        href="#main-content"
        className="absolute -top-[100px] left-4 z-[99999] rounded-b-lg bg-accent px-6 py-3 text-sm font-medium text-white no-underline transition-[top] duration-300 focus:top-0"
      >
        Skip to Content
      </a>

      <Navbar />

      {/* The mobile navbar is fixed at 69px tall; desktop uses a floating sidebar. */}
      <main id="main-content" className="w-full overflow-x-hidden pt-[69px] lg:pt-0">
        <ErrorBoundary>
          <Hero />
        </ErrorBoundary>
        <Suspense fallback={<div className="min-h-[70vh]" aria-hidden="true" />}>
          {/* The desktop section menu floats over the left edge (to ~150px).
              Below 1800px the centred content would run under it, so the
              sections after the hero reserve that strip. From 1800px up the
              content's own margin already clears the menu. */}
          <div className="lg:max-[1799px]:pl-[136px]">
          <ErrorBoundary>
            <About />
          </ErrorBoundary>
          <ErrorBoundary>
            <Experience />
          </ErrorBoundary>
          <ErrorBoundary>
            <Projects />
          </ErrorBoundary>
          <ErrorBoundary>
            <Education />
          </ErrorBoundary>
          <ErrorBoundary>
            <Contact />
          </ErrorBoundary>
          </div>
          <Footer />
        </Suspense>
      </main>
      <ScrollToTop />
      <Analytics />
    </div>
  );
}

export default App;
