import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CINEMATIC_EASE, RevealHeading, useSafeViewportReveal } from './motion/MotionPrimitives';
import {
  ClipPathTextReveal,
  FadeSlideText,
  RotatingLetterReveal,
  ScrambleText,
} from './motion/TextAnimations';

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
    <section className="relative py-16 sm:py-24 border-b border-[#9DFF3F]/[0.14] bg-[#0D0D0F]">
      <div ref={ref} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="mb-12 max-w-xl">
          <ClipPathTextReveal direction="left">
            <p className="text-sm font-medium text-[#9DFF3F] mb-2">Why Sahal?</p>
          </ClipPathTextReveal>
          <RevealHeading
            text="Built on creative clarity and dependable execution"
            highlightWords={['clarity', 'execution']}
            highlightTone="bright"
            revealStyle="blur-scale"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#9DFF3F]/[0.18] rounded-2xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#9DFF3F]/[0.16] bg-[#0D0D0F]">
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
              className="p-7 space-y-4 hover:bg-[#9DFF3F]/[0.05] transition-colors"
            >
              <span className="font-mono-tabular text-xs font-medium text-[#9DFF3F]">
                <ScrambleText text={item.number} delay={idx * 0.08} durationMs={480} />
              </span>
              <h3 className="font-display text-xl font-semibold text-white">
                <RotatingLetterReveal
                  text={item.title}
                  delay={0.06 + idx * 0.08}
                  stagger={0.024}
                  hoverAccent
                />
              </h3>
              <FadeSlideText direction="up" distance={10} delay={0.14 + idx * 0.08}>
                <p className="text-sm text-[#A1A1A1] leading-relaxed">
                  {item.description}
                </p>
              </FadeSlideText>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
