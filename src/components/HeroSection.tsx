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
  { id: 1, left: '14%', top: '22%', size: 3, duration: 9, delay: 0.3, tone: 'violet' },
  { id: 2, left: '48%', top: '68%', size: 2.5, duration: 10.5, delay: 0.8, tone: 'cyan' },
  { id: 3, left: '75%', top: '20%', size: 2, duration: 11.5, delay: 1.4, tone: 'gold' },
  { id: 4, left: '88%', top: '64%', size: 3, duration: 9.8, delay: 0.6, tone: 'pink' },
];

const HERO_PARTICLE_COLORS: Record<string, string> = {
  violet: 'bg-[#8B5CF6]/55 shadow-[0_0_10px_rgba(139,92,246,0.65)]',
  cyan: 'bg-[#06B6D4]/50 shadow-[0_0_10px_rgba(6,182,212,0.55)]',
  pink: 'bg-[#EC4899]/50 shadow-[0_0_10px_rgba(236,72,153,0.55)]',
  gold: 'bg-[#F5B942]/55 shadow-[0_0_10px_rgba(245,185,66,0.6)]',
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
        // Smooth ease-out cubic without overshoot or bounce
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

  // Scroll parallax depth across background glow, text, and photo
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

  const cursorGlow = useMotionTemplate`radial-gradient(380px circle at ${smoothCursorX}% ${smoothCursorY}%, rgba(139, 92, 246, 0.12), rgba(236, 72, 153, 0.04) 45%, transparent 72%)`;

  // Subtle 2-5px decorative & photo mouse parallax
  const orbMouseX = useTransform(smoothNormX, [-0.5, 0.5], [-5, 5]);
  const orbMouseY = useTransform(smoothNormY, [-0.5, 0.5], [-4, 4]);
  const bgImageMouseX = useTransform(smoothNormX, [-0.5, 0.5], [-4, 4]);
  const bgImageMouseY = useTransform(smoothNormY, [-0.5, 0.5], [-3, 3]);
  const photoMouseX = useTransform(smoothNormX, [-0.5, 0.5], [5, -5]);
  const photoMouseY = useTransform(smoothNormY, [-0.5, 0.5], [4, -4]);

  // Photo hover 3D tilt (strictly max 2 degrees, desktop fine pointer only)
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

  return (
    <section
      id="top"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative pt-6 pb-12 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-20 overflow-hidden bg-[#050505]"
    >
      {/* 0.2s Subtle Purple / Violet / Magenta / Gold Ambient Orbs (Extremely Slow Drift) */}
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
        className="hidden sm:block absolute top-4 right-[8%] w-[380px] h-[380px] rounded-full bg-gradient-to-tr from-[#7C3AED]/18 via-[#8B5CF6]/12 to-[#EC4899]/10 blur-[95px] pointer-events-none"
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
        className="absolute bottom-24 left-[6%] w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-gradient-to-tr from-[#F5B942]/[0.07] via-[#7C3AED]/[0.08] to-transparent blur-[70px] sm:blur-[95px] pointer-events-none"
      />

      <div ref={heroContainerRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* 0.0s Hero Container Fades In Smoothly */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0, ease: CINEMATIC_EASE }}
          className="relative w-full min-h-[540px] lg:min-h-[630px] rounded-3xl overflow-hidden border border-[#8B5CF6]/25 bg-[#09070D] shadow-[0_32px_100px_rgba(0,0,0,0.9),0_0_75px_rgba(124,58,237,0.18)]"
        >
          {/* Top Subtle Multi-Hue Edge Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#7C3AED]/50 via-[#EC4899]/40 via-[#06B6D4]/35 to-[#F5B942]/45 z-20"
          />

          {/* Desktop-only subtle cursor-follow soft purple glow inside Hero */}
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
            initial={shouldReduceMotion ? { opacity: 0.72 } : { opacity: 0 }}
            animate={{ opacity: 0.72 }}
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

          {/* 0.2s Three Restrained Interior Ambient Gradient Orbs (Violet behind text, Purple behind photo, Gold near buttons) */}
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
            className="absolute top-[14%] left-[6%] w-56 sm:w-80 h-56 sm:h-80 rounded-full bg-gradient-to-br from-[#7C3AED]/18 via-[#8B5CF6]/10 to-transparent blur-[60px] sm:blur-[90px] pointer-events-none"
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
            className="hidden sm:block absolute bottom-[14%] left-[18%] w-52 h-40 rounded-full bg-gradient-to-tr from-[#F5B942]/12 via-[#EC4899]/8 to-transparent blur-[70px] pointer-events-none"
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
            className="absolute top-[18%] right-[10%] w-52 sm:w-80 h-52 sm:h-80 rounded-full bg-gradient-to-tr from-[#7C3AED]/20 via-[#EC4899]/10 to-[#8B5CF6]/12 blur-[65px] sm:blur-[95px] pointer-events-none"
          />

          {/* Subtle Decorative Light Arcs (Desktop only) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 700"
            fill="none"
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none opacity-45"
          >
            <motion.path
              d="M 480 680 Q 740 420 1180 180"
              stroke="url(#heroAuroraArc1)"
              strokeWidth="1.25"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0.3, 0.72, 0.3] }}
              transition={{ duration: 8, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            />
            <defs>
              <linearGradient id="heroAuroraArc1" x1="480" y1="680" x2="1180" y2="180" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C3AED" stopOpacity="0" />
                <stop offset="0.35" stopColor="#EC4899" stopOpacity="0.75" />
                <stop offset="0.68" stopColor="#8B5CF6" stopOpacity="0.8" />
                <stop offset="1" stopColor="#F5B942" stopOpacity="0.45" />
              </linearGradient>
            </defs>
          </svg>

          {/* Subtle Floating Particles (Desktop / Tablet only) */}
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

          {/* Dark Vignette Scrims Keeping Left Copy High-Contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#050505]/95 via-[#050505]/74 to-[#09070D]/32 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/50 pointer-events-none"
          />

          {/* Main Split Container */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-10 min-h-[540px] lg:min-h-[630px]">
            {/* LEFT SIDE: Sequenced Typography & Buttons (Scroll parallax moves slightly upward) */}
            <motion.div
              style={{
                y: parallaxEnabled ? textParallaxY : 0,
              }}
              className="lg:col-span-6 space-y-6"
            >
              {/* 0.5s → "Creative Digital Professional" */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.5, ease: CINEMATIC_EASE }}
                className="text-xs sm:text-sm font-semibold text-[#F5B942] tracking-wide"
              >
                {profile.heroSubtitle}
              </motion.p>

              <div className="space-y-4">
                {/* 0.7s → "SAHAL" Premium Reveal (y: 35px, blur(8px) -> sharp, zero bounce) */}
                <motion.h1
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                      : { opacity: 0, y: 35, filter: 'blur(8px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.55, delay: 0.7, ease: CINEMATIC_EASE }}
                  className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.02] text-balance drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
                >
                  {profile.heroTitle}
                </motion.h1>

                {/* 0.9s → Main Tagline Underneath */}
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
                  {profile.tagline}
                </motion.p>
              </div>

              {/* 1.1s → Description (Whole block fade + subtle upward + small blur-to-sharp) */}
              <motion.p
                initial={
                  shouldReduceMotion
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 14, filter: 'blur(3px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.45, delay: 1.1, ease: CINEMATIC_EASE }}
                className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed max-w-lg tracking-[0.01em]"
              >
                {profile.heroIntro}
              </motion.p>

              {/* 1.3s → Staggered CTA Buttons (scale 1.03, y: -2, glow + light sweep, tap press) */}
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
                      className="btn-light-sweep group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-[#F5B942] text-[#050505] hover:bg-[#EAB308] hover:shadow-[0_10px_28px_-6px_rgba(245,185,66,0.52)] focus-visible:outline-2 focus-visible:outline-white transition-all duration-200 whitespace-nowrap shrink-0"
                    >
                      {settings.home.primaryCtaLabel}
                      <ArrowDownRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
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
                      className="btn-light-sweep group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-[#050505]/80 backdrop-blur-md border border-[#8B5CF6]/50 text-white hover:bg-[#7C3AED]/18 hover:border-[#8B5CF6]/80 hover:shadow-[0_10px_26px_-6px_rgba(124,58,237,0.38)] focus-visible:outline-2 focus-visible:outline-[#F5B942] transition-all duration-200 whitespace-nowrap shrink-0"
                    >
                      {settings.home.secondaryCtaLabel}
                      <ArrowUpRight className="w-4 h-4 text-[#D4D4D8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5B942]" />
                    </motion.a>
                  </MagneticWrapper>
                </motion.div>
              </div>

              {/* 1.5s → Availability Text */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 1.5, ease: CINEMATIC_EASE }}
                className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#D4D4D8]"
              >
                <span className="text-white font-medium">{profile.availability}</span>
                <span aria-hidden="true" className="text-[#8B5CF6]">·</span>
                <span>{profile.location}</span>
              </motion.div>
            </motion.div>

            {/* RIGHT SIDE: Main Visual Focus — Preserved SAHAL Portrait */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <motion.div
                style={{
                  y: parallaxEnabled ? photoParallaxY : 0,
                }}
                className="relative w-full max-w-[290px] sm:max-w-[340px] lg:max-w-[390px] xl:max-w-[410px] mx-auto"
              >
                {/* 0.2s Soft Purple Glow Behind Photo (Slowly Floating) */}
                <motion.div
                  aria-hidden="true"
                  initial={shouldReduceMotion ? { opacity: 0.45 } : { opacity: 0 }}
                  animate={
                    shouldReduceMotion
                      ? { opacity: 0.45 }
                      : {
                          opacity: [0.35, 0.55, 0.38, 0.35],
                          x: [-6, 8, -4, -6],
                          y: [-5, 6, 4, -5],
                        }
                  }
                  transition={{
                    opacity: { duration: 0.8, delay: 0.2 },
                    x: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                    y: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[#7C3AED]/26 via-[#8B5CF6]/18 to-[#EC4899]/10 blur-[26px] sm:blur-[52px] pointer-events-none"
                />

                {/* Subtle Gold Rim Highlight */}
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
                  className="hidden sm:block absolute top-4 right-0 w-28 h-28 rounded-full bg-[#F5B942]/16 blur-[40px] pointer-events-none"
                />

                {/* Desktop Hover 3D Tilt (Max 2 deg) & 1.03x Scale + Subtle Mouse Parallax */}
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
                  {/* Subtle Post-Entrance Floating Effect (3-5px smoothly up and down) */}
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
                    {/* Rounded Photo Frame with Subtle Purple/Gold Border & Traveling Border Light */}
                    <div className="relative rounded-3xl p-[1px] overflow-hidden bg-gradient-to-br from-[#8B5CF6]/45 via-[#7C3AED]/22 to-[#F5B942]/38 shadow-[0_22px_55px_rgba(0,0,0,0.85),0_0_24px_rgba(124,58,237,0.18)] sm:shadow-[0_24px_65px_rgba(0,0,0,0.88),0_0_32px_rgba(124,58,237,0.24)] group-hover/photo:from-[#8B5CF6]/70 group-hover/photo:via-[#8B5CF6]/40 group-hover/photo:to-[#F5B942]/55 group-hover/photo:shadow-[0_28px_72px_rgba(0,0,0,0.92),0_0_46px_rgba(139,92,246,0.38)] transition-all duration-500">
                      {/* Soft Rotating Purple/Gold Light Around Frame Border */}
                      {!shouldReduceMotion && (
                        <motion.div
                          aria-hidden="true"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                          style={{
                            background:
                              'conic-gradient(from 0deg, transparent 0deg, rgba(139,92,246,0.45) 45deg, rgba(245,185,66,0.38) 85deg, transparent 130deg, transparent 360deg)',
                          }}
                          className="pointer-events-none absolute -inset-1/2 opacity-50 group-hover/photo:opacity-85 transition-opacity duration-500"
                        />
                      )}

                      {/* 0.3s → Sahal Photo Entrance: opacity 0, slight blur, scale 1.06, slight downward -> normal sharp */}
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
                        className="relative aspect-[3/4] w-full rounded-[calc(1.5rem-1px)] overflow-hidden bg-[#09070D] ring-1 ring-inset ring-white/10"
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
                            <div className="animate-sheen-sweep absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/[0.06] via-[#8B5CF6]/[0.06] to-transparent -skew-x-12 opacity-45 group-hover/photo:opacity-80 transition-opacity duration-300" />
                          </div>
                        )}

                        {/* Subtle Bottom Vignette */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#09070D]/65 via-[#09070D]/15 to-transparent pointer-events-none"
                        />
                      </motion.div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* 8. STATS SECTION: Viewport-triggered Count-Up + Smooth Stagger */}
        {settings.website.showStatsStrip && (
          <div
            ref={statsRef}
            className="mt-12 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 border-y border-[#8B5CF6]/20 divide-y sm:divide-y-0 sm:divide-x divide-[#8B5CF6]/20"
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
                    stat.highlight ? 'text-[#F5B942]' : 'text-white'
                  }`}
                />
                <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {/* 9. SCROLL INDICATOR: Subtle Fade-In & Gentle Repeated Arrow Motion */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.45, duration: 0.45, ease: CINEMATIC_EASE }}
          className="mt-8 flex justify-center"
        >
          <a
            href="#about"
            className="group inline-flex flex-col items-center gap-2 text-xs font-medium text-[#D4D4D8] hover:text-white transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <span>Scroll to explore</span>
              <motion.span
                animate={shouldReduceMotion ? undefined : { y: [0, 3.5, 0] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-3.5 h-3.5 text-[#F5B942]" />
              </motion.span>
            </span>
            <span className="relative w-12 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.span
                animate={shouldReduceMotion ? undefined : { x: ['-100%', '100%'] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#F5B942]"
              />
            </span>
          </a>
        </motion.div>
      </div>

      {/* 10. BOTTOM MARQUEE: Seamless Infinite Loop, Gold Separators & Hover Brightness */}
      {settings.website.showMarquee && (
        <div
          className="mt-10 border-b border-[#8B5CF6]/20 pb-4 overflow-hidden select-none group/marquee"
          aria-hidden="true"
        >
          <div className="animate-marquee text-xs font-medium tracking-[0.18em] text-[#D4D4D8]/60 group-hover/marquee:text-white/90 transition-colors duration-300">
            {[0, 1].map((dupIdx) => (
              <div key={dupIdx} className="flex items-center shrink-0">
                {MARQUEE_ITEMS.map((item) => (
                  <React.Fragment key={`${dupIdx}-${item}`}>
                    <span className="mx-6 whitespace-nowrap">{item}</span>
                    <span className="text-[#F5B942]">·</span>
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
