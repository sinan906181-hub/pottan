import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

export const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

declare global {
  interface Window {
    __lenisScrollTo?: (target: string | number | HTMLElement) => void;
  }
}

/* -------------------------------------------------------------------------- */
/*  Hook: Detect desktop fine pointer (disables heavy cursor/tilt on mobile)  */
/* -------------------------------------------------------------------------- */
export function useIsDesktopPointer() {
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const update = () => setIsDesktopPointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktopPointer;
}

/* -------------------------------------------------------------------------- */
/*  Hook: Guaranteed Viewport Reveal (IntersectionObserver + scroll + timer)  */
/*  Ensures NO element can ever stay stuck at opacity: 0 or blurred.          */
/* -------------------------------------------------------------------------- */
export function useSafeViewportReveal(
  ref: React.RefObject<HTMLElement | null>,
  options: { threshold?: number; rootMargin?: string; fallbackMs?: number } = {},
): boolean {
  const shouldReduceMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(() => Boolean(shouldReduceMotion));

  const threshold = options.threshold ?? 0.02;
  const rootMargin = options.rootMargin ?? '80px 0px 80px 0px';
  const fallbackMs = options.fallbackMs ?? 1500;

  useEffect(() => {
    if (shouldReduceMotion) {
      setRevealed(true);
      return;
    }
    if (revealed) return;

    const el = ref.current;
    if (!el) {
      setRevealed(true);
      return;
    }

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 80 && rect.bottom >= -80) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (
            entries.some(
              (entry) =>
                entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 80,
            )
          ) {
            setRevealed(true);
            observer?.disconnect();
          }
        },
        { threshold, rootMargin },
      );
      observer.observe(el);
    }

    const onScroll = () => {
      if (checkRect()) {
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const timer = window.setTimeout(() => {
      setRevealed(true);
    }, fallbackMs);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [ref, revealed, shouldReduceMotion, threshold, rootMargin, fallbackMs]);

  return revealed;
}

/* -------------------------------------------------------------------------- */
/*  Smooth Inertia Scroll Manager (Lenis + reduced-motion & modal-safe)       */
/* -------------------------------------------------------------------------- */
export function SmoothScrollManager({
  active,
  locked = false,
}: {
  active: boolean;
  locked?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!active || shouldReduceMotion) {
      window.__lenisScrollTo = undefined;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
    });

    if (locked) {
      lenis.stop();
    }

    window.__lenisScrollTo = (target) => {
      if (target === 0) {
        lenis.scrollTo(0, { duration: 1.05 });
        return;
      }
      lenis.scrollTo(target, { offset: -12, duration: 1.0 });
    };

    let rafId = 0;
    const raf = (time: number) => {
      if (locked || document.body.style.overflow === 'hidden') {
        lenis.stop();
      } else {
        lenis.start();
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const handleHashClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length <= 1) return;
      const el = document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -12, duration: 1.0 });
      window.history.replaceState(null, '', href);
    };

    document.addEventListener('click', handleHashClick);

    return () => {
      document.removeEventListener('click', handleHashClick);
      cancelAnimationFrame(rafId);
      window.__lenisScrollTo = undefined;
      lenis.destroy();
    };
  }, [active, locked, shouldReduceMotion]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  1. Cinematic "MUHAMMED SAHAL" Opening Sequence                            */
/*     Black Screen -> Light Reveal -> Particles -> MUHAMMED -> SAHAL         */
/* -------------------------------------------------------------------------- */
const INTRO_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.28;
  const rx = 140 + (i % 5) * 44;
  const ry = 54 + (i % 4) * 26;
  return {
    id: i,
    startX: Math.round(Math.cos(angle) * rx),
    startY: Math.round(Math.sin(angle) * ry),
    size: i % 4 === 0 ? 3.5 : i % 2 === 0 ? 2.5 : 1.75,
    isLime: i % 3 !== 0,
    delay: 0.36 + (i % 7) * 0.045,
    targetX: Math.round(((i % 9) - 4) * 22),
    targetY: i % 2 === 0 ? -16 : 18,
  };
});

