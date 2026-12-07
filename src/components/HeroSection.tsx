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
  MagneticWrapper,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';

const HERO_SAHAL_PORTRAIT = '/assets/aistudio/image__5__a3c04089.png';

const HERO_PARTICLES = [
  { id: 1, left: '14%', top: '22%', size: 3, duration: 9, delay: 0.3, tone: 'purple' },
  { id: 2, left: '48%', top: '68%', size: 2.5, duration: 10.5, delay: 0.8, tone: 'softPurple' },
  { id: 3, left: '75%', top: '20%', size: 2, duration: 11.5, delay: 1.4, tone: 'gold' },
  { id: 4, left: '88%', top: '64%', size: 3, duration: 9.8, delay: 0.6, tone: 'brightPurple' },
];

const HERO_PARTICLE_COLORS: Record<string, string> = {
  purple: 'bg-[#8B5CF6]/60 shadow-[0_0_10px_rgba(139,92,246,0.7)]',
  brightPurple: 'bg-[#A855F7]/55 shadow-[0_0_10px_rgba(168,85,247,0.65)]',
  softPurple: 'bg-[#C084FC]/50 shadow-[0_0_10px_rgba(192,132,252,0.55)]',
  gold: 'bg-[#D4AF37]/55 shadow-[0_0_10px_rgba(212,175,55,0.6)]',
};

