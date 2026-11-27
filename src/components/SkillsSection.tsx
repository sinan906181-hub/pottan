import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import type { SkillItem } from '../types/portfolio';
import { PortfolioIcon } from './IconMap';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  RevealHeading,
  TiltCard,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';

const SKILL_PROFICIENCY: Record<string, number> = {
  'Video Editing': 96,
  'Graphic Design': 94,
  'Poster Design': 95,
  'Thumbnail Design': 97,
  'UI/UX Design': 91,
  'Web Design': 92,
  'Motion Graphics': 89,
  'Creative Content': 93,
};

function AnimatedCounter({
  target,
  active,
  delayMs = 0,
}: {
  target: number;
  active: boolean;
  delayMs?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState(() => (shouldReduceMotion ? target : 0));

  useEffect(() => {
    if (!active) return;
    if (shouldReduceMotion) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const duration = 1050;
    let startTime = 0;

    const timeoutId = window.setTimeout(() => {
      startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(eased * target));
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        }
      };
      rafId = requestAnimationFrame(step);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
    };
  }, [active, target, delayMs, shouldReduceMotion]);

  return (
    <span className="font-mono-tabular text-xs font-medium text-[#F5B942] transition-transform duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(245,185,66,0.75)]">
      {value}%
    </span>
  );
}

function SkillCard({
  skill,
  index,
  level,
  shouldReduceMotion,
}: {
  skill: SkillItem;
  index: number;
  level: number;
  shouldReduceMotion: boolean;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useSafeViewportReveal(cardRef);
  const staggerDelay = (index % 4) * 0.065;

  return (
    <motion.div
      ref={cardRef}
      initial={
        shouldReduceMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 26, filter: 'blur(4px)' }
      }
      animate={
        inView
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : undefined
      }
      transition={{
        duration: 0.48,
        delay: staggerDelay,
        ease: CINEMATIC_EASE,
      }}
      className="h-full"
    >
      <TiltCard
        tiltMax={2}
        hoverY={-6}
        hoverScale={1.015}
        showLightSweep
        spotlightTone="multi"
        className="group relative h-full glass-surface rounded-2xl p-6 flex flex-col justify-between gap-5 overflow-hidden transition-all duration-300 hover:border-[#8B5CF6]/75 hover:shadow-[0_24px_56px_-16px_rgba(124,58,237,0.44),0_0_24px_rgba(139,92,246,0.22)]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/75 via-[#06B6D4]/55 to-transparent opacity-45 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <motion.div
              initial={
                shouldReduceMotion
                  ? { scale: 1, rotate: 0, opacity: 1 }
                  : { scale: 0.78, rotate: -10, opacity: 0 }
              }
              animate={
                inView
                  ? { scale: 1, rotate: 0, opacity: 1 }
                  : undefined
              }
              transition={{
                duration: 0.45,
                delay: staggerDelay + 0.1,
                ease: CINEMATIC_EASE,
              }}
              className="w-11 h-11 rounded-xl bg-[#7C3AED]/14 border border-[#8B5CF6]/30 shadow-[0_0_20px_rgba(124,58,237,0.2)] flex items-center justify-center text-[#F5B942] transition-all duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6 group-hover:border-[#06B6D4]/65 group-hover:bg-[#7C3AED]/24 group-hover:shadow-[0_0_28px_rgba(139,92,246,0.45)]"
            >
              <PortfolioIcon name={skill.iconName} className="w-5 h-5" />
            </motion.div>
            <AnimatedCounter
              target={level}
              active={inView}
              delayMs={Math.round(staggerDelay * 1000) + 120}
            />
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-lg font-semibold text-white group-hover:text-[#F5B942] transition-colors duration-200">
              {skill.title}
            </h3>
            <p className="text-sm text-[#D4D4D8] leading-relaxed">
              {skill.description}
            </p>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="relative z-10 pt-2">
          <div className="h-1.5 w-full rounded-full bg-[#8B5CF6]/18 overflow-hidden">
            <motion.div
              initial={{ scaleX: shouldReduceMotion ? level / 100 : 0 }}
              animate={inView ? { scaleX: level / 100 } : undefined}
              transition={{
                duration: 1.05,
                delay: staggerDelay + 0.14,
                ease: CINEMATIC_EASE,
              }}
              style={{ transformOrigin: 'left' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#F5B942] via-[#F5B942] to-[#EAB308] shadow-[0_0_12px_rgba(245,185,66,0.55)] will-change-transform"
            />
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}

export function SkillsSection() {
  const { skills } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const headerRevealed = useSafeViewportReveal(headerRef);

  return (
    <section id="skills" className="relative py-16 sm:py-24 bg-[#050505] overflow-hidden">
      {/* Subtle studio glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[240px] rounded-full bg-gradient-to-r from-[#7C3AED]/[0.12] via-[#EC4899]/[0.07] to-[#06B6D4]/[0.1] blur-[90px] sm:blur-[110px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div ref={headerRef} className="mb-12 max-w-2xl space-y-4">
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
            className="text-sm font-semibold text-[#F5B942]"
          >
            Skills &amp; Craft
          </motion.p>
          <RevealHeading
            text="Digital disciplines built for modern impact"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
          />
          <ExpandingGoldLine className="w-20" delay={0.14} tone="aurora" />
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.46, delay: 0.12, ease: CINEMATIC_EASE }}
            className="text-sm sm:text-base text-[#D4D4D8] max-w-xl leading-relaxed"
          >
            Every skill combines creative storytelling with technical discipline across motion, visual identity, and web design.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {skills.map((skill, index) => {
            const level = SKILL_PROFICIENCY[skill.title] ?? Math.max(85, 95 - index);
            return (
              <SkillCard
                key={skill.id}
                skill={skill}
                index={index}
                level={level}
                shouldReduceMotion={Boolean(shouldReduceMotion)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
