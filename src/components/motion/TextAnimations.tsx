import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { AnimationSpeed } from '../../types/portfolio';
import { CINEMATIC_EASE, useSafeViewportReveal } from './MotionPrimitives';

/* -------------------------------------------------------------------------- */
/*  Motion Pace Context (syncs typography animations with Admin speed setting) */
/* -------------------------------------------------------------------------- */
const TextPaceContext = createContext<number>(1);

export function TextAnimationPaceProvider({
  speed,
  children,
}: {
  speed: AnimationSpeed;
  children: React.ReactNode;
}) {
  const multiplier = speed === 'slow' ? 1.32 : speed === 'snappy' ? 0.72 : 1;
  return <TextPaceContext.Provider value={multiplier}>{children}</TextPaceContext.Provider>;
}

export function useTextPace(): number {
  return useContext(TextPaceContext);
}

/* -------------------------------------------------------------------------- */
/*  Shared Helpers: Safe Word-Grouped Splitting & Stagger Calculation         */
/* -------------------------------------------------------------------------- */
type StaggerPattern = 'linear' | 'center-out' | 'wave';

interface IndexedChar {
  char: string;
  globalIdx: number;
}

interface WordGroup {
  word: string;
  chars: IndexedChar[];
}

function splitWordsAndChars(text: string): { words: WordGroup[]; totalChars: number } {
  const rawWords = text.split(' ');
  let globalIdx = 0;
  const words: WordGroup[] = rawWords.map((word) => {
    const chars = Array.from(word).map((char) => {
      const item = { char, globalIdx };
      globalIdx += 1;
      return item;
    });
    return { word, chars };
  });
  return { words, totalChars: globalIdx };
}

function computeStaggerDelay(
  idx: number,
  total: number,
  step: number,
  pattern: StaggerPattern,
): number {
  if (total <= 1) return 0;
  if (pattern === 'center-out') {
    const mid = (total - 1) / 2;
    return Math.abs(idx - mid) * step;
  }
  if (pattern === 'wave') {
    const waveOffset = Math.sin((idx / total) * Math.PI) * step * 2.4;
    return idx * step * 0.75 + Math.abs(waveOffset);
  }
  return idx * step;
}

/* -------------------------------------------------------------------------- */
/*  Unified Letter Engine covering Modes 1, 2, 7, 9, 10, 11, 12, 13, 14, 15   */
/* -------------------------------------------------------------------------- */
export type LetterAnimationVariant =
  | 'char-reveal'
  | 'letter-slide'
  | 'letter-mask'
  | 'blur-sharp'
  | 'scale-normal'
  | 'fade-slide'
  | 'rotate-letters'
  | 'flip-x'
  | 'flip-y'
  | '3d-reveal'
  | 'staggered';

interface KineticLettersProps {
  text: string;
  variant?: LetterAnimationVariant;
  slideDirection?: 'alternating' | 'left' | 'right' | 'up' | 'down';
  staggerPattern?: StaggerPattern;
  delay?: number;
  stagger?: number;
  duration?: number;
  immediate?: boolean;
  hoverAccent?: boolean;
  highlightWords?: string[];
  highlightClassName?: string;
  className?: string;
  letterClassName?: string;
}

