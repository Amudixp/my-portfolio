import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

/** Instagram-style grid of campus activities, filterable by category. */
export const ActivityGallery = ({ activities }: { activities: ActivityData[] }) => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [activeItem, setActiveItem] = useState<ActivityData | null>(null);
  const closeModal = useCallback(() => setActiveItem(null), []);

  const filtered =
    selectedCategory === 'All' ? activities : activities.filter((activity) => activity.category === selectedCategory);

  return (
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
                onClick={() => setSelectedCategory(id)}
                className={`flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 border-t-2 bg-transparent px-1 pt-3.5 pb-2.5 text-xs font-medium tracking-[0.2px] whitespace-nowrap transition-all duration-200 ${
                  isSelected ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon size={14} className={isSelected ? 'text-accent' : 'text-muted'} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 columns on a phone, 5 from tablet up. */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="grid grid-cols-3 gap-1.5 bg-page pt-1 md:grid-cols-5 md:gap-2.5"
      >
        {filtered.map((activity) => {
          const size = activityImageSize(activity.image);
          return (
            <button
              key={activity.id}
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
            </button>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {activeItem && <ActivityModal activity={activeItem} onClose={closeModal} />}
      </AnimatePresence>
    </div>
  );
};
