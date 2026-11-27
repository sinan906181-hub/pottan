import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ServiceItem } from '../types/portfolio';
import { PortfolioIcon } from './IconMap';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  RevealHeading,
  TiltCard,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';

function getAlternatingInitial(index: number, reduce: boolean) {
  if (reduce) return { opacity: 1, x: 0, y: 0 };
  const fromLeft = index % 2 === 0;
  return {
    opacity: 0,
    x: fromLeft ? -22 : 22,
    y: 12,
    filter: 'blur(4px)',
  };
}

function ServiceCard({
  service,
  index,
  shouldReduceMotion,
}: {
  service: ServiceItem;
  index: number;
  shouldReduceMotion: boolean;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(cardRef);
  const staggerDelay = (index % 3) * 0.08;

  return (
    <motion.div
      ref={cardRef}
      initial={getAlternatingInitial(index, shouldReduceMotion)}
      animate={revealed ? { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' } : undefined}
      transition={{
        duration: 0.52,
        delay: staggerDelay,
        ease: CINEMATIC_EASE,
      }}
      className="h-full"
    >
      <TiltCard
        tiltMax={2}
        hoverY={-6}
        hoverScale={1.015}
        showLightSweep
        spotlightTone="multi"
        className="group relative h-full glass-surface rounded-2xl p-7 flex flex-col justify-between gap-6 overflow-hidden transition-all duration-300 hover:border-[#EC4899]/55 hover:shadow-[0_24px_60px_-16px_rgba(124,58,237,0.44),0_0_28px_rgba(236,72,153,0.18),0_0_18px_rgba(6,182,212,0.16)]"
      >
        {/* Animated multi-hue top border highlight on hover */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#7C3AED] via-[#EC4899] via-[#06B6D4] to-[#F5B942] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out pointer-events-none"
        />

        <div className="relative z-10 space-y-5">
          <div className="flex items-center justify-between gap-4 relative">
            {/* Soft Glow Orb behind Icon on Hover */}
            <div
              aria-hidden="true"
              className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-gradient-to-tr from-[#7C3AED]/45 via-[#EC4899]/35 to-[#06B6D4]/40 blur-xl opacity-0 group-hover:opacity-100 group-hover:scale-125 transition-all duration-500 ease-out pointer-events-none"
            />

            {/* Independent Icon Entrance Animation */}
            <motion.div
              initial={
                shouldReduceMotion
                  ? { scale: 1, rotate: 0, opacity: 1 }
                  : { scale: 0.76, rotate: index % 2 === 0 ? -10 : 10, opacity: 0 }
              }
              animate={revealed ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
              transition={{
                duration: 0.46,
                delay: staggerDelay + 0.12,
                ease: CINEMATIC_EASE,
              }}
              className="relative z-10 w-12 h-12 rounded-xl bg-[#7C3AED]/14 border border-[#8B5CF6]/35 shadow-[0_0_24px_rgba(124,58,237,0.24)] flex items-center justify-center text-[#F5B942] transition-all duration-300 ease-out group-hover:scale-110 group-hover:rotate-6 group-hover:text-white group-hover:bg-gradient-to-br group-hover:from-[#7C3AED]/45 group-hover:to-[#EC4899]/35 group-hover:border-[#EC4899]/65 group-hover:shadow-[0_0_32px_rgba(236,72,153,0.4)]"
            >
              <PortfolioIcon name={service.iconName} className="w-5 h-5" />
            </motion.div>

            <span className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#8B5CF6]/45 group-hover:text-[#F5B942] group-hover:drop-shadow-[0_0_12px_rgba(245,185,66,0.55)] transition-all duration-300">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>

          {/* Expanding Accent Bar */}
          <div className="h-[2px] w-10 group-hover:w-full rounded-full bg-gradient-to-r from-[#F5B942] via-[#EC4899] to-[#06B6D4] transition-all duration-500 ease-out" />

          <div className="space-y-2.5">
            <h3 className="font-display text-xl font-semibold text-white group-hover:text-[#F5B942] transition-colors duration-200">
              {service.title}
            </h3>
            <p className="text-sm text-[#D4D4D8] leading-relaxed transition-transform duration-300 ease-out group-hover:-translate-y-1">
              {service.description}
            </p>
          </div>
        </div>

        {service.deliverables && (
          <div className="relative z-10 pt-4 border-t border-[#8B5CF6]/18 flex items-center justify-between gap-3 text-xs text-[#D4D4D8]">
            <span className="truncate">{service.deliverables}</span>
            <ArrowUpRight className="w-4 h-4 text-[#D4D4D8]/60 shrink-0 transition-all duration-200 group-hover:translate-x-1.5 group-hover:-translate-y-0.5 group-hover:text-[#F5B942]" />
          </div>
        )}
      </TiltCard>
    </motion.div>
  );
}

export function ServicesSection() {
  const { services } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const headerRevealed = useSafeViewportReveal(headerRef);

  return (
    <section id="services" className="relative py-16 sm:py-24 bg-[#09070D]/85 overflow-hidden">
      {/* Subtle multi-hue studio lighting */}
      <div
        aria-hidden="true"
        className="absolute top-16 right-[10%] w-80 h-80 rounded-full bg-gradient-to-tr from-[#7C3AED]/12 via-[#EC4899]/8 to-[#3B82F6]/10 blur-[90px] sm:blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute bottom-12 left-[8%] w-72 h-72 rounded-full bg-[#06B6D4]/[0.06] blur-[100px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div ref={headerRef} className="mb-12 max-w-2xl space-y-4">
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
            className="text-sm font-semibold text-[#F5B942]"
          >
            Services
          </motion.p>
          <RevealHeading
            text="Tailored creative solutions from concept to launch"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
          />
          <ExpandingGoldLine className="w-20" delay={0.14} tone="aurora" />
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.46, delay: 0.12, ease: CINEMATIC_EASE }}
            className="text-sm sm:text-base text-[#D4D4D8] max-w-xl leading-relaxed"
          >
            Structured production workflows designed for creators, brands, and teams seeking reliable quality.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              shouldReduceMotion={Boolean(shouldReduceMotion)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
