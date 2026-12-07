import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

export const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
  const fallbackMs = options.fallbackMs ?? 1800;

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
          if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 80)) {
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
/*  1. Page Loader: Quick, lightweight dark luxury reveal                     */
/* -------------------------------------------------------------------------- */
export function PageLoader() {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !shouldReduceMotion);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      return;
    }

    let rafId = 0;
    const duration = 560;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setVisible(false), 110);
      }
    };

    rafId = requestAnimationFrame(tick);
    const safetyTimer = window.setTimeout(() => setVisible(false), 1200);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
    };
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="sahal-page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: CINEMATIC_EASE }}
          className="fixed inset-0 z-[100] bg-[#050507] flex flex-col items-center justify-center px-6 select-none pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-4 w-full max-w-xs">
            <div className="w-24 h-[2px] rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D4AF37]" />
            <div className="font-display text-3xl sm:text-4xl font-bold tracking-[0.18em] text-white">
              SAHAL
            </div>
            <div className="w-full space-y-2">
              <div className="h-[2px] w-full rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D4AF37] transition-transform duration-75 origin-left"
                  style={{ transform: `scaleX(${progress / 100})` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#A1A1AA]">
                <span className="text-[#C084FC]">Creative Studio</span>
                <span className="text-[#D4AF37]">{progress}%</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Scroll Progress Indicator (0% -> 100% Top Purple/Gold Hairline)        */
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
        className="h-full w-full bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D4AF37]"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Custom Cursor (Desktop fine pointers only, subtle & pure GPU scale)    */
/* -------------------------------------------------------------------------- */
type CursorMode = 'default' | 'button' | 'media';

export function CustomCursor() {
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const dotX = useSpring(rawX, { stiffness: 900, damping: 46 });
  const dotY = useSpring(rawY, { stiffness: 900, damping: 46 });
  const ringX = useSpring(rawX, { stiffness: 250, damping: 26 });
  const ringY = useSpring(rawY, { stiffness: 250, damping: 26 });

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
      if (target) {
        if (target.closest('[data-cursor="media"]')) {
          nextMode = 'media';
        } else if (target.closest('a, button, [role="tab"], input, textarea, [data-cursor="button"]')) {
          nextMode = 'button';
        }
      }

      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [isDesktopPointer, shouldReduceMotion, rawX, rawY]);

  if (!isDesktopPointer || shouldReduceMotion) return null;

  const ringScale = mode === 'media' ? 0.95 : mode === 'button' ? 0.65 : 0.45;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
    >
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: ringScale,
          opacity: visible ? 1 : 0,
          borderColor:
            mode === 'button'
              ? 'rgba(212, 175, 55, 0.78)'
              : mode === 'media'
                ? 'rgba(168, 85, 247, 0.85)'
                : 'rgba(139, 92, 246, 0.5)',
          backgroundColor:
            mode === 'media'
              ? 'rgba(10, 10, 15, 0.78)'
              : mode === 'button'
                ? 'rgba(212, 175, 55, 0.08)'
                : 'rgba(139, 92, 246, 0.05)',
        }}
        transition={{ duration: 0.16, ease: CINEMATIC_EASE }}
        className="fixed top-0 left-0 w-[68px] h-[68px] rounded-full border flex items-center justify-center will-change-transform"
      >
        {mode === 'media' && (
          <span className="text-[10px] font-semibold tracking-wider text-white">
            VIEW
          </span>
        )}
      </motion.div>

      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible && mode !== 'media' ? 1 : 0,
          scale: mode === 'button' ? 0.75 : 1,
        }}
        transition={{ duration: 0.12 }}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-white will-change-transform"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Magnetic CTA Wrapper (Subtle spring attraction on desktop)             */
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

