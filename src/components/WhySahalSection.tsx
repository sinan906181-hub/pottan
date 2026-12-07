import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CINEMATIC_EASE, useSafeViewportReveal } from './motion/MotionPrimitives';

const WHY_PILLARS = [
  {
    number: '01',
    title: 'Creative',
    description: 'Fresh and original ideas tailored to make your brand or channel unmistakably memorable.',
  },
  {
    number: '02',
    title: 'Detail-Focused',
    description: 'Careful attention to every project, from frame-accurate cuts and typography kerning to pixel alignment.',
  },
  {
    number: '03',
    title: 'Modern',
    description: 'Uses modern design and digital techniques built for current platforms, screens, and audience behavior.',
  },
  {
    number: '04',
    title: 'Reliable',
    description: 'Focused on delivering quality work on schedule with clear communication from brief to final export.',
  },
];

export function WhySahalSection() {
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative py-16 sm:py-24 border-b border-white/[0.08] bg-[#111116]/70">
      <div ref={ref} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={revealed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
          className="mb-12 max-w-xl"
        >
          <p className="text-sm font-medium text-[#D4AF37] mb-2">Why Sahal?</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
            Built on creative clarity and dependable execution
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/[0.08] rounded-2xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] bg-[#111116]/90">
          {WHY_PILLARS.map((item, idx) => (
            <motion.div
              key={item.number}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={revealed ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: CINEMATIC_EASE,
              }}
              className="p-7 space-y-4 hover:bg-[#8B5CF6]/[0.06] transition-colors"
            >
              <span className="font-mono-tabular text-xs font-medium text-[#D4AF37]">
                {item.number}
              </span>
              <h3 className="font-display text-xl font-semibold text-white">
                {item.title}
              </h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
