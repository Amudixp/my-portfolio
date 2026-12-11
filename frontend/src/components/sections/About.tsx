import { motion } from 'framer-motion';
import { profile } from '../../data/profile';
import { activities } from '../../data/activities';
import ScrollReveal from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';
import { StatCard } from './about/StatCard';
import { ActivityGallery } from './about/ActivityGallery';

const STATS = [
  { label: 'CURRENT CGPA', value: '3.64 / 4.00', subtext: '128 Academic Credits' },
  { label: 'INSTITUTION', value: 'ITB', subtext: 'Class of 2027 (Expected)' },
  { label: 'CORE FOCUS', value: 'Data & Analytics', subtext: 'SQL, Python & Statistical Analysis' },
  { label: 'LOCATION', value: 'Bandung, ID', subtext: 'Open to Remote & On-site' },
];

export const About = () => (
  <section id="about" className="bg-page px-3 pt-[50px] md:px-10 md:pt-[90px]">
    <div className="mx-auto max-w-[1300px]">
      <SectionHeader
        title="About Me."
        subtitle="Driven by curiosity, powered by systems thinking."
        className="mb-[50px]"
      />

      {/* Bio statement beside the quick stats. */}
      <div className="mb-[60px] grid items-stretch gap-6 md:grid-cols-[1.3fr_0.7fr] md:gap-8">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
          className="flex flex-col justify-center rounded-2xl border border-subtle bg-card p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[0_12px_30px_rgba(59,82,23,0.18)] md:p-9"
        >
          <div className="mb-5 flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="font-text text-xs font-medium tracking-[0.3px] text-accent">BACKGROUND &amp; PHILOSOPHY</span>
          </div>

          <ScrollReveal
            baseOpacity={0.2}
            enableBlur
            blurStrength={3}
            wordChunkSize={3}
            containerClassName="font-text text-[15px] leading-[1.8] text-muted md:text-lg"
          >
            {profile.shortBio}
          </ScrollReveal>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-4"
        >
          {STATS.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </motion.div>
      </div>

      <ActivityGallery activities={activities} />
    </div>
  </section>
);
