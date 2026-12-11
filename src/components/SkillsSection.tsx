import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import type { SkillItem } from '../types/portfolio';
import { PortfolioIcon } from './IconMap';
import {
  CINEMATIC_EASE,
  CircularProgressRing,
  ExpandingGoldLine,
  RevealHeading,
  TiltCard,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';
import {
  ClipPathTextReveal,
  FadeSlideText,
  FlipLetterReveal,
  LineByLineReveal,
} from './motion/TextAnimations';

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

type SkillFilterTab = 'All' | 'Video & Motion' | 'Design & Web';

const SKILL_TABS: SkillFilterTab[] = ['All', 'Video & Motion', 'Design & Web'];

function getSkillGroup(title: string): SkillFilterTab {
  const lower = title.toLowerCase();
  if (lower.includes('video') || lower.includes('motion') || lower.includes('content')) {
    return 'Video & Motion';
  }
  return 'Design & Web';
}

function AnimatedCounter({
  target,
  active,
  delayMs = 0,
  skipAnimation = false,
}: {
  target: number;
  active: boolean;
  delayMs?: number;
  skipAnimation?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const hasAnimatedRef = useRef(skipAnimation);
  const [value, setValue] = useState(() => (shouldReduceMotion || skipAnimation ? target : 0));

  useEffect(() => {
    if (!active || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;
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
    <span className="font-mono-tabular text-xs font-medium text-[#9DFF3F] transition-transform duration-300 group-hover:scale-105 group-hover:text-[#B6FF55] group-hover:drop-shadow-[0_0_12px_rgba(157,255,63,0.55)]">
      {value}%
    </span>
  );
}

function SkillCard({
  skill,
  index,
  level,
  shouldReduceMotion,
  alreadyAnimated,
  onMarkAnimated,
}: {
  skill: SkillItem;
  index: number;
  level: number;
  shouldReduceMotion: boolean;
  alreadyAnimated: boolean;
  onMarkAnimated: (id: string) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useSafeViewportReveal(cardRef);
  const staggerDelay = (index % 4) * 0.06;

  useEffect(() => {
    if (!inView || alreadyAnimated) return;
    const timer = window.setTimeout(() => {
      onMarkAnimated(skill.id);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [inView, alreadyAnimated, onMarkAnimated, skill.id]);

  return (
    <motion.div
      ref={cardRef}
      layout={!shouldReduceMotion}
      initial={
        shouldReduceMotion
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 24, scale: 0.97, filter: 'blur(4px)' }
      }
      animate={
        inView
          ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
          : undefined
      }
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
      transition={{
        duration: 0.44,
        delay: staggerDelay,
        ease: CINEMATIC_EASE,
      }}
      className="h-full"
    >
      <TiltCard
        tiltMax={2.2}
        hoverY={-6}
        hoverScale={1.015}
        showLightSweep
        spotlightTone="blue"
        className="group relative h-full rounded-2xl bg-[#0B0B0D]/95 border border-white/[0.08] p-6 flex flex-col justify-between gap-5 overflow-hidden transition-all duration-300 hover:border-[#9DFF3F]/55 hover:shadow-[0_24px_56px_-16px_rgba(157,255,63,0.28),0_0_24px_rgba(182,255,85,0.12)]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9DFF3F]/70 via-[#B6FF55]/70 to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            {/* Icon Wrapped in Animated Circular Progress Ring */}
            <motion.div
              initial={
                shouldReduceMotion
                  ? { scale: 1, rotate: 0, opacity: 1 }
                  : { scale: 0.78, rotate: -10, opacity: 0 }
              }
              animate={inView ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
              transition={{
                duration: 0.45,
                delay: staggerDelay + 0.08,
                ease: CINEMATIC_EASE,
              }}
              className="relative w-12 h-12 flex items-center justify-center"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <CircularProgressRing
                  percentage={level}
                  active={inView}
                  size={48}
                  strokeWidth={2}
                  delay={staggerDelay + 0.14}
                  skipAnimation={alreadyAnimated}
                />
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#050505] border border-white/[0.12] flex items-center justify-center text-[#9DFF3F] transition-all duration-300 ease-out group-hover:scale-105 group-hover:-rotate-6 group-hover:text-[#B6FF55] group-hover:bg-[#9DFF3F]/18 group-hover:border-[#9DFF3F]/70">
                <PortfolioIcon name={skill.iconName} className="w-4 h-4" />
              </div>
            </motion.div>

            <AnimatedCounter
              target={level}
              active={inView}
              delayMs={Math.round(staggerDelay * 1000) + 120}
              skipAnimation={alreadyAnimated}
            />
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-white group-hover:text-[#9DFF3F] transition-colors duration-200">
              <FlipLetterReveal
                text={skill.title}
                axis={index % 2 === 0 ? 'x' : 'y'}
                delay={staggerDelay + 0.06}
                stagger={0.02}
              />
            </h3>
            <FadeSlideText direction="up" distance={10} delay={staggerDelay + 0.14}>
              <p className="text-sm text-[#A1A1A1] leading-relaxed">
                {skill.description}
              </p>
            </FadeSlideText>
          </div>
        </div>

        {/* Animated Linear Progress Bar */}
        <div className="relative z-10 pt-2">
          <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div
              initial={{
                scaleX: shouldReduceMotion || alreadyAnimated ? level / 100 : 0,
              }}
              animate={inView || alreadyAnimated ? { scaleX: level / 100 } : undefined}
              transition={
                shouldReduceMotion || alreadyAnimated
                  ? { duration: 0 }
                  : {
                      duration: 1.05,
                      delay: staggerDelay + 0.14,
                      ease: CINEMATIC_EASE,
                    }
              }
              style={{ transformOrigin: 'left' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] shadow-[0_0_12px_rgba(157,255,63,0.4)] will-change-transform"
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
  const [activeTab, setActiveTab] = useState<SkillFilterTab>('All');
  const headerRef = useRef<HTMLDivElement | null>(null);
  const headerRevealed = useSafeViewportReveal(headerRef);
  const completedSkillIdsRef = useRef<Set<string>>(new Set());

  const markSkillAnimated = (id: string) => {
    completedSkillIdsRef.current.add(id);
  };

  const filteredSkills =
    activeTab === 'All'
      ? skills
      : skills.filter((s) => getSkillGroup(s.title) === activeTab);

  return (
    <section id="skills" className="relative py-16 sm:py-24 bg-[#050505] overflow-hidden">
      {/* Subtle Neon-Lime Depth Glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[240px] rounded-full bg-gradient-to-r from-[#9DFF3F]/[0.05] via-[#B6FF55]/[0.03] to-transparent blur-[110px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div
          ref={headerRef}
          className="mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-4">
            <ClipPathTextReveal direction="left">
              <p className="inline-flex items-center gap-2.5 text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#A1A1A1]">
                <span aria-hidden="true" className="w-5 h-px bg-[#9DFF3F]/60" />
                <span>DIGITAL DISCIPLINES</span>
              </p>
            </ClipPathTextReveal>
            <h2
              data-cursor="heading"
              className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.9] text-[clamp(2.4rem,5.4vw,4.15rem)]"
            >
              <span className="block text-white">SKILLS</span>
              <span className="block text-[#9DFF3F] drop-shadow-[0_0_22px_rgba(157,255,63,0.22)]">
                &amp; CRAFT
              </span>
            </h2>
            <ExpandingGoldLine className="w-20" delay={0.14} tone="blue" />
            <LineByLineReveal
              text="Every skill combines creative storytelling with technical discipline across motion, visual identity, and web design."
              delay={0.12}
              stagger={0.08}
              className="max-w-xl"
              lineClassName="text-sm sm:text-base text-[#A1A1A1] leading-relaxed"
            />
          </div>

          {/* Interactive Skill Filter Tabs with Neon-Lime Layout Indicator */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, delay: 0.1, ease: CINEMATIC_EASE }}
            role="tablist"
            aria-label="Filter skills by discipline"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#0B0B0D] border border-white/[0.09]"
          >
            {SKILL_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-[#08080A] font-semibold' : 'text-[#A1A1A1] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skills-filter-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#9DFF3F] border border-[#B6FF55]/70 shadow-[0_0_20px_rgba(157,255,63,0.35)]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </motion.div>
        </div>

        <motion.div
          layout={!shouldReduceMotion}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, index) => {
              const level = SKILL_PROFICIENCY[skill.title] ?? Math.max(85, 95 - index);
              return (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  index={index}
                  level={level}
                  shouldReduceMotion={Boolean(shouldReduceMotion)}
                  alreadyAnimated={completedSkillIdsRef.current.has(skill.id)}
                  onMarkAnimated={markSkillAnimated}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
