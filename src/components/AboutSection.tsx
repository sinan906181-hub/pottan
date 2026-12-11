import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  ImageReveal,
  RevealHeading,
  TiltCard,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';
import {
  LetterMaskReveal,
  LetterSlideReveal,
  LineByLineReveal,
  ScrambleText,
  TypewriterText,
} from './motion/TextAnimations';

function AboutStatCounter({
  rawValue,
  active,
  delayMs = 0,
}: {
  rawValue: string;
  active: boolean;
  delayMs?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const match = rawValue.trim().match(/^(\d+)(.*)$/);
  const target = match ? Number.parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';
  const hasAnimatedRef = useRef(false);
  const [num, setNum] = useState(() => (shouldReduceMotion || target === null ? (target ?? 0) : 0));

  useEffect(() => {
    if (target === null || !active || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;
    if (shouldReduceMotion) {
      setNum(target);
      return;
    }
    let rafId = 0;
    const duration = 950;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setNum(Math.round(eased * target));
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [active, target, delayMs, shouldReduceMotion]);

  if (target === null) return <span>{rawValue}</span>;
  return (
    <span>
      {num}
      {suffix}
    </span>
  );
}

export function AboutSection() {
  const { profile, settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(sectionRef);

  // Depth & counter-directional scroll parallax (HOME -> ABOUT)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const cardParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [28, -10]);
  const orbParallaxY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  const detailRows = [
    { title: 'About Me', body: profile.aboutExperience },
    { title: 'My Interests', body: profile.aboutInterests },
    { title: 'My Goal', body: profile.aboutGoals },
  ];

  const miniMetrics = [
    { value: profile.statsYears, label: 'Experience' },
    { value: profile.statsProjects, label: 'Delivered' },
    { value: profile.statsClients, label: 'Clients' },
  ];

  return (
    <section id="about" className="relative py-16 sm:py-24 bg-[#050505] overflow-hidden">
      {/* Subtle Neon-Lime Parallax Orbs */}
      <motion.div
        aria-hidden="true"
        style={{ y: isDesktopPointer && !shouldReduceMotion ? orbParallaxY : 0 }}
        className="absolute top-12 left-[6%] w-72 h-72 rounded-full bg-[#9DFF3F]/[0.05] blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 right-[8%] w-64 h-64 rounded-full bg-[#B6FF55]/[0.035] blur-[100px] pointer-events-none"
      />

      <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Unified Two-Column Stacked Display Header */}
        <div className="mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#A1A1A1]">
              <span aria-hidden="true" className="w-5 h-px bg-[#9DFF3F]/60" />
              <ScrambleText text={settings.about.sectionLabel} durationMs={560} replayOnHover />
            </p>
            <h2
              data-cursor="heading"
              className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.9] text-[clamp(2.4rem,5.4vw,4.15rem)]"
            >
              <span className="block text-white">ABOUT</span>
              <span className="block text-[#9DFF3F] drop-shadow-[0_0_22px_rgba(157,255,63,0.22)]">
                {profile.brandName}
              </span>
            </h2>
            <ExpandingGoldLine className="w-24" delay={0.14} tone="blue" />
          </div>

          <div className="max-w-sm lg:text-right">
            <RevealHeading
              text={settings.about.sectionHeading}
              highlightWords={['digital', 'craft']}
              highlightTone="blue"
              revealStyle="word-mask"
              delay={0.08}
              className="font-display text-base sm:text-lg font-medium tracking-tight text-[#A1A1A1] text-balance"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Floating Profile TiltCard (Desktop) */}
          <motion.div
            style={{ y: isDesktopPointer && !shouldReduceMotion ? cardParallaxY : 0 }}
            className="lg:col-span-5 lg:sticky lg:top-24 space-y-6"
          >
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 22, scale: 0.98, filter: 'blur(4px)' }
              }
              animate={
                revealed ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' } : undefined
              }
              transition={{ duration: 0.54, delay: 0.2, ease: CINEMATIC_EASE }}
            >
              <TiltCard
                tiltMax={2.5}
                showLightSweep
                spotlightTone="blue"
                className="group rounded-2xl bg-[#0B0B0D]/95 border border-white/[0.08] p-6 sm:p-7 space-y-6 overflow-hidden transition-all duration-300 hover:border-[#9DFF3F]/50 hover:shadow-[0_24px_58px_-18px_rgba(157,255,63,0.24)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9DFF3F]/60 to-transparent pointer-events-none"
                />

                <div className="relative z-10 flex items-center gap-4">
                  <ImageReveal
                    variant="clip-bottom"
                    delay={0.24}
                    className="relative w-24 h-28 rounded-xl overflow-hidden border border-[#9DFF3F]/30 shrink-0 bg-[#08080A] shadow-[0_0_24px_rgba(157,255,63,0.14)]"
                  >
                    <MediaFrame
                      src={profile.portraitUrl}
                      alt={profile.brandName}
                      className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#08080A]/70 via-transparent to-[#9DFF3F]/10 pointer-events-none"
                    />
                  </ImageReveal>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-bold text-white truncate">
                      <LetterMaskReveal
                        text={profile.brandName}
                        staggerPattern="center-out"
                        delay={0.16}
                        hoverAccent
                      />
                    </h3>
                    <p className="text-sm text-[#9DFF3F] mt-0.5 truncate">
                      <TypewriterText text={profile.heroSubtitle} delay={0.22} charSpeedMs={26} />
                    </p>
                    <p className="text-xs text-[#A1A1A1] mt-1 truncate">
                      {profile.location}
                    </p>
                  </div>
                </div>

                {/* Animated Mini Statistics Strip */}
                <div className="relative z-10 grid grid-cols-3 gap-3 py-4 border-y border-white/[0.08]">
                  {miniMetrics.map((metric, idx) => (
                    <div key={metric.label} className="space-y-0.5">
                      <p className="font-display text-base sm:text-lg font-bold text-white tabular-nums">
                        <AboutStatCounter
                          rawValue={metric.value}
                          active={revealed}
                          delayMs={380 + idx * 90}
                        />
                      </p>
                      <p className="text-[11px] text-[#A1A1A1]">{metric.label}</p>
                    </div>
                  ))}
                </div>

                <div className="relative z-10 space-y-3">
                  <p className="text-xs font-medium text-[#A1A1A1]">
                    Core Personal Strengths
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-white">
                    {profile.personalSkills.map((item, idx) => (
                      <motion.div
                        key={`${item}-${idx}`}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={revealed ? { opacity: 1, y: 0 } : undefined}
                        transition={{
                          duration: 0.36,
                          delay: 0.42 + idx * 0.045,
                          ease: CINEMATIC_EASE,
                        }}
                        className="flex items-baseline gap-2 min-w-0"
                      >
                        <span className="font-mono-tabular text-xs text-[#9DFF3F] shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate">
                          <ScrambleText
                            text={item}
                            delay={0.4 + idx * 0.04}
                            durationMs={520}
                            replayOnHover
                          />
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4 text-xs text-[#A1A1A1]">
                  <span>Status</span>
                  <span className="text-[#9DFF3F] font-medium">{profile.availability}</span>
                </div>
              </TiltCard>
            </motion.div>
          </motion.div>

          {/* Editorial Bio + Staggered About Me / My Interests / My Goal Cards */}
          <motion.div
            style={{ y: isDesktopPointer && !shouldReduceMotion ? copyParallaxY : 0 }}
            className="lg:col-span-7 space-y-8"
          >
            <LineByLineReveal
              text={profile.aboutIntro}
              delay={0.28}
              stagger={0.08}
              className="space-y-1.5"
              lineClassName="text-base sm:text-lg text-[#A1A1A1] leading-relaxed tracking-[0.01em]"
            />

            <div className="grid grid-cols-1 gap-4">
              {detailRows.map((row, index) => (
                <motion.div
                  key={row.title}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 22, filter: 'blur(3px)' }
                  }
                  animate={
                    revealed ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined
                  }
                  transition={{
                    duration: 0.48,
                    delay: 0.14 + index * 0.09,
                    ease: CINEMATIC_EASE,
                  }}
                >
                  <TiltCard
                    tiltMax={1.6}
                    hoverY={-3}
                    hoverScale={1.005}
                    showLightSweep
                    spotlightTone="subtle"
                    className="group rounded-2xl bg-[#0B0B0D]/95 border border-white/[0.08] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 hover:border-[#9DFF3F]/45 hover:shadow-[0_18px_46px_-18px_rgba(157,255,63,0.2)] transition-all duration-300"
                  >
                    <h3 className="relative z-10 sm:col-span-4 font-display text-base font-semibold text-white group-hover:text-[#9DFF3F] transition-colors">
                      <LetterSlideReveal
                        text={row.title}
                        slideDirection="alternating"
                        delay={0.14 + index * 0.08}
                        stagger={0.022}
                      />
                    </h3>
                    <LineByLineReveal
                      text={row.body}
                      delay={0.18 + index * 0.08}
                      stagger={0.075}
                      className="relative z-10 sm:col-span-8"
                      lineClassName="text-sm sm:text-base text-[#A1A1A1] leading-relaxed"
                    />
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
