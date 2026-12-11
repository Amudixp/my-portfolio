import type { EducationData } from '../../../types';

/* The card turns accent green on hover; every child follows via `group-hover`. */
const FADE = 'transition-colors duration-[450ms] ease-out-expo';

export const EducationCard = ({ education }: { education: EducationData }) => (
  <div className="group mb-[50px] rounded-3xl border-2 border-subtle bg-card p-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)] transition-[background-color,border-color,box-shadow] duration-[450ms] ease-out-expo hover:border-accent hover:bg-accent hover:shadow-[0_12px_30px_rgba(59,82,23,0.25)] md:p-9">
    <div className="mb-5 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
      <div>
        <span className={`font-text text-xs font-medium tracking-[0.2px] text-accent group-hover:text-white ${FADE}`}>
          EDUCATION LEVEL
        </span>
        <h3 className={`mt-1.5 mb-1 font-display text-[22px] font-medium tracking-[-0.02em] text-ink group-hover:text-white md:text-[28px] ${FADE}`}>
          {education.institution}
        </h3>
        <p className={`font-text text-sm font-medium text-muted group-hover:text-white md:text-base ${FADE}`}>{education.degree}</p>
      </div>
      <div className="text-left md:text-right">
        <div className={`font-text text-sm font-medium text-accent group-hover:text-white ${FADE}`}>{education.period}</div>
        <div className={`mt-1 font-text text-[15px] font-medium text-ink group-hover:text-white ${FADE}`}>CGPA: {education.gpa}</div>
      </div>
    </div>

    <div className={`mt-5 border-t border-dashed border-subtle pt-5 group-hover:border-white/40 ${FADE}`}>
      <h4 className={`mb-3 font-text text-[13px] font-medium tracking-[0.2px] text-muted group-hover:text-white/80 ${FADE}`}>
        Relevant Courseworks
      </h4>
      <ul className="flex flex-wrap gap-2">
        {education.relevantCourseworks.map((course, index) => (
          <li
            key={course}
            className={`inline-block rounded-[20px] border-[1.5px] border-subtle px-3.5 py-1.5 font-text text-[11px] font-medium text-accent transition-[color,background-color,border-color,box-shadow] duration-[450ms] group-hover:border-white/50 group-hover:text-white group-hover:shadow-[0_2px_8px_rgba(0,0,0,0.2)] ${
              index === 0 ? 'group-hover:bg-white/[0.18]' : ''
            }`}
          >
            {course}
          </li>
        ))}
      </ul>
    </div>
  </div>
);