export function PageLoader({ onComplete }: { onComplete?: () => void }) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !shouldReduceMotion);
  const [progress, setProgress] = useState(0);
  const completedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setVisible(false);
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (shouldReduceMotion) {
      finishIntro();
      return;
    }

    window.scrollTo(0, 0);
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    let rafId = 0;
    let doneTimer = 0;
    const duration = 2150;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 2.4);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(finishIntro, 280);
      }
    };

    rafId = requestAnimationFrame(tick);
    const safetyTimer = window.setTimeout(finishIntro, 3100);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
      window.clearTimeout(safetyTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [shouldReduceMotion, finishIntro]);

  const firstNameChars = Array.from('MUHAMMED');
  const lastNameChars = Array.from('SAHAL');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="sahal-page-loader"
          initial={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', filter: 'blur(0px)' }}
          exit={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', scale: 1.02, filter: 'blur(6px)' }}
          transition={{ duration: 0.52, ease: CINEMATIC_EASE }}
          className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center px-6 select-none overflow-hidden"
          aria-hidden="true"
        >
          {/* STEP 1: Pure Deep Black #050505 + Extremely Subtle Film Grain */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.038 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="absolute inset-0 bg-noise-overlay pointer-events-none"
          />

          {/* STEP 2: Surrounding Atmospheric Darkness Glow + Horizontal Neon-Lime Light Reveal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: [0, 0.85, 0.55], scale: [0.65, 1.08, 1] }}
            transition={{ duration: 1.4, delay: 0.22, ease: CINEMATIC_EASE }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] max-w-[90vw] h-[220px] rounded-full bg-radial from-[#9DFF3F]/18 via-[#B6FF55]/7 to-transparent blur-[110px] pointer-events-none"
          />

          {/* Center Horizontal Thin Neon-Lime Light Beam expanding outward */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: [0, 1, 1], opacity: [0, 0.95, 0.22] }}
            transition={{ duration: 0.9, delay: 0.24, times: [0, 0.55, 1], ease: CINEMATIC_EASE }}
            style={{ transformOrigin: 'center' }}
            className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[1.5px] bg-gradient-to-r from-transparent via-[#9DFF3F] to-transparent shadow-[0_0_22px_rgba(157,255,63,0.75)] pointer-events-none"
          />

          {/* Traveling Thin Horizontal Light Core across the screen */}
          <motion.div
            initial={{ x: '-55vw', opacity: 0 }}
            animate={{ x: '55vw', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.95, delay: 0.28, times: [0, 0.2, 0.8, 1], ease: CINEMATIC_EASE }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-[2px] bg-gradient-to-r from-transparent via-[#B6FF55] to-transparent shadow-[0_0_28px_rgba(182,255,85,0.9)] pointer-events-none"
          />

          {/* STEP 3: Converging Letter Particles with subtle motion blur */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0">
            {INTRO_PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{
                  x: p.startX,
                  y: p.startY,
                  opacity: 0,
                  scale: 0.5,
                  filter: 'blur(2.5px)',
                }}
                animate={{
                  x: [p.startX, p.targetX, p.targetX * 0.25],
                  y: [p.startY, p.targetY, p.targetY * 0.2],
                  opacity: [0, 0.95, 0],
                  scale: [0.6, 1.15, 0.25],
                  filter: ['blur(2.5px)', 'blur(0.5px)', 'blur(0px)'],
                }}
                transition={{
                  duration: 0.82,
                  delay: p.delay,
                  times: [0, 0.65, 1],
                  ease: CINEMATIC_EASE,
                }}
                style={{
                  width: p.size,
                  height: p.size,
                }}
                className={`absolute rounded-full will-change-transform ${
                  p.isLime
                    ? 'bg-[#9DFF3F] shadow-[0_0_10px_rgba(157,255,63,0.9)]'
                    : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.75)]'
                }`}
              />
            ))}
          </div>

          {/* STEP 4 & STEP 5: "MUHAMMED" (White) + "SAHAL" (Neon Lime Green Highlight) */}
          <div className="relative z-10 flex flex-col items-center text-center">
            {/* STEP 4: "MUHAMMED" — Bold Modern Typography, White #FFFFFF, Blur -> Small Scale -> Char Reveal -> Sharp */}
            <div
              aria-label="MUHAMMED"
              className="font-sans font-extrabold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[clamp(1.35rem,4.4vw,2.55rem)] leading-none text-[#FFFFFF] flex items-center justify-center"
            >
              {firstNameChars.map((char, idx) => (
                <motion.span
                  key={`m-${idx}`}
                  initial={{
                    opacity: 0,
                    scale: 0.84,
                    y: 8,
                    filter: 'blur(9px)',
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    filter: 'blur(0px)',
                  }}
                  transition={{
                    duration: 0.48,
                    delay: 0.72 + idx * 0.042,
                    ease: CINEMATIC_EASE,
                  }}
                  className="inline-block will-change-transform"
                >
                  {char}
                </motion.span>
              ))}
            </div>

            {/* STEP 5: "SAHAL" — Visual Highlight in Neon Lime #9DFF3F with upward motion, scale-up, blur->sharp & electric green glow */}
            <motion.div
              aria-label="SAHAL"
              initial={{ textShadow: '0 0 0px rgba(157,255,63,0)' }}
              animate={{
                textShadow: [
                  '0 0 0px rgba(157,255,63,0)',
                  '0 0 38px rgba(182,255,85,0.68)',
                  '0 0 18px rgba(157,255,63,0.34)',
                ],
              }}
              transition={{
                duration: 0.95,
                delay: 1.38,
                times: [0, 0.45, 1],
                ease: CINEMATIC_EASE,
              }}
              className="relative mt-2 sm:mt-2.5 font-sans font-extrabold uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[clamp(2.35rem,8.4vw,4.75rem)] leading-[0.95] text-[#9DFF3F] flex items-center justify-center overflow-hidden px-2"
            >
              {lastNameChars.map((char, idx) => (
                <motion.span
                  key={`s-${idx}`}
                  initial={{
                    opacity: 0,
                    y: 26,
                    scale: 0.86,
                    filter: 'blur(10px)',
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: [0.86, 1.07, 1],
                    filter: 'blur(0px)',
                  }}
                  transition={{
                    duration: 0.56,
                    delay: 1.16 + idx * 0.06,
                    times: [0, 0.62, 1],
                    ease: CINEMATIC_EASE,
                  }}
                  className="inline-block will-change-transform"
                >
                  {char}
                </motion.span>
              ))}

              {/* Subtle electric-green light sweep glint over SAHAL */}
              <motion.span
                aria-hidden="true"
                initial={{ x: '-130%', opacity: 0 }}
                animate={{ x: '140%', opacity: [0, 0.7, 0] }}
                transition={{ duration: 0.72, delay: 1.56, ease: CINEMATIC_EASE }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#B6FF55]/55 to-transparent -skew-x-12 mix-blend-screen"
              />
            </motion.div>
          </div>

          {/* Minimal Bottom Hairline Progress Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 w-48 space-y-2"
          >
            <div className="h-[1.5px] w-full rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] shadow-[0_0_12px_rgba(157,255,63,0.75)] transition-transform duration-75 origin-left"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono-tabular tracking-[0.14em] uppercase text-[#A1A1A1]">
              <span className="text-[#9DFF3F]">Portfolio</span>
              <span className="text-white">{progress}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Scroll Progress Indicator (0% -> 100% Neon Lime Hairline)              */
/* -------------------------------------------------------------------------- */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-[2px] pointer-events-none bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: 'left' }}
        className="h-full w-full bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] shadow-[0_0_12px_rgba(157,255,63,0.7)]"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Upgraded Neon-Lime Cursor System (Desktop fine pointers only)          */
/* -------------------------------------------------------------------------- */
type CursorMode = 'default' | 'button' | 'media' | 'heading';

export function CustomCursor() {
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [cursorLabel, setCursorLabel] = useState<string>('VIEW');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [previewTitle, setPreviewTitle] = useState<string>('');
  const [clickBurst, setClickBurst] = useState<{ x: number; y: number; id: number } | null>(null);
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');
  const labelRef = useRef<string>('VIEW');
  const previewRef = useRef<string>('');
  const titleRef = useRef<string>('');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const dotX = useSpring(rawX, { stiffness: 920, damping: 46 });
  const dotY = useSpring(rawY, { stiffness: 920, damping: 46 });
  const ringX = useSpring(rawX, { stiffness: 250, damping: 25 });
  const ringY = useSpring(rawY, { stiffness: 250, damping: 25 });
  const trailX = useSpring(rawX, { stiffness: 120, damping: 20 });
  const trailY = useSpring(rawY, { stiffness: 120, damping: 20 });

  // Subtle velocity-based cursor stretch distortion
  const velX = useVelocity(ringX);
  const velY = useVelocity(ringY);
  const ringScaleX = useTransform(velX, [-1600, 0, 1600], [1.14, 1, 1.14]);
  const ringScaleY = useTransform(velY, [-1600, 0, 1600], [1.14, 1, 1.14]);

  useEffect(() => {
    if (!isDesktopPointer || shouldReduceMotion) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      let nextMode: CursorMode = 'default';
      let nextLabel = 'VIEW';
      let nextPreview = '';
      let nextTitle = '';

      if (target) {
        const mediaEl = target.closest('[data-cursor="media"]') as HTMLElement | null;
        if (mediaEl) {
          nextMode = 'media';
          nextLabel = mediaEl.dataset.cursorLabel || 'VIEW';
          nextPreview = mediaEl.dataset.cursorPreview || '';
          nextTitle = mediaEl.dataset.cursorTitle || '';
        } else if (
          target.closest('a, button, [role="tab"], input, textarea, [data-cursor="button"]')
        ) {
          nextMode = 'button';
        } else if (target.closest('h1, h2, [data-cursor="heading"]')) {
          nextMode = 'heading';
        }
      }

      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setCursorLabel(nextLabel);
      }
      if (nextPreview !== previewRef.current) {
        previewRef.current = nextPreview;
        setPreviewUrl(nextPreview);
      }
      if (nextTitle !== titleRef.current) {
        titleRef.current = nextTitle;
        setPreviewTitle(nextTitle);
      }
    };

    const handleDown = (e: MouseEvent) => {
      setClickBurst({ x: e.clientX, y: e.clientY, id: Date.now() });
    };
    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [isDesktopPointer, shouldReduceMotion, rawX, rawY]);

  if (!isDesktopPointer || shouldReduceMotion) return null;

  const hasProjectCardPreview = mode === 'media' && Boolean(previewUrl);
  // Expand clearly on button hover, subtle on heading hover
  const ringScale =
    mode === 'button' ? 0.96 : mode === 'heading' ? 0.72 : mode === 'media' ? 0.88 : 0.42;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
    >
      {/* Click Ripple Feedback */}
      <AnimatePresence>
        {clickBurst && (
          <motion.span
            key={clickBurst.id}
            initial={{ opacity: 0.7, scale: 0.35 }}
            animate={{ opacity: 0, scale: 1.85 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
            onAnimationComplete={() =>
              setClickBurst((curr) => (curr?.id === clickBurst.id ? null : curr))
            }
            style={{
              left: clickBurst.x,
              top: clickBurst.y,
              translateX: '-50%',
              translateY: '-50%',
            }}
            className="fixed w-10 h-10 rounded-full border border-[#B6FF55]/85 shadow-[0_0_16px_rgba(157,255,63,0.5)]"
          />
        )}
      </AnimatePresence>

      {/* Trailing Neon-Lime Glow Halo */}
      <motion.div
        style={{
          x: trailX,
          y: trailY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? (mode === 'button' ? 0.7 : 0.34) : 0,
          scale: mode === 'button' ? 1.45 : 0.85,
        }}
        transition={{ duration: 0.2 }}
        className="fixed top-0 left-0 w-10 h-10 rounded-full bg-[#9DFF3F]/24 blur-md will-change-transform"
      />

      {/* Project Hover Preview Card (when hovering project media on desktop) */}
      <AnimatePresence>
        {visible && hasProjectCardPreview && (
          <motion.div
            key={previewUrl}
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.18, ease: CINEMATIC_EASE }}
            style={{
              x: ringX,
              y: ringY,
              translateX: '18px',
              translateY: '18px',
            }}
            className="fixed top-0 left-0 w-44 rounded-xl overflow-hidden bg-[#08080A]/95 border border-[#9DFF3F]/50 shadow-[0_18px_46px_rgba(0,0,0,0.92),0_0_24px_rgba(157,255,63,0.22)] p-2 space-y-1.5 backdrop-blur-md will-change-transform"
          >
            <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-[#0D0D0F] border border-[#9DFF3F]/20">
              <img
                src={previewUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-2 px-0.5 text-[10px]">
              <span className="font-semibold text-white truncate">{previewTitle || 'Preview'}</span>
              <span className="font-mono-tabular text-[#9DFF3F] shrink-0">{cursorLabel}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spring Outer Ring with Velocity Distortion & Button Expansion */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
          scaleX: ringScaleX,
          scaleY: ringScaleY,
        }}
        animate={{
          scale: ringScale,
          opacity: visible ? 1 : 0,
          borderColor:
            mode === 'media' || mode === 'button'
              ? 'rgba(182, 255, 85, 0.92)'
              : mode === 'heading'
                ? 'rgba(157, 255, 63, 0.72)'
                : 'rgba(157, 255, 63, 0.48)',
          backgroundColor:
            mode === 'media'
              ? 'rgba(8, 8, 10, 0.88)'
              : mode === 'button'
                ? 'rgba(157, 255, 63, 0.14)'
                : mode === 'heading'
                  ? 'rgba(182, 255, 85, 0.06)'
                  : 'rgba(157, 255, 63, 0.03)',
        }}
        transition={{ duration: 0.16, ease: CINEMATIC_EASE }}
        className="fixed top-0 left-0 w-[68px] h-[68px] rounded-full border flex items-center justify-center shadow-[0_0_18px_rgba(157,255,63,0.22)] will-change-transform"
      >
        {mode === 'media' && (
          <span className="text-[10px] font-semibold tracking-wider text-[#9DFF3F]">
            {cursorLabel}
          </span>
        )}
      </motion.div>

      {/* Crisp Inner Pointer Dot */}
      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible && mode !== 'media' ? 1 : 0,
          scale: mode === 'button' ? 0.85 : 1,
          backgroundColor: mode === 'button' ? '#9DFF3F' : '#FFFFFF',
        }}
        transition={{ duration: 0.12 }}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(157,255,63,0.75)] will-change-transform"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Magnetic Wrapper, Vertical Text Roll & Electric Interactive Button     */
/* -------------------------------------------------------------------------- */
export function MagneticWrapper({
  children,
  strength = 0.2,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const isDesktopPointer = useIsDesktopPointer();
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(offsetX);
    y.set(offsetY);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function TextRoll({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`text-roll-inner ${className}`}>
      <span className="text-roll-track">
        <span className="block">{children}</span>
        <span aria-hidden="true" className="block">
          {children}
        </span>
      </span>
    </span>
  );
}

interface RippleSpec {
  id: number;
  x: number;
  y: number;
}

export function ElectricButton({
  children,
  href,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'primary',
  className = '',
  icon,
  magneticStrength = 0.2,
  target,
  rel,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  className?: string;
  icon?: React.ReactNode;
  magneticStrength?: number;
  target?: string;
  rel?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [ripples, setRipples] = useState<RippleSpec[]>([]);

  const handleTrigger = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!shouldReduceMotion) {
        const rect = e.currentTarget.getBoundingClientRect();
        const id = Date.now() + Math.random();
        setRipples((prev) => [
          ...prev.slice(-2),
          { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
        ]);
      }
      if (onClick) {
        onClick(e);
        return;
      }
      if (href && href.startsWith('#')) {
        const target = document.getElementById(href.slice(1));
        if (target) {
          e.preventDefault();
          if (window.__lenisScrollTo && !shouldReduceMotion) {
            window.__lenisScrollTo(target);
          } else {
            target.scrollIntoView({
              behavior: shouldReduceMotion ? 'auto' : 'smooth',
              block: 'start',
            });
          }
          window.history.replaceState(null, '', href);
        }
      }
    },
    [onClick, href, shouldReduceMotion],
  );

  const variantClass =
    variant === 'primary'
      ? 'btn-electric btn-light-sweep'
      : 'btn-electric-ghost btn-light-sweep';

  const content = (
    <>
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 4.5, opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          onAnimationComplete={() =>
            setRipples((prev) => prev.filter((item) => item.id !== r.id))
          }
          style={{ left: r.x, top: r.y, translateX: '-50%', translateY: '-50%' }}
          className="pointer-events-none absolute w-10 h-10 rounded-full bg-[#B6FF55]/35 z-0"
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap">
        <TextRoll>{children}</TextRoll>
        {icon}
      </span>
    </>
  );

  if (href) {
    return (
      <MagneticWrapper strength={magneticStrength}>
        <motion.a
          href={href}
          target={target}
          rel={rel}
          onClick={handleTrigger}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96, y: 0 }}
          transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
          className={`${variantClass} group inline-flex items-center justify-center gap-2 rounded-xl font-semibold focus-visible:outline-2 focus-visible:outline-[#9DFF3F] whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          {content}
        </motion.a>
      </MagneticWrapper>
    );
  }

  return (
    <MagneticWrapper strength={magneticStrength}>
      <motion.button
        type={type}
        disabled={disabled}
        onClick={handleTrigger}
        whileHover={shouldReduceMotion || disabled ? undefined : { scale: 1.03, y: -2 }}
        whileTap={shouldReduceMotion || disabled ? undefined : { scale: 0.96, y: 0 }}
        transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
        className={`${variantClass} group inline-flex items-center justify-center gap-2 rounded-xl font-semibold focus-visible:outline-2 focus-visible:outline-[#9DFF3F] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        {content}
      </motion.button>
    </MagneticWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Subtle 3D Tilt Card with Neon-Lime Spotlight & Light Sweep             */
/* -------------------------------------------------------------------------- */
export function TiltCard({
  children,
  className = '',
  tiltMax = 2.4,
  hoverY = -5,
  hoverScale = 1.01,
  showLightSweep = false,
  spotlightTone = 'blue',
}: {
  children: React.ReactNode;
  className?: string;
  tiltMax?: number;
  hoverY?: number;
  hoverScale?: number;
  showLightSweep?: boolean;
  spotlightTone?: 'blue' | 'bright' | 'subtle' | 'purple' | 'multi' | 'gold';
}) {
  const isDesktopPointer = useIsDesktopPointer();
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothRotateX = useSpring(rotateX, { stiffness: 220, damping: 24 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 220, damping: 24 });

  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${glowX}% ${glowY}%, ${
    spotlightTone === 'bright' || spotlightTone === 'gold'
      ? 'rgba(182, 255, 85, 0.14), rgba(157, 255, 63, 0.06) 45%, transparent 74%'
      : spotlightTone === 'subtle'
        ? 'rgba(157, 255, 63, 0.1), transparent 72%'
        : 'rgba(157, 255, 63, 0.14), rgba(182, 255, 85, 0.05) 45%, transparent 74%'
  })`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopPointer || shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * tiltMax * 2);
    rotateY.set((px - 0.5) * tiltMax * 2);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glowX.set(50);
    glowY.set(50);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX: isDesktopPointer && !shouldReduceMotion ? smoothRotateX : 0,
        rotateY: isDesktopPointer && !shouldReduceMotion ? smoothRotateY : 0,
        transformPerspective: 950,
      }}
      whileHover={
        shouldReduceMotion || !isDesktopPointer
          ? undefined
          : { y: hoverY, scale: hoverScale }
      }
      transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
      className={`relative preserve-3d ${showLightSweep ? 'card-hover-sheen' : ''} ${className}`}
    >
      {isDesktopPointer && !shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        />
      )}
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Safe Image Reveal System (Clip-Path, Circle, Scale, Blur-to-Sharp)     */
/* -------------------------------------------------------------------------- */
export type ImageRevealVariant =
  | 'clip-bottom'
  | 'clip-left'
  | 'circle'
  | 'scale'
  | 'mask-up'
  | 'fade';

const REVEAL_VARIANTS: Record<
  ImageRevealVariant,
  { initial: Record<string, string | number>; animate: Record<string, string | number> }
> = {
  'clip-bottom': {
    initial: { opacity: 0.3, clipPath: 'inset(16% 0% 0% 0%)', scale: 1.05 },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
  },
  'clip-left': {
    initial: { opacity: 0.3, clipPath: 'inset(0% 100% 0% 0%)', x: -12 },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', x: 0 },
  },
  circle: {
    initial: { opacity: 0.2, clipPath: 'circle(15% at 50% 50%)', scale: 1.06 },
    animate: { opacity: 1, clipPath: 'circle(85% at 50% 50%)', scale: 1 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.94, filter: 'blur(4px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  },
  'mask-up': {
    initial: { opacity: 0, y: 18, clipPath: 'inset(0% 0% 20% 0%)' },
    animate: { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' },
  },
  fade: {
    initial: { opacity: 0, filter: 'blur(5px)', scale: 0.97 },
    animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
  },
};

export function ImageReveal({
  children,
  variant = 'clip-bottom',
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  variant?: ImageRevealVariant;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const v = REVEAL_VARIANTS[variant];

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? { opacity: 1 } : v.initial}
      animate={revealed ? v.animate : undefined}
      transition={{ duration: 0.56, delay, ease: CINEMATIC_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Split Character, Masked Line & Word Heading Reveals                    */
/* -------------------------------------------------------------------------- */
export function SplitCharReveal({
  text,
  delay = 0.56,
  className = '',
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(' ');
  let charCounter = 0;

  return (
    <span aria-label={text} style={{ perspective: 950 }} className={`inline ${className}`}>
      {words.map((word, wIdx) => {
        const chars = Array.from(word);
        return (
          <span
            key={`${word}-${wIdx}`}
            aria-hidden="true"
            className={`inline-block whitespace-nowrap ${
              wIdx < words.length - 1 ? 'mr-[0.24em]' : ''
            }`}
          >
            {chars.map((char, cIdx) => {
              const idx = charCounter++;
              return (
                <span key={`${char}-${idx}-${cIdx}`} className="inline-block overflow-hidden align-bottom">
                  <motion.span
                    initial={
                      shouldReduceMotion
                        ? {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            rotate: 0,
                            rotateX: 0,
                            rotateY: 0,
                            filter: 'blur(0px)',
                          }
                        : {
                            opacity: 0,
                            y: 36,
                            scale: 1.16,
                            rotate: idx % 2 === 0 ? -5 : 5,
                            rotateX: 38,
                            rotateY: idx % 2 === 0 ? -14 : 14,
                            filter: 'blur(8px)',
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      rotate: 0,
                      rotateX: 0,
                      rotateY: 0,
                      filter: 'blur(0px)',
                    }}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { y: -4, scale: 1.06, rotate: idx % 2 === 0 ? -3 : 3, color: '#9DFF3F' }
                    }
                    transition={{
                      duration: 0.54,
                      delay: delay + idx * 0.045,
                      ease: CINEMATIC_EASE,
                    }}
                    style={{ transformStyle: 'preserve-3d', transformPerspective: 850 }}
                    className="inline-block will-change-transform transition-colors duration-200"
                  >
                    {char}
                  </motion.span>
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

export function MaskedLineReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 1, y: 0, filter: 'blur(0px)' }
            : { opacity: 0, y: 20, filter: 'blur(3px)' }
        }
        animate={revealed ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
        transition={{ duration: 0.5, delay, ease: CINEMATIC_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function RevealHeading({
  text,
  className = '',
  delay = 0,
  highlightWords = [],
  highlightTone = 'blue',
  revealStyle = 'word-mask',
}: {
  text: string;
  className?: string;
  delay?: number;
  highlightWords?: string[];
  highlightTone?: 'blue' | 'bright' | 'purple' | 'gold';
  revealStyle?: 'word-mask' | 'clip-slide' | 'flip-3d' | 'blur-scale';
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));
  const highlightClass =
    highlightTone === 'bright' || highlightTone === 'gold'
      ? 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(157,255,63,0.28)]'
      : 'bg-gradient-to-r from-[#B6FF55] to-[#9DFF3F] bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(157,255,63,0.25)]';

  const getWordInitial = (i: number) => {
    if (shouldReduceMotion) {
      return {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
        rotateX: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        filter: 'blur(0px)',
      };
    }
    if (revealStyle === 'clip-slide') {
      return {
        opacity: 0.15,
        x: -14,
        y: 0,
        clipPath: 'inset(0% 100% 0% 0%)',
        filter: 'blur(2px)',
      };
    }
    if (revealStyle === 'flip-3d') {
      return {
        opacity: 0,
        y: 16,
        rotateX: -72,
        scale: 0.94,
        filter: 'blur(3px)',
      };
    }
    if (revealStyle === 'blur-scale') {
      return {
        opacity: 0,
        y: 10,
        scale: i % 2 === 0 ? 1.12 : 0.9,
        filter: 'blur(8px)',
      };
    }
    return { opacity: 0, y: 22, rotate: 1.5, filter: 'blur(4px)' };
  };

  const wordAnimate = {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    rotateX: 0,
    clipPath: 'inset(0% 0% 0% 0%)',
    filter: 'blur(0px)',
  };

  return (
    <h2
      ref={ref}
      aria-label={text}
      data-cursor="heading"
      style={revealStyle === 'flip-3d' ? { perspective: 900 } : undefined}
      className={className}
    >
      {words.map((word, i) => {
        const clean = word.replace(/[.,!?]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <span
            key={`${word}-${i}`}
            aria-hidden="true"
            className="inline-block overflow-hidden mr-[0.26em] last:mr-0 align-bottom"
          >
            <motion.span
              initial={getWordInitial(i)}
              animate={revealed ? wordAnimate : undefined}
              transition={{
                duration: 0.5,
                delay: delay + i * 0.048,
                ease: CINEMATIC_EASE,
              }}
              style={
                revealStyle === 'flip-3d'
                  ? { transformStyle: 'preserve-3d', transformPerspective: 800 }
                  : undefined
              }
              className={`inline-block ${isHighlighted ? highlightClass : ''}`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </h2>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Expanding Neon-Lime Section Accent Line & Circular Progress Ring       */
/* -------------------------------------------------------------------------- */
export function ExpandingGoldLine({
  className = 'w-16',
  delay = 0.1,
  tone = 'blue',
}: {
  className?: string;
  delay?: number;
  tone?: 'blue' | 'bright' | 'gold' | 'purple' | 'aurora';
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();

  const gradientClass =
    tone === 'bright' || tone === 'gold'
      ? 'bg-gradient-to-r from-[#B6FF55] to-[#9DFF3F] shadow-[0_0_14px_rgba(182,255,85,0.4)]'
      : 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] shadow-[0_0_14px_rgba(157,255,63,0.35)]';

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
      animate={revealed ? { scaleX: 1, opacity: 1 } : undefined}
      transition={{ duration: 0.55, delay, ease: CINEMATIC_EASE }}
      style={{ transformOrigin: 'left' }}
      className={`h-[2px] rounded-full ${gradientClass} ${className}`}
    />
  );
}

export function CircularProgressRing({
  percentage,
  active,
  size = 44,
  strokeWidth = 2.25,
  delay = 0.12,
  skipAnimation = false,
}: {
  percentage: number;
  active: boolean;
  size?: number;
  strokeWidth?: number;
  delay?: number;
  skipAnimation?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (percentage / 100) * circumference;
  const instant = Boolean(shouldReduceMotion || skipAnimation);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className="-rotate-90"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(157, 255, 63, 0.16)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#9DFF3F"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: instant ? targetOffset : circumference }}
        animate={active || instant ? { strokeDashoffset: targetOffset } : undefined}
        transition={instant ? { duration: 0 } : { duration: 1.05, delay, ease: CINEMATIC_EASE }}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Scroll-Velocity Kinetic Marquee Strip                                  */
/* -------------------------------------------------------------------------- */
export function ScrollVelocityRibbon({
  items,
  className = '',
}: {
  items: string[];
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 140, damping: 28 });
  const skewX = useTransform(smoothVelocity, [-1800, 0, 1800], [-3.2, 0, 3.2]);
  // Subtle horizontal momentum boost driven by scroll speed without breaking CSS loop
  const momentumX = useTransform(smoothVelocity, [-1800, 0, 1800], [28, 0, -28]);

  const repeatedItems = [...items, ...items];

  return (
    <motion.div
      style={{
        skewX: isDesktopPointer && !shouldReduceMotion ? skewX : 0,
        x: isDesktopPointer && !shouldReduceMotion ? momentumX : 0,
      }}
      className={`animate-marquee will-change-transform ${className}`}
    >
      {[0, 1].map((dupIdx) => (
        <div key={dupIdx} className="flex items-center shrink-0">
          {repeatedItems.map((item, idx) => (
            <React.Fragment key={`${dupIdx}-${idx}-${item}`}>
              <span className="mx-6 whitespace-nowrap">{item}</span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#9DFF3F] shadow-[0_0_8px_rgba(157,255,63,0.8)] shrink-0"
              />
            </React.Fragment>
          ))}
        </div>
      ))}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  10. Unique Cinematic Section Transitions (Neon-Lime Light Trails)         */
/* -------------------------------------------------------------------------- */
export type SectionTransitionVariant =
  | 'parallax-depth'
  | 'depth-glow'
  | 'horizontal-trail'
  | 'clip-aperture'
  | 'scale-light';

export function SectionTransitionGlow({
  variant = 'horizontal-trail',
}: {
  variant?: SectionTransitionVariant;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const trailX = useTransform(scrollYProgress, [0, 1], ['-25%', '75%']);
  const scaleX = useTransform(scrollYProgress, [0, 0.5, 1], [0.45, 1, 0.7]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative h-px w-full overflow-hidden pointer-events-none bg-[#9DFF3F]/[0.16]"
    >
      {variant === 'scale-light' || variant === 'clip-aperture' ? (
        <motion.div
          style={{ scaleX }}
          className="h-full w-full bg-gradient-to-r from-transparent via-[#9DFF3F]/75 to-transparent"
        />
      ) : (
        <motion.div
          style={{ x: trailX }}
          className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#B6FF55]/80 to-transparent"
        />
      )}
    </div>
  );
}