export function KineticLetters({
  text,
  variant = 'char-reveal',
  slideDirection = 'alternating',
  staggerPattern = 'linear',
  delay = 0,
  stagger = 0.028,
  duration = 0.48,
  immediate = false,
  hoverAccent = false,
  highlightWords = [],
  highlightClassName = 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] bg-clip-text text-transparent',
  className = '',
  letterClassName = '',
}: KineticLettersProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();

  const revealed = immediate || Boolean(shouldReduceMotion) || viewportRevealed;
  const { words, totalChars } = useMemo(() => splitWordsAndChars(text), [text]);
  const highlightSet = useMemo(
    () => new Set(highlightWords.map((w) => w.toLowerCase())),
    [highlightWords],
  );

  const getInitialForChar = (idx: number) => {
    if (shouldReduceMotion) {
      return {
        opacity: 1,
        x: 0,
        y: 0,
        z: 0,
        scale: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        filter: 'blur(0px)',
      };
    }

    switch (variant) {
      case 'letter-slide': {
        const dir =
          slideDirection === 'alternating'
            ? (['left', 'up', 'right', 'down'] as const)[idx % 4]
            : slideDirection;
        return {
          opacity: 0,
          x: dir === 'left' ? -18 : dir === 'right' ? 18 : 0,
          y: dir === 'up' ? -16 : dir === 'down' ? 16 : 0,
          filter: 'blur(3px)',
        };
      }
      case 'letter-mask':
        return {
          opacity: 0.15,
          y: '115%',
        };
      case 'blur-sharp':
        return {
          opacity: 0,
          filter: 'blur(10px)',
          scale: 1.04,
        };
      case 'scale-normal':
        return {
          opacity: 0,
          scale: idx % 2 === 0 ? 1.24 : 0.78,
          filter: 'blur(4px)',
        };
      case 'fade-slide':
        return {
          opacity: 0,
          y: 16,
          x: -6,
        };
      case 'rotate-letters':
        return {
          opacity: 0,
          y: 12,
          rotate: idx % 2 === 0 ? -16 : 16,
          scale: 0.92,
        };
      case 'flip-x':
        return {
          opacity: 0,
          rotateX: -90,
          y: 8,
        };
      case 'flip-y':
        return {
          opacity: 0,
          rotateY: 90,
          scale: 0.94,
        };
      case '3d-reveal':
        return {
          opacity: 0,
          y: 18,
          z: -48,
          rotateX: 44,
          rotateY: idx % 2 === 0 ? -16 : 16,
          scale: 0.9,
          filter: 'blur(5px)',
        };
      case 'staggered':
        return {
          opacity: 0,
          y: 14,
          scale: 0.9,
          filter: 'blur(4px)',
        };
      case 'char-reveal':
      default:
        return {
          opacity: 0,
          y: 18,
          scale: 0.93,
          filter: 'blur(6px)',
        };
    }
  };

  const animateState = {
    opacity: 1,
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    rotate: 0,
    rotateX: 0,
    rotateY: 0,
    filter: 'blur(0px)',
  };

  const isMasked = variant === 'letter-mask';
  const has3D = variant === 'flip-x' || variant === 'flip-y' || variant === '3d-reveal';

  return (
    <span
      ref={ref}
      aria-label={text}
      className={`inline ${className}`}
      style={has3D ? { perspective: 900 } : undefined}
    >
      {words.map((wordGroup, wIdx) => {
        const cleanWord = wordGroup.word.replace(/[.,!?;:]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(cleanWord);

        return (
          <span
            key={`${wordGroup.word}-${wIdx}`}
            aria-hidden="true"
            className={`inline-block whitespace-nowrap ${
              wIdx < words.length - 1 ? 'mr-[0.26em]' : ''
            }`}
          >
            {wordGroup.chars.map(({ char, globalIdx }) => {
              const charDelay =
                delay * pace +
                computeStaggerDelay(globalIdx, totalChars, stagger * pace, staggerPattern);

              const spanEl = (
                <motion.span
                  key={`${char}-${globalIdx}`}
                  initial={getInitialForChar(globalIdx)}
                  animate={revealed ? animateState : undefined}
                  whileHover={
                    hoverAccent && !shouldReduceMotion
                      ? {
                          y: -3,
                          scale: 1.08,
                          rotate: globalIdx % 2 === 0 ? -3 : 3,
                          color: '#9DFF3F',
                        }
                      : undefined
                  }
                  transition={{
                    duration: duration * pace,
                    delay: charDelay,
                    ease: CINEMATIC_EASE,
                  }}
                  style={has3D ? { transformStyle: 'preserve-3d', transformPerspective: 800 } : undefined}
                  className={`inline-block will-change-transform ${
                    isHighlighted ? highlightClassName : ''
                  } ${letterClassName}`}
                >
                  {char}
                </motion.span>
              );

              if (isMasked) {
                return (
                  <span
                    key={`mask-${char}-${globalIdx}`}
                    className="inline-block overflow-hidden align-bottom"
                  >
                    {spanEl}
                  </span>
                );
              }

              return spanEl;
            })}
          </span>
        );
      })}
    </span>
  );
}

/* Semantic convenience components for each letter mode */
export const CharReveal = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="char-reveal" {...props} />
);

export const LetterSlideReveal = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="letter-slide" {...props} />
);

export const LetterMaskReveal = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="letter-mask" {...props} />
);

export const BlurSharpText = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="blur-sharp" {...props} />
);

export const ScaleNormalText = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="scale-normal" {...props} />
);

