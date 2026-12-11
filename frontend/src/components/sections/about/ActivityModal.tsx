import { useEffect, useId } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ActivityData } from '../../../types';
import { getLenis } from '../../../lib/smoothScroll';
import { activityImageSize } from './activityImages';

interface ActivityModalProps {
  activity: ActivityData;
  onClose: () => void;
}

/** Full-size photo with the activity's title and description. */
export const ActivityModal = ({ activity, onClose }: ActivityModalProps) => {
  const titleId = useId();
  const size = activityImageSize(activity.image);

  // Freeze the page behind the modal while it is open.
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    return () => lenis?.start();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      data-lenis-prevent
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[rgba(17,17,17,0.85)] p-4 backdrop-blur-[10px] lg:p-10"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close activity preview"
        className="absolute top-5 right-5 z-[100000] flex h-11 w-11 items-center justify-center border-none bg-transparent p-0 text-white"
      >
        <X size={32} />
      </button>

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(event) => event.stopPropagation()}
        className="grid max-h-[90vh] w-full max-w-[1000px] content-start overflow-y-auto rounded-2xl border border-white/[0.18] bg-dark shadow-[0_25px_60px_rgba(0,0,0,0.9)] lg:grid-cols-[1.2fr_0.8fr]"
      >
        <div className="relative flex max-h-[45vh] min-h-[200px] items-center justify-center bg-dark lg:max-h-[70vh] lg:min-h-[500px]">
          <img
            src={activity.image}
            alt={activity.title}
            width={size.width}
            height={size.height}
            loading="lazy"
            decoding="async"
            className="h-full max-h-[45vh] w-full object-contain lg:max-h-[70vh]"
          />
        </div>

        <div className="flex flex-col justify-center overflow-y-auto p-6 lg:border-l lg:border-white/10 lg:px-[30px] lg:py-9">
          <h4 id={titleId} className="mb-4 font-display text-lg leading-[1.4] font-medium tracking-[-0.02em] text-on-dark lg:text-[22px]">
            {activity.title}
          </h4>
          <p className="font-text text-sm leading-[1.8] text-on-dark-muted lg:text-[15px]">{activity.description}</p>
        </div>
      </motion.div>
    </motion.div>
  );
};
