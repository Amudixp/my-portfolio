import { useCallback, useState } from 'react';
import { motion, AnimatePresence, MotionConfig, type Variants } from 'framer-motion';
import { Grid, Bookmark, Users, Compass, type LucideIcon } from 'lucide-react';
import type { ActivityData } from '../../../types';
import { RevealHeading } from '../../ui/RevealHeading';
import { ActivityModal } from './ActivityModal';
import { activityImageSize } from './activityImages';

type Category = 'All' | 'Organization' | 'Event' | 'Visit';

const CATEGORY_TABS: Array<{ id: Category; label: string; icon: LucideIcon }> = [
  { id: 'All', label: 'POSTS', icon: Grid },
  { id: 'Organization', label: 'ORGANIZATION', icon: Users },
  { id: 'Event', label: 'EVENTS', icon: Compass },
  { id: 'Visit', label: 'VISITS', icon: Bookmark },
];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const SHIFT = 28;

type TileState = { direction: number; index: number };

// New photos come in from the side of the tab that was clicked and the old
// ones leave towards the other side; photos shared by both tabs glide to
// their new cell through `layout`.
const tileVariants: Variants = {
  enter: ({ direction }: TileState) => ({ opacity: 0, scale: 0.92, x: direction * SHIFT }),
  center: ({ index }: TileState) => ({
    opacity: 1,
    scale: 1,
    x: 0,
    transition: { duration: 0.4, delay: Math.min(index, 9) * 0.035, ease: EASE_OUT_EXPO },
  }),
  exit: ({ direction }: TileState) => ({
    opacity: 0,
    scale: 0.92,
    x: -direction * SHIFT,
    transition: { duration: 0.2, ease: 'easeIn' },
  }),
};

const LAYOUT_TRANSITION = { layout: { duration: 0.45, ease: EASE_OUT_EXPO } };

/** Instagram-style grid of campus activities, filterable by category. */
export const ActivityGallery = ({ activities }: { activities: ActivityData[] }) => {
  const [{ category: selectedCategory, direction }, setSelection] = useState<{ category: Category; direction: number }>({
    category: 'All',
    direction: 1,
  });
  const [activeItem, setActiveItem] = useState<ActivityData | null>(null);
  const closeModal = useCallback(() => setActiveItem(null), []);

  const filtered =
    selectedCategory === 'All' ? activities : activities.filter((activity) => activity.category === selectedCategory);

  const selectCategory = (id: Category) => {
    if (id === selectedCategory) return;
    const from = CATEGORY_TABS.findIndex((tab) => tab.id === selectedCategory);
    const to = CATEGORY_TABS.findIndex((tab) => tab.id === id);
    setSelection({ category: id, direction: to > from ? 1 : -1 });
  };

  return (
    // reducedMotion="user": with reduced motion on, transforms and layout
    // animations are skipped and only opacity fades remain.
    <MotionConfig reducedMotion="user">
    <div>
      <div className="mb-6">
        <span className="font-text text-xs font-medium tracking-[0.3px] text-accent">@AMUDIPURBA FEED</span>
        <RevealHeading
          as="h3"
          text="Campus Life & Exposure"
          className="mt-1 font-display text-[22px] font-medium tracking-[-0.02em] text-ink md:text-[28px]"
        />
      </div>

      {/* Category tabs, scrollable sideways on a phone. */}
      <div className="mb-1 flex max-w-full items-center justify-start overflow-x-auto border-t border-subtle [scrollbar-width:none] md:justify-center">
        <div className="flex shrink-0 gap-[18px] md:gap-10">
          {CATEGORY_TABS.map(({ id, label, icon: Icon }) => {
            const isSelected = selectedCategory === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => selectCategory(id)}
                className={`relative flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 bg-transparent px-1 pt-4 pb-2.5 text-xs font-medium tracking-[0.2px] whitespace-nowrap transition-colors duration-200 ${
                  isSelected ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {/* One shared indicator that slides from tab to tab. */}
                {isSelected ? (
                  <motion.span
                    layoutId="activity-tab-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    className="absolute inset-x-0 top-0 h-0.5 bg-accent"
                  />
                ) : null}
                <Icon size={14} className={`transition-colors duration-200 ${isSelected ? 'text-accent' : 'text-muted'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 columns on a phone, 5 from tablet up. */}
      <motion.div
        layout
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ...LAYOUT_TRANSITION }}
        className="grid grid-cols-3 gap-1.5 bg-page pt-1 md:grid-cols-5 md:gap-2.5"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={{ direction, index: 0 }}>
        {filtered.map((activity, index) => {
          const size = activityImageSize(activity.image);
          return (
            <motion.button
              key={activity.id}
              layout
              custom={{ direction, index }}
              variants={tileVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={LAYOUT_TRANSITION}
              type="button"
              onClick={() => setActiveItem(activity)}
              aria-label={`Open: ${activity.title}`}
              className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-lg border-none bg-card p-0"
            >
              <img
                src={activity.image}
                alt=""
                width={size.width}
                height={size.height}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              />
              <span className="absolute inset-0 z-[3] bg-[rgba(28,42,7,0.35)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
            </motion.button>
          );
        })}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {activeItem && <ActivityModal activity={activeItem} onClose={closeModal} />}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
};