export const RotatingLetterReveal = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="rotate-letters" {...props} />
);

export const FlipLetterReveal = (
  props: Omit<KineticLettersProps, 'variant'> & { axis?: 'x' | 'y' },
) => {
  const { axis = 'x', ...rest } = props;
  return <KineticLetters variant={axis === 'y' ? 'flip-y' : 'flip-x'} {...rest} />;
};

export const Letter3DReveal = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="3d-reveal" {...props} />
);

export const StaggeredLetterText = (props: Omit<KineticLettersProps, 'variant'>) => (
  <KineticLetters variant="staggered" {...props} />
);

/* -------------------------------------------------------------------------- */
/*  3 & 4. Typewriter Effect + Reverse Typewriter + Typewriter Cycle          */
/* -------------------------------------------------------------------------- */
export function TypewriterText({
  text,
  delay = 0,
  charSpeedMs = 34,
  showCursor = true,
  hideCursorOnDone = true,
  immediate = false,
  className = '',
  cursorClassName = 'bg-[#9DFF3F] shadow-[0_0_8px_rgba(157,255,63,0.75)]',
}: {
  text: string;
  delay?: number;
  charSpeedMs?: number;
  showCursor?: boolean;
  hideCursorOnDone?: boolean;
  immediate?: boolean;
  className?: string;
  cursorClassName?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const active = immediate || viewportRevealed;

  const [count, setCount] = useState<number>(() => (shouldReduceMotion ? text.length : 0));
  const [done, setDone] = useState<boolean>(() => Boolean(shouldReduceMotion));

  useEffect(() => {
    if (shouldReduceMotion) {
      setCount(text.length);
      setDone(true);
      return;
    }
    if (!active) return;

    setCount(0);
    setDone(false);

    let timerId = 0;
    let cancelled = false;
    const chars = Array.from(text);

    const startTimer = window.setTimeout(() => {
      let i = 0;
      const step = () => {
        if (cancelled) return;
        i += 1;
        setCount(i);
        if (i >= chars.length) {
          setDone(true);
          return;
        }
        const curr = chars[i - 1];
        const variance = curr === ' ' ? 1.25 : curr === '.' || curr === ',' ? 2.4 : 0.85 + (i % 3) * 0.16;
        timerId = window.setTimeout(step, Math.max(16, charSpeedMs * pace * variance));
      };
      step();
    }, delay * 1000 * pace);

    // Guarantee complete text visibility even on slow/throttled tabs
    const safetyTimer = window.setTimeout(() => {
      setCount(chars.length);
      setDone(true);
    }, (delay + chars.length * 0.055 + 1.2) * 1000);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      window.clearTimeout(timerId);
      window.clearTimeout(safetyTimer);
    };
  }, [active, text, delay, charSpeedMs, pace, shouldReduceMotion]);

  const displayed = Array.from(text).slice(0, count).join('');

  return (
    <span ref={ref} aria-label={text} className={`inline-grid align-baseline ${className}`}>
      <span className="col-start-1 row-start-1 invisible select-none pointer-events-none" aria-hidden="true">
        {text}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 inline-flex items-baseline">
        <span>{displayed}</span>
        {showCursor && (!done || !hideCursorOnDone) && (
          <motion.span
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 0.72, repeat: Infinity, times: [0, 0.49, 0.5, 1] }}
            className={`inline-block w-[2px] h-[0.95em] ml-[2px] translate-y-[0.1em] shrink-0 ${cursorClassName}`}
          />
        )}
      </span>
    </span>
  );
}

