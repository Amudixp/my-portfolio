import type { AwardData } from '../../../types';

const FADE = 'transition-colors duration-[450ms] ease-out-expo';

export const AwardCard = ({ award }: { award: AwardData }) => (
  <div className="group flex flex-col justify-between rounded-3xl border-2 border-subtle bg-card px-[26px] py-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)] transition-[background-color,border-color,box-shadow] duration-[450ms] ease-out-expo hover:border-accent hover:bg-accent hover:shadow-[0_12px_30px_rgba(59,82,23,0.25)]">
    <div className="mb-3 flex items-center justify-between">
      <span className={`rounded-xl bg-pill px-3 py-1 font-text text-[11px] font-medium text-accent group-hover:bg-white/20 group-hover:text-white ${FADE}`}>
        {award.tag}
      </span>
      <span className={`font-text text-xs font-medium text-muted group-hover:text-white ${FADE}`}>{award.year}</span>
    </div>
    <h4 className={`mb-2.5 font-display text-[17px] leading-[1.4] font-medium tracking-[-0.02em] text-ink group-hover:text-white ${FADE}`}>
      {award.title}
    </h4>
    {award.description ? (
      <p className={`font-text text-[13.5px] leading-[1.6] text-muted group-hover:text-white/85 ${FADE}`}>{award.description}</p>
    ) : null}
  </div>
);
