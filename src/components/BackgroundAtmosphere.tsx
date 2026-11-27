import { motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';

const PARTICLES = [
  { id: 1, left: '10%', top: '16%', size: 2, duration: 12, delay: 0, mobile: true, tone: 'violet' },
  { id: 2, left: '28%', top: '34%', size: 2.5, duration: 14, delay: 1.2, mobile: false, tone: 'white' },
  { id: 3, left: '48%', top: '20%', size: 2, duration: 13, delay: 0.8, mobile: true, tone: 'gold' },
  { id: 4, left: '68%', top: '28%', size: 2.5, duration: 13.5, delay: 1.8, mobile: false, tone: 'violet' },
  { id: 5, left: '84%', top: '18%', size: 2, duration: 12.5, delay: 0.4, mobile: true, tone: 'white' },
  { id: 6, left: '16%', top: '70%', size: 2, duration: 14, delay: 2.1, mobile: false, tone: 'violet' },
  { id: 7, left: '62%', top: '68%', size: 2, duration: 12.8, delay: 1.1, mobile: true, tone: 'gold' },
  { id: 8, left: '88%', top: '76%', size: 2, duration: 13.8, delay: 0.7, mobile: false, tone: 'violet' },
];

const PARTICLE_TONES: Record<string, string> = {
  violet: 'bg-[#8B5CF6]/35',
  gold: 'bg-[#F5B942]/35',
  white: 'bg-white/25',
};

export function BackgroundAtmosphere() {
  const { settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const showParticles = settings.animations.enableAmbientParticles && !shouldReduceMotion;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Subtle Flowing Light Waves Backdrop */}
      <img
        src={settings.images.ambientWavesUrl}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-[0.1] mix-blend-screen [mask-image:radial-gradient(ellipse_90%_75%_at_50%_20%,#000_25%,transparent_100%)]"
      />

      {/* Architectural Grid */}
      <div className="absolute inset-0 bg-studio-grid opacity-35 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_20%,#000_40%,transparent_100%)]" />

      {/* Subtle Studio Light Beams (Desktop only) */}
      {showParticles && (
        <>
          <div className="hidden md:block absolute -top-40 left-[18%] w-[380px] h-[820px] bg-gradient-to-b from-[#7C3AED]/[0.07] via-[#8B5CF6]/[0.025] to-transparent blur-3xl animate-beam-drift" />
          <div
            className="hidden md:block absolute top-[24%] right-[14%] w-[320px] h-[740px] bg-gradient-to-b from-[#F5B942]/[0.035] via-[#7C3AED]/[0.03] to-transparent blur-3xl animate-beam-drift"
            style={{ animationDelay: '-8s' }}
          />
        </>
      )}

      {/* Tasteful Electric Purple & Gold Ambient Glows (Lighter blur on mobile) */}
      <div className="absolute -top-36 -left-28 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] rounded-full bg-[#7C3AED]/[0.1] blur-[70px] sm:blur-[110px] animate-gradient-drift" />
      <div
        className="hidden sm:block absolute top-[34%] -right-36 w-[460px] h-[460px] rounded-full bg-[#8B5CF6]/[0.08] blur-[110px] animate-aurora-shift"
        style={{ animationDelay: '-5s' }}
      />
      <div
        className="absolute -bottom-40 left-[26%] w-[300px] sm:w-[440px] h-[300px] sm:h-[440px] rounded-full bg-[#F5B942]/[0.04] blur-[70px] sm:blur-[110px] animate-gradient-drift"
        style={{ animationDelay: '-9s' }}
      />

      {/* Light Noise Texture */}
      <div className="absolute inset-0 bg-noise-overlay opacity-[0.02]" />

      {/* Tasteful Low-Opacity Floating Particles */}
      {showParticles &&
        PARTICLES.map((p, idx) => (
          <motion.span
            key={p.id}
            className={`absolute rounded-full ${
              p.mobile ? '' : 'hidden sm:block'
            } ${PARTICLE_TONES[p.tone]}`}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            animate={{
              y: [0, -16, 0],
              x: [0, idx % 2 === 0 ? 5 : -5, 0],
              opacity: [0.12, 0.4, 0.12],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
    </div>
  );
}