export function ReverseTypewriterText({
  text,
  erasing,
  charSpeedMs = 26,
  className = '',
}: {
  text: string;
  erasing: boolean;
  charSpeedMs?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const chars = useMemo(() => Array.from(text), [text]);
  const [count, setCount] = useState(chars.length);

  useEffect(() => {
    if (shouldReduceMotion) {
      setCount(chars.length);
      return;
    }
    if (!erasing) {
      setCount(chars.length);
      return;
    }
    let idx = chars.length;
    const interval = window.setInterval(() => {
      idx -= 1;
      setCount(Math.max(0, idx));
      if (idx <= 0) {
        window.clearInterval(interval);
      }
    }, Math.max(14, charSpeedMs * pace));

    return () => window.clearInterval(interval);
  }, [erasing, chars, charSpeedMs, pace, shouldReduceMotion]);

  return (
    <span aria-label={text} className={`inline-grid align-baseline ${className}`}>
      <span className="col-start-1 row-start-1 invisible select-none pointer-events-none" aria-hidden="true">
        {text}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 inline-flex items-baseline">
        <span>{chars.slice(0, count).join('')}</span>
        {erasing && count > 0 && (
          <span className="inline-block w-[2px] h-[0.92em] ml-[2px] translate-y-[0.1em] bg-[#9DFF3F] shadow-[0_0_8px_rgba(157,255,63,0.75)]" />
        )}
      </span>
    </span>
  );
}

export function TypewriterCycle({
  phrases,
  typeSpeedMs = 46,
  eraseSpeedMs = 24,
  holdMs = 1700,
  startDelayMs = 900,
  className = '',
}: {
  phrases: string[];
  typeSpeedMs?: number;
  eraseSpeedMs?: number;
  holdMs?: number;
  startDelayMs?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(() =>
    shouldReduceMotion ? (phrases[0]?.length ?? 0) : 0,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [started, setStarted] = useState(() => Boolean(shouldReduceMotion));

  useEffect(() => {
    if (shouldReduceMotion) {
      setStarted(true);
      setCharCount(phrases[0]?.length ?? 0);
      return;
    }
    const timer = window.setTimeout(() => setStarted(true), startDelayMs * pace);
    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion, startDelayMs, pace, phrases]);

  useEffect(() => {
    if (!started || shouldReduceMotion || phrases.length === 0) return;

    const current = phrases[phraseIdx] ?? '';
    const chars = Array.from(current);
    let timer = 0;

    if (!isDeleting && charCount < chars.length) {
      // Forward Typewriter
      timer = window.setTimeout(() => {
        setCharCount((c) => c + 1);
      }, typeSpeedMs * pace);
    } else if (!isDeleting && charCount >= chars.length) {
      // Hold full word before Reverse Typewriter
      timer = window.setTimeout(() => {
        setIsDeleting(true);
      }, holdMs);
    } else if (isDeleting && charCount > 0) {
      // Reverse Typewriter (erasing letter-by-letter backwards)
      timer = window.setTimeout(() => {
        setCharCount((c) => c - 1);
      }, eraseSpeedMs * pace);
    } else if (isDeleting && charCount === 0) {
      setIsDeleting(false);
      setPhraseIdx((prev) => (prev + 1) % phrases.length);
    }

    return () => window.clearTimeout(timer);
  }, [
    started,
    shouldReduceMotion,
    phrases,
    phraseIdx,
    charCount,
    isDeleting,
    typeSpeedMs,
    eraseSpeedMs,
    holdMs,
    pace,
  ]);

  const currentPhrase = phrases[phraseIdx] ?? '';
  const visibleSlice = shouldReduceMotion
    ? currentPhrase
    : Array.from(currentPhrase).slice(0, charCount).join('');

  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{visibleSlice}</span>
      {!shouldReduceMotion && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 0.72, repeat: Infinity, times: [0, 0.49, 0.5, 1] }}
          className="inline-block w-[2px] h-[0.92em] ml-1 translate-y-[0.1em] bg-[#9DFF3F] shadow-[0_0_8px_rgba(157,255,63,0.85)]"
        />
      )}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Word-by-Word Reveal + 11. Fade & Slide                                 */
/* -------------------------------------------------------------------------- */
export function WordReveal({
  text,
  delay = 0,
  stagger = 0.042,
  duration = 0.46,
  immediate = false,
  blur = true,
  highlightWords = [],
  className = '',
}: {
  text: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  immediate?: boolean;
  blur?: boolean;
  highlightWords?: string[];
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const revealed = immediate || Boolean(shouldReduceMotion) || viewportRevealed;

  const words = useMemo(() => text.split(' '), [text]);
  const highlightSet = useMemo(
    () => new Set(highlightWords.map((w) => w.toLowerCase())),
    [highlightWords],
  );

  return (
    <span ref={ref} aria-label={text} className={className}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,!?;:]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden mr-[0.26em] last:mr-0 align-bottom"
          >
            <motion.span
              initial={
                shouldReduceMotion
                  ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, y: 20, filter: blur ? 'blur(4px)' : 'blur(0px)' }
              }
              animate={
                revealed ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined
              }
              transition={{
                duration: duration * pace,
                delay: (delay + idx * stagger) * pace,
                ease: CINEMATIC_EASE,
              }}
              className={`inline-block ${
                isHighlighted
                  ? 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] bg-clip-text text-transparent drop-shadow-[0_0_16px_rgba(157,255,63,0.28)]'
                  : ''
              }`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Line-by-Line Reveal (splits multi-sentence/clause copy smoothly)       */
/* -------------------------------------------------------------------------- */
function splitIntoReadableLines(text: string): string[] {
  const explicit = text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicit.length > 1) return explicit;

  // Split into sentence/clause lines so paragraphs stagger naturally line-by-line
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
  if (sentences && sentences.length > 1) {
    return sentences.map((s) => s.trim()).filter(Boolean);
  }

  // Fallback for single long sentence: split balanced word chunks cleanly
  const words = text.split(' ');
  if (words.length <= 7) return [text];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function LineByLineReveal({
  text,
  lines,
  delay = 0,
  stagger = 0.085,
  immediate = false,
  className = '',
  lineClassName = '',
}: {
  text?: string;
  lines?: string[];
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  className?: string;
  lineClassName?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const revealed = immediate || Boolean(shouldReduceMotion) || viewportRevealed;

  const resolvedLines = useMemo(() => {
    if (lines && lines.length > 0) return lines;
    return splitIntoReadableLines(text || '');
  }, [lines, text]);

  return (
    <div ref={ref} className={`space-y-1 ${className}`}>
      {resolvedLines.map((line, idx) => (
        <div key={`${idx}-${line.slice(0, 12)}`} className="overflow-hidden">
          <motion.span
            initial={
              shouldReduceMotion
                ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                : { opacity: 0, y: 18, filter: 'blur(3px)' }
            }
            animate={revealed ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
            transition={{
              duration: 0.48 * pace,
              delay: (delay + idx * stagger) * pace,
              ease: CINEMATIC_EASE,
            }}
            className={`block ${lineClassName}`}
          >
            {line}
          </motion.span>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Clip-Path Text Reveal (with subtle Neon-Lime edge sweep)               */
/* -------------------------------------------------------------------------- */
export function ClipPathTextReveal({
  children,
  direction = 'left',
  delay = 0,
  duration = 0.56,
  immediate = false,
  showBeam = true,
  className = '',
}: {
  children: React.ReactNode;
  direction?: 'left' | 'bottom' | 'center';
  delay?: number;
  duration?: number;
  immediate?: boolean;
  showBeam?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const revealed = immediate || Boolean(shouldReduceMotion) || viewportRevealed;

  const initialClip =
    direction === 'bottom'
      ? 'inset(100% 0% 0% 0%)'
      : direction === 'center'
        ? 'inset(0% 50% 0% 50%)'
        : 'inset(0% 100% 0% 0%)';

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
            : { opacity: 0.2, clipPath: initialClip }
        }
        animate={revealed ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{
          duration: duration * pace,
          delay: delay * pace,
          ease: CINEMATIC_EASE,
        }}
      >
        {children}
      </motion.div>

      {showBeam && !shouldReduceMotion && revealed && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-20%', opacity: 0 }}
          animate={{ x: '120%', opacity: [0, 0.75, 0] }}
          transition={{ duration: (duration + 0.14) * pace, delay: delay * pace, ease: CINEMATIC_EASE }}
          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-[#9DFF3F]/35 to-transparent -skew-x-12"
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  11. Fade + Slide Reusable Container                                       */
/* -------------------------------------------------------------------------- */
export function FadeSlideText({
  children,
  direction = 'up',
  distance = 16,
  delay = 0,
  duration = 0.45,
  immediate = false,
  className = '',
}: {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const revealed = immediate || Boolean(shouldReduceMotion) || viewportRevealed;

  const initialOffset = shouldReduceMotion
    ? { opacity: 1, x: 0, y: 0 }
    : {
        opacity: 0,
        x: direction === 'left' ? -distance : direction === 'right' ? distance : 0,
        y: direction === 'up' ? distance : direction === 'down' ? -distance : 0,
      };

  return (
    <motion.div
      ref={ref}
      initial={initialOffset}
      animate={revealed ? { opacity: 1, x: 0, y: 0 } : undefined}
      transition={{ duration: duration * pace, delay: delay * pace, ease: CINEMATIC_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  16 & 17. Random Letter Scramble -> Scramble to Exact Correct Text         */
/*  Uses CSS inline-grid reservation for ZERO width jitter across fonts.      */
/* -------------------------------------------------------------------------- */
const ALPHA_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const LOWER_GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const NUM_GLYPHS = '0123456789';

function pickScrambleGlyph(original: string, stepSeed: number): string {
  if (original === ' ' || original === '·' || original === '-' || original === '&') {
    return original;
  }
  if (/[0-9]/.test(original)) {
    return NUM_GLYPHS[stepSeed % NUM_GLYPHS.length];
  }
  if (/[a-z]/.test(original)) {
    return LOWER_GLYPHS[stepSeed % LOWER_GLYPHS.length];
  }
  if (/[A-Z]/.test(original)) {
    return ALPHA_GLYPHS[stepSeed % ALPHA_GLYPHS.length];
  }
  return original;
}

export function ScrambleText({
  text,
  delay = 0,
  durationMs = 680,
  immediate = false,
  replayOnHover = false,
  triggerKey,
  className = '',
  scrambleColorClass = 'text-[#9DFF3F]',
}: {
  text: string;
  delay?: number;
  durationMs?: number;
  immediate?: boolean;
  replayOnHover?: boolean;
  triggerKey?: string | number;
  className?: string;
  scrambleColorClass?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const viewportRevealed = useSafeViewportReveal(ref);
  const shouldReduceMotion = useReducedMotion();
  const pace = useTextPace();
  const active = immediate || viewportRevealed;

  const targetChars = useMemo(() => Array.from(text), [text]);
  const [resolvedCount, setResolvedCount] = useState<number>(() =>
    shouldReduceMotion ? targetChars.length : 0,
  );
  const [renderedChars, setRenderedChars] = useState<string[]>(targetChars);
  const [runCount, setRunCount] = useState(0);
  const hasPlayedInitialRef = useRef(false);

  const runScramble = useCallback(() => {
    if (shouldReduceMotion) {
      setResolvedCount(targetChars.length);
      setRenderedChars(targetChars);
      return () => {};
    }

    let rafId = 0;
    let frameTick = 0;
    const effectiveDuration = Math.max(320, durationMs * pace);
    const scrambleLeadRatio = 0.22; // First 22% = pure Random Letter Scramble (#16), then Scramble -> Correct Text (#17)

    const delayTimer = window.setTimeout(() => {
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / effectiveDuration);
        frameTick += 1;

        const lockProgress =
          progress < scrambleLeadRatio
            ? 0
            : (progress - scrambleLeadRatio) / (1 - scrambleLeadRatio);
        const locked = Math.floor(lockProgress * targetChars.length);

        setResolvedCount(locked);

        // Throttle random glyph turnover slightly for crisp studio legibility
        if (frameTick % 2 === 0 || progress >= 1) {
          setRenderedChars(
            targetChars.map((ch, idx) => {
              if (idx < locked || progress >= 1) return ch;
              return pickScrambleGlyph(ch, idx * 7 + frameTick * 13);
            }),
          );
        }

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setResolvedCount(targetChars.length);
          setRenderedChars(targetChars);
        }
      };

      rafId = requestAnimationFrame(step);
    }, delay * 1000 * pace);

    // Failsafe guarantee: always resolves cleanly to exact target spelling
    const safetyTimer = window.setTimeout(() => {
      setResolvedCount(targetChars.length);
      setRenderedChars(targetChars);
    }, (delay + 1.4) * 1000);

    return () => {
      window.clearTimeout(delayTimer);
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
    };
  }, [targetChars, durationMs, delay, pace, shouldReduceMotion]);

  useEffect(() => {
    if (!active) return;
    hasPlayedInitialRef.current = true;
    return runScramble();
  }, [active, runScramble, triggerKey, runCount]);

  const handleMouseEnter = () => {
    if (!replayOnHover || shouldReduceMotion || !hasPlayedInitialRef.current) return;
    setRunCount((c) => c + 1);
  };

  return (
    <span
      ref={ref}
      aria-label={text}
      onMouseEnter={handleMouseEnter}
      className={`inline-grid align-baseline ${className}`}
    >
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 invisible select-none pointer-events-none"
      >
        {text}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 whitespace-pre-wrap">
        {renderedChars.map((ch, idx) => (
          <span
            key={idx}
            className={
              idx >= resolvedCount && !shouldReduceMotion
                ? `${scrambleColorClass} transition-colors duration-75`
                : 'transition-colors duration-150'
            }
          >
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}