const MARQUEE_ITEMS = [
  'Video Editing',
  'Graphic Design',
  'Poster Key Art',
  'Thumbnail Direction',
  'UI/UX Systems',
  'Web Design',
  'Motion Graphics',
];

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

  const [displayNum, setDisplayNum] = useState<number>(() =>
    shouldReduceMotion || targetNumber === null ? (targetNumber ?? 0) : 0,
  );

  useEffect(() => {
    if (targetNumber === null || !active) return;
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

export function HeroSection() {
  const { profile, settings } = usePortfolio();
  const isDesktopPointer = useIsDesktopPointer();
  const shouldReduceMotion = useReducedMotion();
  const parallaxEnabled =
    isDesktopPointer && !shouldReduceMotion && settings.animations.enableParallax;

  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const statsRevealed = useSafeViewportReveal(statsRef, { threshold: 0.05 });

  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, 22]);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const photoParallaxY = useTransform(scrollYProgress, [0, 1], [0, 14]);

  // Desktop-only subtle cursor interaction
  const mouseNormX = useMotionValue(0);
  const mouseNormY = useMotionValue(0);
  const cursorPxX = useMotionValue(50);
  const cursorPxY = useMotionValue(50);

  const smoothNormX = useSpring(mouseNormX, { stiffness: 100, damping: 24 });
  const smoothNormY = useSpring(mouseNormY, { stiffness: 100, damping: 24 });
  const smoothCursorX = useSpring(cursorPxX, { stiffness: 140, damping: 26 });
  const smoothCursorY = useSpring(cursorPxY, { stiffness: 140, damping: 26 });

  const cursorGlow = useMotionTemplate`radial-gradient(380px circle at ${smoothCursorX}% ${smoothCursorY}%, rgba(139, 92, 246, 0.14), rgba(168, 85, 247, 0.05) 45%, transparent 72%)`;

  const orbMouseX = useTransform(smoothNormX, [-0.5, 0.5], [-5, 5]);
  const orbMouseY = useTransform(smoothNormY, [-0.5, 0.5], [-4, 4]);
  const bgImageMouseX = useTransform(smoothNormX, [-0.5, 0.5], [-4, 4]);
  const bgImageMouseY = useTransform(smoothNormY, [-0.5, 0.5], [-3, 3]);
  const photoMouseX = useTransform(smoothNormX, [-0.5, 0.5], [5, -5]);
  const photoMouseY = useTransform(smoothNormY, [-0.5, 0.5], [4, -4]);

  const photoTiltX = useMotionValue(0);
  const photoTiltY = useMotionValue(0);
  const smoothPhotoTiltX = useSpring(photoTiltX, { stiffness: 180, damping: 24 });
  const smoothPhotoTiltY = useSpring(photoTiltY, { stiffness: 180, damping: 24 });

  const [cursorInsideHero, setCursorInsideHero] = useState(false);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseNormX.set(px - 0.5);
    mouseNormY.set(py - 0.5);
    cursorPxX.set(px * 100);
    cursorPxY.set(py * 100);
    if (!cursorInsideHero) setCursorInsideHero(true);
  };

  const handleHeroMouseLeave = () => {
    mouseNormX.set(0);
    mouseNormY.set(0);
    setCursorInsideHero(false);
  };

  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    photoTiltX.set(Math.max(-2, Math.min(2, (0.5 - py) * 4)));
    photoTiltY.set(Math.max(-2, Math.min(2, (px - 0.5) * 4)));
  };

  const handlePhotoMouseLeave = () => {
    photoTiltX.set(0);
    photoTiltY.set(0);
  };

  const portraitSrc = profile.portraitUrl || HERO_SAHAL_PORTRAIT;
  const statsItems = [
    { value: profile.statsYears, label: 'Digital Craft Experience', highlight: false },
    { value: profile.statsProjects, label: 'Creative Projects Shipped', highlight: false },
    { value: profile.statsClients, label: 'Creators & Brands Served', highlight: false },
    { value: 'Multi-Discipline', label: 'Video · Design · Posters · Web', highlight: true },
  ];

  // Subtle gold/purple accent on the closing phrase of tagline while keeping exact copy
  const taglineParts = profile.tagline.split('Powerful Results.');
  const hasPowerfulResults = taglineParts.length === 2;

  return (
    <section
      id="top"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative pt-6 pb-12 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-20 overflow-hidden bg-[#050507]"
    >
      {/* 0.2s Subtle Electric Purple & Luxury Gold Ambient Orbs */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { opacity: 0.7 } : { opacity: 0 }}
        animate={
          shouldReduceMotion
            ? { opacity: 0.7 }
            : {
                opacity: 1,
                x: [0, 8, -4, 0],
                y: [0, -6, 4, 0],
              }
        }
        transition={{
          opacity: { duration: 0.7, delay: 0.2, ease: CINEMATIC_EASE },
          x: { duration: 24, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 24, repeat: Infinity, ease: 'easeInOut' },
        }}
        style={{
          y: parallaxEnabled ? bgParallaxY : 0,
        }}
        className="hidden sm:block absolute top-4 right-[8%] w-[380px] h-[380px] rounded-full bg-gradient-to-tr from-[#8B5CF6]/18 via-[#A855F7]/12 to-[#C084FC]/8 blur-[95px] pointer-events-none"
      />
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { opacity: 0.6 } : { opacity: 0 }}
        animate={
          shouldReduceMotion
            ? { opacity: 0.6 }
            : {
                opacity: 1,
                x: [0, -6, 4, 0],
                y: [0, 5, -5, 0],
              }
        }
        transition={{
          opacity: { duration: 0.75, delay: 0.2, ease: CINEMATIC_EASE },
          x: { duration: 26, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 26, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute bottom-24 left-[6%] w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-gradient-to-tr from-[#D4AF37]/[0.07] via-[#8B5CF6]/[0.08] to-transparent blur-[70px] sm:blur-[95px] pointer-events-none"
      />

      <div ref={heroContainerRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* 0.0s Hero Container Fades In Smoothly */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0, ease: CINEMATIC_EASE }}
          className="relative w-full min-h-[540px] lg:min-h-[630px] rounded-3xl overflow-hidden border border-[#8B5CF6]/25 bg-[#0A0A0F] shadow-[0_32px_100px_rgba(0,0,0,0.92),0_0_80px_rgba(139,92,246,0.16)]"
        >
          {/* Top Subtle Purple & Gold Edge Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#8B5CF6]/60 via-[#A855F7]/50 to-[#D4AF37]/50 z-20"
          />

          {/* Desktop-only subtle cursor-follow purple glow inside Hero */}
          {isDesktopPointer && !shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              style={{ background: cursorGlow }}
              animate={{ opacity: cursorInsideHero ? 1 : 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 z-10"
            />
          )}

          {/* 0.0s Hero Atmospheric Backdrop */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0.65 } : { opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ duration: 0.7, delay: 0, ease: 'easeOut' }}
            style={{
              x: isDesktopPointer && !shouldReduceMotion ? bgImageMouseX : 0,
              y: isDesktopPointer && !shouldReduceMotion ? bgImageMouseY : 0,
            }}
            className="absolute inset-0 w-full h-full scale-[1.03] pointer-events-none"
          >
            <MediaFrame
              src={settings.images.heroBackdropUrl}
              alt=""
              mediaType="image"
              priority
              className="w-full h-full object-cover object-center"
            />
          </motion.div>

          {/* 0.2s Restrained Interior Ambient Gradient Orbs (Purple behind text & photo, subtle Gold near CTA) */}
          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, x: [0, 6, -4, 0], y: [0, -5, 4, 0] }
            }
            transition={{
              opacity: { duration: 0.75, delay: 0.2, ease: CINEMATIC_EASE },
              x: { duration: 22, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 22, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              x: isDesktopPointer && !shouldReduceMotion ? orbMouseX : 0,
              y: isDesktopPointer && !shouldReduceMotion ? orbMouseY : 0,
            }}
            className="absolute top-[14%] left-[6%] w-56 sm:w-80 h-56 sm:h-80 rounded-full bg-gradient-to-br from-[#8B5CF6]/18 via-[#A855F7]/10 to-transparent blur-[60px] sm:blur-[90px] pointer-events-none"
          />

          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, x: [0, -6, 5, 0], y: [0, 5, -4, 0] }
            }
            transition={{
              opacity: { duration: 0.8, delay: 0.2, ease: CINEMATIC_EASE },
              x: { duration: 25, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 25, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="hidden sm:block absolute bottom-[14%] left-[18%] w-52 h-40 rounded-full bg-gradient-to-tr from-[#D4AF37]/12 via-[#8B5CF6]/8 to-transparent blur-[70px] pointer-events-none"
          />

          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, x: [0, 5, -5, 0], y: [0, -4, 5, 0] }
            }
            transition={{
              opacity: { duration: 0.8, delay: 0.2, ease: CINEMATIC_EASE },
              x: { duration: 24, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 24, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="absolute top-[18%] right-[10%] w-52 sm:w-80 h-52 sm:h-80 rounded-full bg-gradient-to-tr from-[#8B5CF6]/20 via-[#A855F7]/12 to-[#C084FC]/10 blur-[65px] sm:blur-[95px] pointer-events-none"
          />

          {/* Subtle Decorative Purple-to-Gold Light Arc (Desktop only) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 700"
            fill="none"
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none opacity-45"
          >
            <motion.path
              d="M 480 680 Q 740 420 1180 180"
              stroke="url(#heroLuxuryArc1)"
              strokeWidth="1.25"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0.3, 0.72, 0.3] }}
              transition={{ duration: 8, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            />
            <defs>
              <linearGradient id="heroLuxuryArc1" x1="480" y1="680" x2="1180" y2="180" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8B5CF6" stopOpacity="0" />
                <stop offset="0.38" stopColor="#A855F7" stopOpacity="0.75" />
                <stop offset="0.72" stopColor="#C084FC" stopOpacity="0.75" />
                <stop offset="1" stopColor="#D4AF37" stopOpacity="0.5" />
              </linearGradient>
            </defs>
          </svg>

          {/* Subtle Floating Purple & Gold Particles */}
          {settings.animations.enableAmbientParticles && !shouldReduceMotion && (
            <div aria-hidden="true" className="hidden sm:block absolute inset-0 pointer-events-none overflow-hidden">
              {HERO_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  className={`absolute rounded-full ${HERO_PARTICLE_COLORS[p.tone]}`}
                  style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                  animate={{ y: [0, -14, 0], opacity: [0.18, 0.62, 0.18] }}
                  transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
            </div>
          )}

          {/* Deep Dark Vignette Scrims Keeping Left Copy High-Contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#050507]/96 via-[#050507]/76 to-[#0A0A0F]/34 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/55 pointer-events-none"
          />

          {/* Main Split Container */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-10 min-h-[540px] lg:min-h-[630px]">
            {/* LEFT SIDE: Sequenced Typography & Buttons */}
            <motion.div
              style={{
                y: parallaxEnabled ? textParallaxY : 0,
              }}
              className="lg:col-span-6 space-y-6"
            >
              {/* 0.5s → Gold Kicker Label */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.5, ease: CINEMATIC_EASE }}
                className="text-xs sm:text-sm font-semibold text-[#D4AF37] tracking-wide drop-shadow-[0_0_16px_rgba(212,175,55,0.28)]"
              >
                {profile.heroSubtitle}
              </motion.p>

              <div className="space-y-4">
                {/* 0.7s → "SAHAL" Premium Reveal */}
                <motion.h1
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                      : { opacity: 0, y: 35, filter: 'blur(8px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.55, delay: 0.7, ease: CINEMATIC_EASE }}
                  className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.02] text-balance drop-shadow-[0_6px_30px_rgba(139,92,246,0.28)]"
                >
                  {profile.heroTitle}
                </motion.h1>

                {/* 0.9s → Main Tagline with Subtle Gold Highlight */}
                <motion.p
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                      : { opacity: 0, y: 16, filter: 'blur(4px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.48, delay: 0.9, ease: CINEMATIC_EASE }}
                  className="font-display text-xl sm:text-2xl lg:text-[1.72rem] font-medium text-white/95 leading-snug text-balance max-w-xl"
                >
                  {hasPowerfulResults ? (
                    <>
                      {taglineParts[0]}
                      <span className="bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] bg-clip-text text-transparent">
                        Powerful Results.
                      </span>
                      {taglineParts[1]}
                    </>
                  ) : (
                    profile.tagline
                  )}
                </motion.p>
              </div>

              {/* 1.1s → Description */}
              <motion.p
                initial={
                  shouldReduceMotion
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 14, filter: 'blur(3px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.45, delay: 1.1, ease: CINEMATIC_EASE }}
                className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-lg tracking-[0.01em]"
              >
                {profile.heroIntro}
              </motion.p>

              {/* 1.3s → Primary Purple Gradient CTA & Secondary Glass CTA */}
              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 1.3, ease: CINEMATIC_EASE }}
                >
                  <MagneticWrapper strength={0.18}>
                    <motion.a
                      href={settings.home.primaryCtaHref}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97, y: 0 }}
                      transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
                      className="btn-light-sweep group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 shadow-[0_8px_28px_-4px_rgba(139,92,246,0.46),0_0_16px_rgba(212,175,55,0.16)] hover:shadow-[0_14px_36px_-4px_rgba(168,85,247,0.62),0_0_20px_rgba(212,175,55,0.28)] focus-visible:outline-2 focus-visible:outline-[#D4AF37] transition-all duration-200 whitespace-nowrap shrink-0"
                    >
                      {settings.home.primaryCtaLabel}
                      <ArrowDownRight className="w-4 h-4 text-[#F5D76E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                    </motion.a>
                  </MagneticWrapper>
                </motion.div>

                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 1.38, ease: CINEMATIC_EASE }}
                >
                  <MagneticWrapper strength={0.18}>
                    <motion.a
                      href={settings.home.secondaryCtaHref}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97, y: 0 }}
                      transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
                      className="btn-light-sweep group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-[#0A0A0F]/75 backdrop-blur-md border border-[#8B5CF6]/45 text-white hover:bg-[#8B5CF6]/15 hover:border-[#D4AF37]/65 hover:shadow-[0_10px_28px_-6px_rgba(139,92,246,0.38)] focus-visible:outline-2 focus-visible:outline-[#D4AF37] transition-all duration-200 whitespace-nowrap shrink-0"
                    >
                      {settings.home.secondaryCtaLabel}
                      <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5D76E]" />
                    </motion.a>
                  </MagneticWrapper>
                </motion.div>
              </div>

              {/* 1.5s → Availability Text */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 1.5, ease: CINEMATIC_EASE }}
                className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]"
              >
                <span className="text-white font-medium">{profile.availability}</span>
                <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                <span>{profile.location}</span>
              </motion.div>
            </motion.div>

            {/* RIGHT SIDE: Main Visual Focus — Preserved SAHAL Portrait with Purple Rim + Gold Highlights */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <motion.div
                style={{
                  y: parallaxEnabled ? photoParallaxY : 0,
                }}
                className="relative w-full max-w-[290px] sm:max-w-[340px] lg:max-w-[390px] xl:max-w-[410px] mx-auto"
              >
                {/* 0.2s Purple Rim Glow Behind Photo */}
                <motion.div
                  aria-hidden="true"
                  initial={shouldReduceMotion ? { opacity: 0.45 } : { opacity: 0 }}
                  animate={
                    shouldReduceMotion
                      ? { opacity: 0.45 }
                      : {
                          opacity: [0.35, 0.58, 0.4, 0.35],
                          x: [-6, 8, -4, -6],
                          y: [-5, 6, 4, -5],
                        }
                  }
                  transition={{
                    opacity: { duration: 0.8, delay: 0.2 },
                    x: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                    y: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[#8B5CF6]/28 via-[#A855F7]/20 to-[#C084FC]/10 blur-[26px] sm:blur-[52px] pointer-events-none"
                />

                {/* Subtle Luxury Gold Rim Highlight */}
                <motion.div
                  aria-hidden="true"
                  initial={shouldReduceMotion ? { opacity: 0.4 } : { opacity: 0 }}
                  animate={
                    shouldReduceMotion
                      ? { opacity: 0.4 }
                      : { opacity: [0.28, 0.48, 0.28], x: [0, -5, 3, 0], y: [0, 4, -3, 0] }
                  }
                  transition={{
                    opacity: { duration: 0.9, delay: 0.25 },
                    x: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
                    y: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="hidden sm:block absolute top-4 right-0 w-28 h-28 rounded-full bg-[#D4AF37]/16 blur-[40px] pointer-events-none"
                />

                {/* Desktop Hover 3D Tilt (Max 2 deg) & 1.03x Scale */}
                <motion.div
                  onMouseMove={handlePhotoMouseMove}
                  onMouseLeave={handlePhotoMouseLeave}
                  style={{
                    x: isDesktopPointer && !shouldReduceMotion ? photoMouseX : 0,
                    y: isDesktopPointer && !shouldReduceMotion ? photoMouseY : 0,
                    rotateX: isDesktopPointer && !shouldReduceMotion ? smoothPhotoTiltX : 0,
                    rotateY: isDesktopPointer && !shouldReduceMotion ? smoothPhotoTiltY : 0,
                    transformPerspective: 1000,
                  }}
                  whileHover={
                    isDesktopPointer && !shouldReduceMotion ? { scale: 1.03 } : undefined
                  }
                  transition={{ duration: 0.36, ease: CINEMATIC_EASE }}
                  className="group/photo relative cursor-default"
                >
                  {/* Subtle Post-Entrance Floating Effect */}
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -4, 0, 4, 0] }}
                    transition={{
                      duration: 8.5,
                      delay: 1.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="relative"
                  >
                    {/* Rounded Photo Frame with Purple/Gold Border & Traveling Light */}
                    <div className="relative rounded-3xl p-[1px] overflow-hidden bg-gradient-to-br from-[#8B5CF6]/55 via-[#A855F7]/25 to-[#D4AF37]/45 shadow-[0_22px_55px_rgba(0,0,0,0.88),0_0_24px_rgba(139,92,246,0.2)] sm:shadow-[0_24px_65px_rgba(0,0,0,0.9),0_0_36px_rgba(139,92,246,0.26)] group-hover/photo:from-[#A855F7]/80 group-hover/photo:via-[#8B5CF6]/45 group-hover/photo:to-[#F5D76E]/60 group-hover/photo:shadow-[0_28px_72px_rgba(0,0,0,0.92),0_0_48px_rgba(168,85,247,0.4)] transition-all duration-500">
                      {!shouldReduceMotion && (
                        <motion.div
                          aria-hidden="true"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                          style={{
                            background:
                              'conic-gradient(from 0deg, transparent 0deg, rgba(168,85,247,0.48) 45deg, rgba(212,175,55,0.4) 85deg, transparent 130deg, transparent 360deg)',
                          }}
                          className="pointer-events-none absolute -inset-1/2 opacity-50 group-hover/photo:opacity-85 transition-opacity duration-500"
                        />
                      )}

                      {/* 0.3s → Sahal Photo Entrance */}
                      <motion.div
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
                            : {
                                opacity: 0,
                                scale: 1.06,
                                y: 18,
                                filter: 'blur(6px)',
                              }
                        }
                        animate={{
                          opacity: 1,
                          scale: 1,
                          y: 0,
                          filter: 'blur(0px)',
                        }}
                        transition={{ duration: 0.85, delay: 0.3, ease: CINEMATIC_EASE }}
                        className="relative aspect-[3/4] w-full rounded-[calc(1.5rem-1px)] overflow-hidden bg-[#0A0A0F] ring-1 ring-inset ring-white/10"
                      >
                        <div className="w-full h-full">
                          <MediaFrame
                            src={portraitSrc}
                            alt={`${profile.brandName} — Portrait`}
                            mediaType="image"
                            priority
                            className="w-full h-full object-contain object-bottom"
                          />
                        </div>

                        {/* Occasional Subtle Gradient Light Sweep */}
                        {!shouldReduceMotion && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 overflow-hidden"
                          >
                            <div className="animate-sheen-sweep absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/[0.06] via-[#C084FC]/[0.06] to-transparent -skew-x-12 opacity-45 group-hover/photo:opacity-80 transition-opacity duration-300" />
                          </div>
                        )}

                        {/* Subtle Bottom Vignette blending into dark studio */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A0A0F]/75 via-[#0A0A0F]/20 to-transparent pointer-events-none"
                        />
                      </motion.div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* 8. STATS SECTION: Viewport-triggered Count-Up + Luxury Gold Highlights */}
        {settings.website.showStatsStrip && (
          <div
            ref={statsRef}
            className="mt-12 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 border-y border-white/[0.08] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]"
          >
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
                className="py-5 sm:px-6 first:pl-0 last:pr-0"
              >
                <AnimatedStatValue
                  rawValue={stat.value}
                  active={statsRevealed}
                  delayMs={idx * 80}
                  className={`font-display text-2xl sm:text-3xl font-bold tabular-nums ${
                    stat.highlight ? 'text-[#D4AF37]' : 'text-white'
                  }`}
                />
                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {/* 9. SCROLL INDICATOR */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.45, duration: 0.45, ease: CINEMATIC_EASE }}
          className="mt-8 flex justify-center"
        >
          <a
            href="#about"
            className="group inline-flex flex-col items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <span>Scroll to explore</span>
              <motion.span
                animate={shouldReduceMotion ? undefined : { y: [0, 3.5, 0] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-3.5 h-3.5 text-[#D4AF37]" />
              </motion.span>
            </span>
            <span className="relative w-12 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.span
                animate={shouldReduceMotion ? undefined : { x: ['-100%', '100%'] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D4AF37]"
              />
            </span>
          </a>
        </motion.div>
      </div>

      {/* 10. BOTTOM MARQUEE */}
      {settings.website.showMarquee && (
        <div
          className="mt-10 border-b border-white/[0.08] pb-4 overflow-hidden select-none group/marquee"
          aria-hidden="true"
        >
          <div className="animate-marquee text-xs font-medium tracking-[0.18em] text-[#A1A1AA]/70 group-hover/marquee:text-white/95 transition-colors duration-300">
            {[0, 1].map((dupIdx) => (
              <div key={dupIdx} className="flex items-center shrink-0">
                {MARQUEE_ITEMS.map((item) => (
                  <React.Fragment key={`${dupIdx}-${item}`}>
                    <span className="mx-6 whitespace-nowrap">{item}</span>
                    <span className="text-[#D4AF37]">·</span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
