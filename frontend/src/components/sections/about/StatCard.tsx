interface StatCardProps {
  label: string;
  value: string;
  subtext: string;
}

export const StatCard = ({ label, value, subtext }: StatCardProps) => (
  <div className="group flex flex-col justify-center rounded-[14px] border border-subtle bg-card p-5 transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:bg-pill hover:shadow-[0_10px_25px_rgba(59,82,23,0.18)]">
    <span className="text-[11px] font-medium tracking-[0.2px] text-muted">{label}</span>
    <span className="mt-1.5 font-display text-xl font-medium tracking-[-0.02em] text-accent transition-colors duration-200 group-hover:text-ink">
      {value}
    </span>
    <span className="mt-1 text-[11px] text-muted">{subtext}</span>
  </div>
);