/* -------------------------------------------------------------------------- */
/*  5. Subtle 3D Tilt Card with Soft Purple/Gold Spotlight & Light Sweep      */
/* -------------------------------------------------------------------------- */
export function TiltCard({
  children,
  className = '',
  tiltMax = 2,
  hoverY = -5,
  hoverScale = 1.01,
  showLightSweep = false,
  spotlightTone = 'purple',
}: {
  children: React.ReactNode;
  className?: string;
  tiltMax?: number;
  hoverY?: number;
  hoverScale?: number;
  showLightSweep?: boolean;
  spotlightTone?: 'purple' | 'multi' | 'gold';
}) {
  const isDesktopPointer = useIsDesktopPointer();
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const smoothRotateX = useSpring(rotateX, { stiffness: 210, damping: 24 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 210, damping: 24 });

  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${glowX}% ${glowY}%, ${
    spotlightTone === 'gold'
      ? 'rgba(212, 175, 55, 0.14), rgba(139, 92, 246, 0.08) 45%, transparent 74%'
      : spotlightTone === 'multi'
        ? 'rgba(168, 85, 247, 0.16), rgba(212, 175, 55, 0.06) 48%, transparent 75%'
        : 'rgba(139, 92, 246, 0.18), transparent 72%'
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
        transformPerspective: 900,
      }}
      whileHover={
        shouldReduceMotion || !isDesktopPointer
          ? undefined
          : { y: hoverY, scale: hoverScale }
      }
      transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
      className={`relative ${showLightSweep ? 'card-hover-sheen' : ''} ${className}`}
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
/*  6. Safe Image Reveal System (Guaranteed visible, brief blur-to-sharp)     */
/* -------------------------------------------------------------------------- */
export type ImageRevealVariant =
  | 'clip-bottom'
  | 'clip-left'
  | 'scale'
  | 'mask-up'
  | 'fade';

const REVEAL_VARIANTS: Record<
  ImageRevealVariant,
  { initial: Record<string, string | number>; animate: Record<string, string | number> }
> = {
  'clip-bottom': {
    initial: { opacity: 0.25, clipPath: 'inset(14% 0% 0% 0%)', scale: 1.04 },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
  },
  'clip-left': {
    initial: { opacity: 0.25, clipPath: 'inset(0% 100% 0% 0%)', x: -12 },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', x: 0 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.94, filter: 'blur(4px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  },
  'mask-up': {
    initial: { opacity: 0, y: 20, clipPath: 'inset(0% 0% 18% 0%)' },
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
      transition={{ duration: 0.55, delay, ease: CINEMATIC_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Word-by-Word Heading Reveal with Optional Purple/Gold Highlight Words  */
/* -------------------------------------------------------------------------- */
export function RevealHeading({
  text,
  className = '',
  delay = 0,
  highlightWords = [],
  highlightTone = 'purple',
}: {
  text: string;
  className?: string;
  delay?: number;
  highlightWords?: string[];
  highlightTone?: 'purple' | 'gold';
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));
  const highlightClass =
    highlightTone === 'gold'
      ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] bg-clip-text text-transparent'
      : 'bg-gradient-to-r from-[#C084FC] to-[#8B5CF6] bg-clip-text text-transparent';

  return (
    <h2 ref={ref} className={className}>
      {words.map((word, i) => {
        const clean = word.replace(/[.,!?]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <motion.span
            key={`${word}-${i}`}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, filter: 'blur(4px)' }}
            animate={revealed ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
            transition={{
              duration: 0.42,
              delay: delay + i * 0.04,
              ease: CINEMATIC_EASE,
            }}
            className={`inline-block mr-[0.26em] last:mr-0 ${isHighlighted ? highlightClass : ''}`}
          >
            {word}
          </motion.span>
        );
      })}
    </h2>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Expanding Purple / Gold Luxury Section Accent Line                     */
/* -------------------------------------------------------------------------- */
export function ExpandingGoldLine({
  className = 'w-16',
  delay = 0.1,
  tone = 'gold',
}: {
  className?: string;
  delay?: number;
  tone?: 'gold' | 'purple' | 'aurora';
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();

  const gradientClass =
    tone === 'aurora'
      ? 'bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D4AF37]'
      : tone === 'purple'
        ? 'bg-gradient-to-r from-[#8B5CF6] via-[#C084FC] to-[#D4AF37]/80'
        : 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#8B5CF6]/70';

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
      animate={revealed ? { scaleX: 1, opacity: 1 } : undefined}
      transition={{ duration: 0.52, delay, ease: CINEMATIC_EASE }}
      style={{ transformOrigin: 'left' }}
      className={`h-[2px] rounded-full ${gradientClass} ${className}`}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Smooth Atmospheric Section Transition Divider                          */
/* -------------------------------------------------------------------------- */
export function SectionTransitionGlow() {
  return (
    <div
      aria-hidden="true"
      className="relative h-px w-full overflow-hidden pointer-events-none"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/35 via-[#D4AF37]/20 to-transparent" />
    </div>
  );
}
