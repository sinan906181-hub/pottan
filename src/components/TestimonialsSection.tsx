import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { CINEMATIC_EASE, RevealHeading, useSafeViewportReveal } from './motion/MotionPrimitives';
import { ScrambleText, TypewriterText, WordReveal } from './motion/TextAnimations';

interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  outcome: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Sahal transformed our raw launch footage into a cinematic brand film and matching thumbnail system. Retention jumped immediately and every frame felt intentional.',
    name: 'Tariq Al-Mansoor',
    role: 'Creative Producer',
    company: 'Kinetik Motorsport',
    outcome: '+38% Avg Video Retention',
  },
  {
    id: 't2',
    quote:
      'Rare blend of speed and visual taste. From poster key art to our minimal web showcase, Sahal delivered a cohesive identity that elevated our entire exhibition.',
    name: 'Elena Lindqvist',
    role: 'Curatorial Director',
    company: 'Gallery of Minimalism',
    outcome: 'Sold-Out Exhibition Launch',
  },
  {
    id: 't3',
    quote:
      'Our YouTube thumbnails and visual direction needed discipline without looking generic. Sahal rebuilt our keyframe aesthetic and doubled click-through performance.',
    name: 'Daniel Brooks',
    role: 'Channel Lead',
    company: 'Framecraft Media',
    outcome: '9.4% Average CTR Across 18 Videos',
  },
];

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(ref);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const current = TESTIMONIALS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section className="relative py-16 sm:py-24 border-b border-[#9DFF3F]/[0.14] bg-[#08080A]">
      <div ref={ref} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={revealed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#9DFF3F] mb-2">
              <TypewriterText text="Testimonials" charSpeedMs={36} />
            </p>
            <RevealHeading
              text="Trusted by creators and modern studios"
              highlightWords={['modern', 'studios']}
              highlightTone="blue"
              revealStyle="word-mask"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="w-10 h-10 rounded-xl glass-surface text-[#A1A1A1] hover:text-[#9DFF3F] hover:border-[#B6FF55]/55 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="w-10 h-10 rounded-xl glass-surface text-[#A1A1A1] hover:text-[#9DFF3F] hover:border-[#B6FF55]/55 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="glass-surface rounded-2xl p-7 sm:p-10 min-h-[250px] flex flex-col justify-between gap-8"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.38, ease: CINEMATIC_EASE }}
              className="space-y-6"
            >
              <Quote className="w-7 h-7 text-[#9DFF3F]/75" />
              <blockquote className="font-display text-xl sm:text-2xl text-white/95 leading-relaxed max-w-4xl">
                <WordReveal
                  text={`\u201C${current.quote}\u201D`}
                  immediate
                  blur
                  stagger={0.02}
                  duration={0.4}
                />
              </blockquote>

              <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{current.name}</p>
                  <p className="text-xs text-[#A1A1A1]">
                    {current.role} · {current.company}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#9DFF3F] tabular-nums">
                  <ScrambleText text={current.outcome} immediate durationMs={640} />
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-2">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show testimonial ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-7 bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55]'
                      : 'w-2.5 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono-tabular text-xs text-[#A1A1A1]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(TESTIMONIALS.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
