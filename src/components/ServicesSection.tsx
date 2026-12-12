import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ServiceItem } from '../types/portfolio';
import { PortfolioIcon } from './IconMap';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  TiltCard,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';
import {
  Letter3DReveal,
  LineByLineReveal,
  ScrambleText,
} from './motion/TextAnimations';

function getAlternatingInitial(index: number, reduce: boolean) {
  if (reduce) return { opacity: 1, x: 0, y: 0, rotateY: 0 };
  const fromLeft = index % 2 === 0;
  return {
    opacity: 0,
    x: fromLeft ? -22 : 22,
    y: 16,
    rotateY: fromLeft ? 4 : -4,
    filter: 'blur(4px)',
  };
}

function ServiceMetricCounter({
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
  const target = match ? Number.parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';
  const hasAnimatedRef = useRef(false);
  const [num, setNum] = useState(() =>
    shouldReduceMotion || target === null ? (target ?? 0) : 0,
  );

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

  if (target === null) return <p className={className}>{rawValue}</p>;
  return (
    <p className={className}>
      {num}
      {suffix}
    </p>
  );
}

function ServiceCard({
  service,
  index,
  shouldReduceMotion,
  expanded,
  onToggleExpand,
  onHoverStart,
  onHoverEnd,
}: {
  service: ServiceItem;
  index: number;
  shouldReduceMotion: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(cardRef);
  const staggerDelay = (index % 3) * 0.08;

  return (
    <motion.div
      ref={cardRef}
      initial={getAlternatingInitial(index, shouldReduceMotion)}
      animate={
        revealed ? { opacity: 1, x: 0, y: 0, rotateY: 0, filter: 'blur(0px)' } : undefined
      }
      transition={{
        duration: 0.54,
        delay: staggerDelay,
        ease: CINEMATIC_EASE,
      }}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      className="h-full"
    >
      <TiltCard
        tiltMax={5}
        hoverY={-6}
        hoverScale={1.018}
        showLightSweep
        spotlightTone="blue"
        className="group relative h-full rounded-2xl bg-[#0D0D0F]/95 border border-white/[0.08] p-7 flex flex-col justify-between gap-6 overflow-hidden transition-all duration-300 hover:border-[#9DFF3F]/55 hover:shadow-[0_24px_60px_-16px_rgba(157,255,63,0.28),0_0_24px_rgba(182,255,85,0.14)]"
      >
        {/* Animated neon-lime top & bottom border drawing on hover */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#B6FF55] to-[#9DFF3F] scale-x-0 group-hover:scale-x-100 origin-right transition-transform duration-500 ease-out pointer-events-none"
        />

        <div className="relative z-10 space-y-5">
          {/* Top Row: Subtle Number + Top-Right Icon Box (matches reference card layout) */}
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono-tabular text-xs font-medium tracking-[0.12em] text-[#A1A1A1]/60 group-hover:text-[#9DFF3F] transition-colors">
              <ScrambleText
                text={String(index + 1).padStart(2, '0')}
                delay={staggerDelay + 0.05}
                durationMs={480}
              />
            </span>

            <motion.div
              initial={
                shouldReduceMotion
                  ? { scale: 1, rotate: 0, opacity: 1 }
                  : { scale: 0.8, rotate: index % 2 === 0 ? -8 : 8, opacity: 0 }
              }
              animate={revealed ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
              transition={{
                duration: 0.44,
                delay: staggerDelay + 0.1,
                ease: CINEMATIC_EASE,
              }}
              className="w-10 h-10 rounded-xl bg-[#141418] border border-white/[0.1] flex items-center justify-center text-[#A1A1A1] transition-all duration-300 ease-out group-hover:scale-110 group-hover:rotate-6 group-hover:text-[#9DFF3F] group-hover:bg-[#9DFF3F]/15 group-hover:border-[#9DFF3F]/65 group-hover:shadow-[0_0_22px_rgba(157,255,63,0.3)]"
            >
              <PortfolioIcon name={service.iconName} className="w-4 h-4" />
            </motion.div>
          </div>

          <div className="space-y-3 pt-1">
            <h3 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-white group-hover:text-[#9DFF3F] transition-colors duration-200">
              <Letter3DReveal
                text={service.title}
                staggerPattern="wave"
                delay={staggerDelay + 0.08}
                stagger={0.022}
              />
            </h3>
            <p className="text-sm text-[#A1A1A1] leading-relaxed transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
              {service.description}
            </p>
          </div>
        </div>

        {/* Interactive Deliverables + Smooth Accordion Expansion */}
        <div className="relative z-10 pt-4 border-t border-white/[0.08] space-y-3">
          {service.deliverables && (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={expanded}
              className="w-full flex items-center justify-between gap-3 text-xs text-[#A1A1A1] hover:text-white transition-colors text-left cursor-pointer"
            >
              <span className="truncate">{service.deliverables}</span>
              <span className="inline-flex items-center gap-1 shrink-0 text-[#9DFF3F]">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
          )}

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: CINEMATIC_EASE }}
                className="overflow-hidden"
              >
                <div className="pt-2 space-y-2 border-t border-[#9DFF3F]/[0.14] text-xs text-[#A1A1A1]">
                  <p className="leading-relaxed">
                    Includes structured creative briefing, iterative studio checkpoints, and production-ready masters tailored to your channels.
                  </p>
                  <a
                    href="#contact"
                    onClick={(e) => {
                      const target = document.getElementById('contact');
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
                      window.history.replaceState(null, '', '#contact');
                    }}
                    className="group/book inline-flex items-center gap-1.5 font-semibold text-[#9DFF3F] hover:text-[#B6FF55] transition-colors"
                  >
                    <span>Book {service.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/book:translate-x-0.5 group-hover/book:-translate-y-0.5" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </TiltCard>
    </motion.div>
  );
}

export function ServicesSection() {
  const { services, profile, settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const sectionRef = useRef<HTMLElement | null>(null);
  const statsRowRef = useRef<HTMLDivElement | null>(null);
  const statsRevealed = useSafeViewportReveal(statsRowRef, { threshold: 0.05 });

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredService, setHoveredService] = useState<ServiceItem | null>(null);

  // Desktop cursor-following floating studio preview badge
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    pointerX.set(e.clientX + 20);
    pointerY.set(e.clientY + 20);
  };

  const extractNumber = (val: string, fallback: string) => {
    const match = val.match(/\d+\+?/);
    return match ? match[0] : fallback;
  };

  const serviceStats = [
    { value: extractNumber(profile.statsProjects, '140+'), label: 'Projects Delivered' },
    { value: extractNumber(profile.statsClients, '65+'), label: 'Clients Served' },
    { value: `${extractNumber(profile.statsYears, '1')}+`, label: 'Year Experience' },
    { value: '100%', label: 'Client Satisfaction' },
  ];

  return (
    <section
      ref={sectionRef}
      id="services"
      onMouseMove={handleMouseMove}
      className="relative py-16 sm:py-24 bg-[#050505] overflow-hidden"
    >
      {/* Subtle Neon-Lime Studio Lighting */}
      <div
        aria-hidden="true"
        className="absolute top-16 right-[10%] w-80 h-80 rounded-full bg-gradient-to-tr from-[#9DFF3F]/[0.06] via-[#B6FF55]/[0.03] to-transparent blur-[110px] pointer-events-none"
      />

      {/* Desktop Cursor-Following Service Preview Overlay */}
      {isDesktopPointer && !shouldReduceMotion && (
        <AnimatePresence>
          {hoveredService && (
            <motion.div
              key={hoveredService.id}
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.18, ease: CINEMATIC_EASE }}
              style={{ left: smoothX, top: smoothY }}
              className="fixed z-40 pointer-events-none w-52 rounded-xl overflow-hidden bg-[#08080A]/95 border border-[#9DFF3F]/35 shadow-[0_16px_44px_rgba(0,0,0,0.9),0_0_24px_rgba(157,255,63,0.18)] p-3 space-y-2 backdrop-blur-md"
            >
              <div className="aspect-[16/9] rounded-lg overflow-hidden bg-[#0D0D0F] border border-[#9DFF3F]/20">
                <MediaFrame
                  src={settings.images.servicesStudioUrl}
                  alt=""
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-white truncate">{hoveredService.title}</span>
                <span className="text-[#9DFF3F] shrink-0">Click details</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Centered Eyebrow matching reference */}
        <div className="flex items-center justify-center gap-3 mb-8 text-[11px] font-mono-tabular tracking-[0.22em] uppercase text-[#A1A1A1]/80">
          <span aria-hidden="true" className="w-6 h-px bg-white/20" />
          <span>WHAT I OFFER</span>
          <span aria-hidden="true" className="w-6 h-px bg-white/20" />
        </div>

        {/* Two-Column Oversized Stacked Heading + Right Subtext */}
        <div className="mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <h2
              data-cursor="heading"
              className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.9] text-[clamp(2.4rem,5.4vw,4.15rem)]"
            >
              <span className="block text-white">SERVICES</span>
              <span className="block text-[#9DFF3F] drop-shadow-[0_0_22px_rgba(157,255,63,0.22)]">
                &amp; EXPERTISE
              </span>
            </h2>
            <ExpandingGoldLine className="w-24" delay={0.14} tone="blue" />
          </div>

          <div className="max-w-sm lg:text-right">
            <LineByLineReveal
              text="End-to-end digital solutions — from video editing and graphic design to posters, thumbnails, and web design."
              delay={0.12}
              stagger={0.08}
              lineClassName="text-sm text-[#A1A1A1] leading-relaxed"
            />
          </div>
        </div>

        {/* 3-Column Dark Minimal Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              shouldReduceMotion={Boolean(shouldReduceMotion)}
              expanded={expandedId === service.id}
              onToggleExpand={() =>
                setExpandedId((curr) => (curr === service.id ? null : service.id))
              }
              onHoverStart={() => setHoveredService(service)}
              onHoverEnd={() =>
                setHoveredService((curr) => (curr?.id === service.id ? null : curr))
              }
            />
          ))}
        </div>

        {/* Bottom 4-Card Metrics Row (matches reference) */}
        <div
          ref={statsRowRef}
          className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          {serviceStats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              animate={statsRevealed ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: CINEMATIC_EASE }}
              className="group rounded-2xl bg-[#0D0D0F]/95 border border-white/[0.08] px-5 py-6 text-center transition-all duration-300 hover:border-[#9DFF3F]/45 hover:shadow-[0_12px_36px_-14px_rgba(157,255,63,0.22)]"
            >
              <ServiceMetricCounter
                rawValue={stat.value}
                active={statsRevealed}
                delayMs={idx * 90}
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white tabular-nums group-hover:text-[#9DFF3F] transition-colors"
              />
              <p className="mt-1.5 text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#A1A1A1]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
