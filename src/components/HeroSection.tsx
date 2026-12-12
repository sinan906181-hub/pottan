import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ElectricButton,
  ScrollVelocityRibbon,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';
import { TypewriterCycle } from './motion/TextAnimations';

const HERO_SAHAL_PORTRAIT = '/assets/aistudio/image__5__a3c04089.png';

const MARQUEE_ITEMS = [
  'UI/UX Systems',
  'Web Design',
  'Motion Graphics',
  'Video Editing',
  'Graphic Design',
  'Poster Key Art',
  'Thumbnail Direction',
];

const HERO_STATEMENT_LINE_1 = 'I BUILD.';
const HERO_STATEMENT_LINE_2 = 'I CREATE.';
const HERO_STATEMENT_LINE_3 = 'I KEEP LEARNING.';

function AnimatedStatValue({
  rawValue,
  active,
  delayMs = 0,
  className = '',
}: {
  rawValue: string;
  active: boolean;
  delayMs?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const match = rawValue.trim().match(/^(\d+)(.*)$/);
  const targetNumber = match ? Number.parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';

  const hasAnimatedRef = useRef(false);
  const [displayNum, setDisplayNum] = useState<number>(() =>
    shouldReduceMotion || targetNumber === null ? (targetNumber ?? 0) : 0,
  );

  useEffect(() => {
    if (targetNumber === null || !active || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    if (shouldReduceMotion) {
      setDisplayNum(targetNumber);
      return;
    }

    let rafId = 0;
    const duration = 950;
    const timeoutId = window.setTimeout(() => {
      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayNum(Math.round(eased * targetNumber));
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
  }, [active, targetNumber, delayMs, shouldReduceMotion]);

  if (targetNumber === null) {
    return <p className={className}>{rawValue}</p>;
  }

  return (
    <p className={className}>
      {displayNum}
      {suffix}
    </p>
  );
}

export function HeroSection({ introReady = true }: { introReady?: boolean }) {
  const { profile, settings } = usePortfolio();
  const isDesktopPointer = useIsDesktopPointer();
  const shouldReduceMotion = useReducedMotion();
  const parallaxEnabled =
    !shouldReduceMotion && settings.animations.enableParallax;

  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const statsRevealed = useSafeViewportReveal(statsRef, { threshold: 0.05 });

  const [typographyHovered, setTypographyHovered] = useState(false);
  const [reentryCount, setReentryCount] = useState(0);

  // Subtle mouse-reactive ambient edge glow (desktop pointer only)
  const pointerX = useMotionValue(72);
  const pointerY = useMotionValue(42);
  const smoothPointerX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 120, damping: 24 });
  const edgeAmbientGlow = useMotionTemplate`radial-gradient(460px circle at ${smoothPointerX}% ${smoothPointerY}%, rgba(157, 255, 63, 0.09), transparent 68%)`;

  useEffect(() => {
    const handleHeroReentry = () => {
      setReentryCount((c) => c + 1);
    };
    window.addEventListener('sahal:hero-reentry', handleHeroReentry);
    return () => window.removeEventListener('sahal:hero-reentry', handleHeroReentry);
  }, []);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    pointerX.set(px);
    pointerY.set(py);
  };

  // Scroll-linked typography interaction: upward drift, slight scale reduction, subtle opacity fade
  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start start', 'end start'],
  });
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const textScrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const textScrollOpacity = useTransform(scrollYProgress, [0, 0.78, 1], [1, 0.84, 0.38]);
  const photoParallaxY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const portraitSrc = profile.portraitUrl || HERO_SAHAL_PORTRAIT;
  const statsItems = [
    { value: profile.statsYears, label: 'Digital Craft Experience', highlight: false },
    { value: profile.statsProjects, label: 'Creative Projects Shipped', highlight: false },
    { value: profile.statsClients, label: 'Creators & Brands Served', highlight: false },
    { value: 'Multi-Discipline', label: 'Video · Design · Posters · Web', highlight: true },
  ];

  const line1Chars = Array.from(HERO_STATEMENT_LINE_1);
  const line2Chars = Array.from(HERO_STATEMENT_LINE_2);
  const line3Chars = Array.from(HERO_STATEMENT_LINE_3);

  const canAnimateHero = introReady || Boolean(shouldReduceMotion);

  return (
    <section
      id="top"
      className="relative pt-6 pb-12 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-20 overflow-hidden bg-[#050505]"
    >
      <div ref={heroContainerRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Clean Deep Black Stage (#050505) — Zero background graphics behind typography */}
        <motion.div
          key={`hero-stage-${reentryCount}`}
          onMouseMove={handleStageMouseMove}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={canAnimateHero ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
          className="relative w-full min-h-[540px] lg:min-h-[620px] rounded-3xl overflow-hidden border border-white/[0.08] bg-[#050505]"
        >
          {/* Subtle Mouse-Reactive Perimeter Ambient Glow (right-weighted away from typography) */}
          {isDesktopPointer && !shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              style={{ background: edgeAmbientGlow }}
              className="pointer-events-none absolute inset-0 z-0 opacity-85"
            />
          )}

          {/* Minimal Floating Corner Hairline Accents (keeps typography backdrop clean #08080A) */}
          {!shouldReduceMotion && (
            <>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -5, 0], opacity: [0.4, 0.85, 0.4] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none hidden lg:block absolute top-6 right-7 w-2 h-2 rounded-full bg-[#9DFF3F] shadow-[0_0_12px_rgba(157,255,63,0.75)] z-20"
              />
              <motion.span
                aria-hidden="true"
                animate={{ scaleX: [0.7, 1, 0.7], opacity: [0.25, 0.6, 0.25] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none hidden lg:block absolute bottom-6 right-7 w-10 h-[1.5px] rounded-full bg-[#9DFF3F]/65 z-20 origin-right"
              />
            </>
          )}

          {/* Main Left-Aligned Typography + Right-Side Portrait Split */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-14 min-h-[540px] lg:min-h-[620px]">
            {/* LEFT SIDE: Oversized Geometric Heavy Typography Stack */}
            <motion.div
              style={{
                y: parallaxEnabled ? textScrollY : 0,
                scale: parallaxEnabled ? textScrollScale : 1,
                opacity: parallaxEnabled ? textScrollOpacity : 1,
                transformOrigin: 'left center',
              }}
              className="lg:col-span-7 text-left space-y-8 will-change-transform"
            >
              {/* Minimal Identity Kicker */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                animate={canAnimateHero ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.36, delay: 0.06, ease: CINEMATIC_EASE }}
                className="text-xs sm:text-sm font-semibold text-[#A1A1A1] tracking-[0.06em]"
              >
                <span className="text-white">{profile.heroTitle}</span>
                <span aria-hidden="true" className="mx-2 text-[#9DFF3F]">·</span>
                <span>{profile.heroSubtitle}</span>
              </motion.p>

              {/* HERO DISPLAY TYPOGRAPHY: Large, Heavy 800 Weight Condensed Display, Tight Leading, Left Aligned */}
              <h1
                data-cursor="heading"
                aria-label={`${HERO_STATEMENT_LINE_1} ${HERO_STATEMENT_LINE_2} ${HERO_STATEMENT_LINE_3}`}
                onMouseEnter={() => isDesktopPointer && setTypographyHovered(true)}
                onMouseLeave={() => setTypographyHovered(false)}
                className={`font-display font-extrabold uppercase text-left text-[clamp(1.45rem,6.1vw,3.15rem)] sm:text-[clamp(2.1rem,5.4vw,3.3rem)] lg:text-[clamp(2.45rem,4.2vw,4.1rem)] leading-[0.9] select-none transition-[letter-spacing] duration-300 ease-out ${
                  typographyHovered && !shouldReduceMotion ? 'tracking-[-0.025em]' : 'tracking-[-0.04em]'
                }`}
              >
                {/* LINE 1: "I BUILD." — White #FFFFFF, per-letter reveal + upward movement + opacity fade */}
                <span className="block overflow-hidden text-[#FFFFFF]">
                  {line1Chars.map((ch, idx) => (
                    <motion.span
                      key={`l1-${idx}`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 28 }
                      }
                      animate={
                        canAnimateHero
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 28 }
                      }
                      whileHover={
                        isDesktopPointer && !shouldReduceMotion
                          ? { y: -2, color: '#9DFF3F' }
                          : undefined
                      }
                      transition={{
                        duration: 0.42,
                        delay: 0.14 + idx * 0.025,
                        ease: CINEMATIC_EASE,
                      }}
                      className="inline-block transition-colors duration-200 will-change-transform"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </motion.span>
                  ))}
                </span>

                {/* LINE 2: "I CREATE." — White #FFFFFF, staggered letter reveal + blur-to-sharp */}
                <span className="block overflow-hidden mt-1 sm:mt-1.5 text-[#FFFFFF]">
                  {line2Chars.map((ch, idx) => (
                    <motion.span
                      key={`l2-${idx}`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                          : { opacity: 0, y: 22, filter: 'blur(5px)' }
                      }
                      animate={
                        canAnimateHero
                          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                          : { opacity: 0, y: 22, filter: 'blur(5px)' }
                      }
                      whileHover={
                        isDesktopPointer && !shouldReduceMotion
                          ? { y: -2, color: '#9DFF3F' }
                          : undefined
                      }
                      transition={{
                        duration: 0.44,
                        delay: 0.34 + idx * 0.025,
                        ease: CINEMATIC_EASE,
                      }}
                      className="inline-block transition-colors duration-200 will-change-transform"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </motion.span>
                  ))}
                </span>

                {/* LINE 3: "I KEEP LEARNING." — Solid #9DFF3F, char-by-char + blur->sharp + scale + neon glow + final light sweep */}
                <motion.span
                  initial={
                    shouldReduceMotion
                      ? { textShadow: '0 0 12px rgba(157, 255, 63, 0.2)' }
                      : { textShadow: '0 0 0px rgba(157, 255, 63, 0)' }
                  }
                  animate={
                    canAnimateHero
                      ? {
                          textShadow: shouldReduceMotion
                            ? '0 0 12px rgba(157, 255, 63, 0.2)'
                            : [
                                '0 0 0px rgba(157, 255, 63, 0)',
                                '0 0 24px rgba(157, 255, 63, 0.38)',
                                '0 0 12px rgba(157, 255, 63, 0.18)',
                              ],
                        }
                      : { textShadow: '0 0 0px rgba(157, 255, 63, 0)' }
                  }
                  transition={{
                    duration: 1.05,
                    delay: 0.85,
                    times: [0, 0.45, 1],
                    ease: CINEMATIC_EASE,
                  }}
                  className="relative inline-block mt-1 sm:mt-1.5 text-[#9DFF3F] whitespace-nowrap overflow-hidden"
                >
                  {line3Chars.map((ch, idx) => (
                    <motion.span
                      key={`l3-${idx}`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                          : { opacity: 0, y: 12, scale: 1.14, filter: 'blur(7px)' }
                      }
                      animate={
                        canAnimateHero
                          ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                          : { opacity: 0, y: 12, scale: 1.14, filter: 'blur(7px)' }
                      }
                      whileHover={
                        isDesktopPointer && !shouldReduceMotion
                          ? { y: -2.5, scale: 1.03 }
                          : undefined
                      }
                      transition={{
                        duration: 0.42,
                        delay: 0.54 + idx * 0.025,
                        ease: CINEMATIC_EASE,
                      }}
                      className="inline-block will-change-transform"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </motion.span>
                  ))}

                  {/* Final subtle neon-lime light sweep across Line 3 */}
                  {!shouldReduceMotion && canAnimateHero && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-120%', opacity: 0 }}
                      animate={{ x: '130%', opacity: [0, 0.55, 0] }}
                      transition={{ duration: 0.85, delay: 1.05, ease: CINEMATIC_EASE }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-[#B6FF55]/45 to-transparent -skew-x-12 mix-blend-screen"
                    />
                  )}
                </motion.span>
              </h1>

              {/* Concise Studio Intro */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                animate={canAnimateHero ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.42, delay: 0.98, ease: CINEMATIC_EASE }}
                className="text-sm sm:text-base text-[#A1A1A1] leading-relaxed max-w-lg"
              >
                {profile.heroIntro}
              </motion.p>

              {/* Primary & Secondary Actions */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                animate={canAnimateHero ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.42, delay: 1.08, ease: CINEMATIC_EASE }}
                className="flex flex-wrap items-center gap-3.5"
              >
                <ElectricButton
                  href={settings.home.primaryCtaHref}
                  variant="primary"
                  magneticStrength={0.18}
                  className="px-6 py-3.5 text-sm"
                  icon={
                    <ArrowDownRight className="w-4 h-4 text-[#9DFF3F] transition-all duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#08080A]" />
                  }
                >
                  {settings.home.primaryCtaLabel}
                </ElectricButton>

                <ElectricButton
                  href={settings.home.secondaryCtaHref}
                  variant="secondary"
                  magneticStrength={0.18}
                  className="px-6 py-3.5 text-sm"
                  icon={
                    <ArrowUpRight className="w-4 h-4 text-[#A1A1A1] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B6FF55]" />
                  }
                >
                  {settings.home.secondaryCtaLabel}
                </ElectricButton>
              </motion.div>

              {/* Availability & Live Craft Cycle */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                animate={canAnimateHero ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: 0.38, delay: 1.18, ease: CINEMATIC_EASE }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1A1]"
              >
                <span className="text-white font-medium">{profile.availability}</span>
                <span aria-hidden="true" className="text-[#9DFF3F]">·</span>
                <span>{profile.location}</span>
                <span aria-hidden="true" className="text-[#9DFF3F]">·</span>
                <TypewriterCycle
                  phrases={[
                    'Video Editing',
                    'Graphic Design',
                    'Poster Key Art',
                    'Thumbnail Direction',
                    'UI/UX Design',
                    'Web Design',
                  ]}
                  className="text-[#9DFF3F] font-medium"
                />
              </motion.div>
            </motion.div>

            {/* RIGHT SIDE: Preserved SAHAL Portrait on Clean Dark #08080A Stage */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <motion.div
                style={{
                  y: isDesktopPointer && parallaxEnabled ? photoParallaxY : 0,
                }}
                className="relative w-full max-w-[290px] sm:max-w-[335px] lg:max-w-[375px] mx-auto"
              >
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? {
                          opacity: 1,
                          scale: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                          filter: 'blur(0px)',
                        }
                      : {
                          opacity: 0,
                          scale: 1.07,
                          clipPath: 'inset(8% 0% 8% 0%)',
                          filter: 'blur(7px)',
                        }
                  }
                  animate={
                    canAnimateHero
                      ? {
                          opacity: 1,
                          scale: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                          filter: 'blur(0px)',
                        }
                      : {
                          opacity: 0,
                          scale: 1.07,
                          clipPath: 'inset(8% 0% 8% 0%)',
                          filter: 'blur(7px)',
                        }
                  }
                  whileHover={
                    isDesktopPointer && !shouldReduceMotion
                      ? { scale: 1.015 }
                      : undefined
                  }
                  transition={{ duration: 0.72, delay: 0.22, ease: CINEMATIC_EASE }}
                  className="group/portrait relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-[#0B0B0D] border border-white/[0.1] shadow-[0_24px_65px_rgba(0,0,0,0.9),0_0_28px_rgba(157,255,63,0.08)] transition-colors duration-300 hover:border-[#9DFF3F]/50"
                >
                  <MediaFrame
                    src={portraitSrc}
                    alt={`${profile.brandName} — Portrait`}
                    mediaType="image"
                    priority
                    className="w-full h-full object-contain object-bottom transition-transform duration-500 ease-out group-hover/portrait:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08080A]/85 via-[#08080A]/25 to-transparent pointer-events-none"
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* STATS SECTION: Animated horizontal divider lines + staggered cards + single-run count-up */}
        {settings.website.showStatsStrip && (
          <div ref={statsRef} className="relative mt-12 sm:mt-14">
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={statsRevealed ? { scaleX: 1 } : undefined}
              transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
              style={{ transformOrigin: 'left' }}
              className="h-px w-full bg-[#9DFF3F]/[0.24]"
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#9DFF3F]/[0.18]">
              {statsItems.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  animate={statsRevealed ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.08,
                    ease: CINEMATIC_EASE,
                  }}
                  className="group/stat relative py-5 sm:px-6 first:pl-0 last:pr-0 transition-colors duration-300 hover:bg-[#9DFF3F]/[0.03]"
                >
                  <AnimatedStatValue
                    rawValue={stat.value}
                    active={statsRevealed}
                    delayMs={idx * 80}
                    className={`font-display text-2xl sm:text-3xl font-bold tabular-nums transition-all duration-300 group-hover/stat:drop-shadow-[0_0_14px_rgba(157,255,63,0.35)] ${
                      stat.highlight
                        ? 'text-[#9DFF3F]'
                        : 'text-white group-hover/stat:text-[#B6FF55]'
                    }`}
                  />
                  <p className="text-xs sm:text-sm text-[#A1A1A1] mt-1">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={statsRevealed ? { scaleX: 1 } : undefined}
              transition={{ duration: 0.65, delay: 0.12, ease: CINEMATIC_EASE }}
              style={{ transformOrigin: 'right' }}
              className="h-px w-full bg-[#9DFF3F]/[0.24]"
            />
          </div>
        )}

        {/* SCROLL INDICATOR */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={canAnimateHero ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ delay: 1.2, duration: 0.45, ease: CINEMATIC_EASE }}
          className="mt-8 flex justify-center"
        >
          <a
            href="#about"
            onClick={(e) => {
              const target = document.getElementById('about');
              if (!target) return;
              e.preventDefault();
              if (window.__lenisScrollTo && !shouldReduceMotion) {
                window.__lenisScrollTo(target);
              } else {
                target.scrollIntoView({
                  behavior: shouldReduceMotion ? 'auto' : 'smooth',
                  block: 'start',
                });
              }
              window.history.replaceState(null, '', '#about');
            }}
            className="group inline-flex flex-col items-center gap-2 text-xs font-medium text-[#A1A1A1] hover:text-white transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <span>Scroll to explore</span>
              <motion.span
                animate={shouldReduceMotion ? undefined : { y: [0, 3.5, 0] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-3.5 h-3.5 text-[#9DFF3F]" />
              </motion.span>
            </span>
            <span className="relative w-12 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.span
                animate={shouldReduceMotion ? undefined : { x: ['-100%', '100%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55]"
              />
            </span>
          </a>
        </motion.div>
      </div>

      {/* BOTTOM VELOCITY-REACTIVE MARQUEE (Pauses on Hover) */}
      {settings.website.showMarquee && (
        <div
          className="mt-10 border-b border-[#9DFF3F]/[0.18] pb-4 overflow-hidden select-none group/marquee marquee-pause-hover"
          aria-hidden="true"
        >
          <ScrollVelocityRibbon
            items={MARQUEE_ITEMS}
            className="text-xs font-medium tracking-[0.18em] text-[#A1A1A1]/80 group-hover/marquee:text-white transition-colors duration-300"
          />
        </div>
      )}
    </section>
  );
}
