import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  ImageReveal,
  RevealHeading,
  TiltCard,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';

export function AboutSection() {
  const { profile, settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(sectionRef);

  const detailRows = [
    { title: 'About Me', body: profile.aboutExperience },
    { title: 'My Interests', body: profile.aboutInterests },
    { title: 'My Goal', body: profile.aboutGoals },
  ];

  return (
    <section id="about" className="relative py-16 sm:py-24 bg-[#08080D] overflow-hidden">
      {/* Subtle purple ambient glow */}
      <div
        aria-hidden="true"
        className="absolute top-12 left-[6%] w-72 h-72 rounded-full bg-[#8B5CF6]/10 blur-[95px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 right-[8%] w-64 h-64 rounded-full bg-[#D4AF37]/[0.045] blur-[90px] pointer-events-none"
      />

      <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Section Heading & Expanding Purple Line */}
        <div className="mb-12 max-w-2xl space-y-3">
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={revealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
            className="text-sm font-semibold text-[#D4AF37]"
          >
            {settings.about.sectionLabel}
          </motion.p>
          <RevealHeading
            text={settings.about.sectionHeading}
            highlightWords={['digital', 'craft']}
            highlightTone="purple"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
          />
          <ExpandingGoldLine className="w-24" delay={0.14} tone="purple" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Floating Profile TiltCard */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
              animate={revealed ? { opacity: 1, y: 0, scale: 1 } : undefined}
              transition={{ duration: 0.5, delay: 0.1, ease: CINEMATIC_EASE }}
            >
              <TiltCard className="group glass-surface rounded-2xl p-6 sm:p-7 space-y-6 overflow-hidden transition-all duration-300 hover:border-[#8B5CF6]/50 hover:shadow-[0_22px_55px_-18px_rgba(139,92,246,0.32)]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/55 to-transparent pointer-events-none"
                />

                <div className="relative z-10 flex items-center gap-4">
                  <ImageReveal
                    variant="clip-bottom"
                    delay={0.12}
                    className="relative w-24 h-28 rounded-xl overflow-hidden border border-[#8B5CF6]/35 shrink-0 bg-[#0A0A0F] shadow-[0_0_28px_rgba(139,92,246,0.22)]"
                  >
                    <MediaFrame
                      src={profile.portraitUrl}
                      alt={profile.brandName}
                      className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#050507]/65 via-transparent to-[#8B5CF6]/15 pointer-events-none"
                    />
                  </ImageReveal>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-bold text-white truncate">
                      {profile.brandName}
                    </h3>
                    <p className="text-sm text-[#D4AF37] mt-0.5 truncate">
                      {profile.heroSubtitle}
                    </p>
                    <p className="text-xs text-[#A1A1AA] mt-1 truncate">
                      {profile.location}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 pt-5 border-t border-white/[0.08] space-y-3">
                  <p className="text-xs font-medium text-[#A1A1AA]">
                    Core Personal Strengths
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-white">
                    {profile.personalSkills.map((item, idx) => (
                      <motion.div
                        key={`${item}-${idx}`}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={revealed ? { opacity: 1, y: 0 } : undefined}
                        transition={{ duration: 0.36, delay: 0.14 + idx * 0.04, ease: CINEMATIC_EASE }}
                        className="flex items-baseline gap-2 min-w-0"
                      >
                        <span className="font-mono-tabular text-xs text-[#D4AF37] shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate">{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4 text-xs text-[#A1A1AA]">
                  <span>Status</span>
                  <span className="text-white font-medium">{profile.availability}</span>
                </div>
              </TiltCard>
            </motion.div>
          </div>

          {/* Editorial Bio + About Me / My Interests / My Goal Cards */}
          <div className="lg:col-span-7 space-y-8">
            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={revealed ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.48, delay: 0.08, ease: CINEMATIC_EASE }}
              className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed tracking-[0.01em]"
            >
              {profile.aboutIntro}
            </motion.p>

            <div className="grid grid-cols-1 gap-4">
              {detailRows.map((row, index) => (
                <motion.div
                  key={row.title}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  animate={revealed ? { opacity: 1, y: 0 } : undefined}
                  transition={{
                    duration: 0.46,
                    delay: 0.14 + index * 0.09,
                    ease: CINEMATIC_EASE,
                  }}
                  className="group glass-surface rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 hover:border-[#8B5CF6]/45 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_-18px_rgba(139,92,246,0.28)] transition-all duration-300"
                >
                  <h3 className="sm:col-span-4 font-display text-base font-semibold text-white group-hover:text-[#F5D76E] transition-colors">
                    {row.title}
                  </h3>
                  <p className="sm:col-span-8 text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                    {row.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
