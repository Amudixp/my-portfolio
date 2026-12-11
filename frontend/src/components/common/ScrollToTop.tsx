import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { scrollToTarget } from '../../lib/smoothScroll';
import { getScroller, getScrollTop } from '../../lib/scroller';

/**
 * Floating scroll-to-top button that appears after scrolling past 500px.
 * Desktop only: on phones the tab bar's Home tab does the same.
 */
export const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const scroller = getScroller();
    const handleScroll = () => setIsVisible(getScrollTop(scroller) > 500);
    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          onClick={() => scrollToTarget(0)}
          aria-label="Scroll to top"
          data-ripple
          className="fixed right-[30px] bottom-[30px] z-[9998] hidden lg:flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-none bg-accent text-white shadow-[0_4px_20px_rgba(59,82,23,0.3)] backdrop-blur-sm hover:shadow-[0_6px_28px_rgba(59,82,23,0.45)]"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ArrowUp size={22} strokeWidth={2.5} />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
