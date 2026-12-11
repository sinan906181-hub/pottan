import React, { useEffect, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { useIsDesktopPointer } from './motion/MotionPrimitives';

const PARTICLES = [
  { id: 1, left: '10%', top: '16%', size: 2, duration: 12, delay: 0, mobile: true, tone: 'blue' },
  { id: 2, left: '28%', top: '34%', size: 2.5, duration: 14, delay: 1.2, mobile: false, tone: 'brightBlue' },
  { id: 3, left: '48%', top: '20%', size: 2, duration: 13, delay: 0.8, mobile: true, tone: 'blue' },
  { id: 4, left: '68%', top: '28%', size: 2.5, duration: 13.5, delay: 1.8, mobile: false, tone: 'brightBlue' },
  { id: 5, left: '84%', top: '18%', size: 2, duration: 12.5, delay: 0.4, mobile: true, tone: 'softBlue' },
  { id: 6, left: '16%', top: '70%', size: 2, duration: 14, delay: 2.1, mobile: false, tone: 'blue' },
  { id: 7, left: '62%', top: '68%', size: 2, duration: 12.8, delay: 1.1, mobile: true, tone: 'brightBlue' },
  { id: 8, left: '88%', top: '76%', size: 2, duration: 13.8, delay: 0.7, mobile: false, tone: 'softBlue' },
];

const PARTICLE_TONES: Record<string, string> = {
  blue: 'bg-[#9DFF3F]/38 shadow-[0_0_8px_rgba(157,255,63,0.4)]',
  brightBlue: 'bg-[#B6FF55]/32 shadow-[0_0_8px_rgba(182,255,85,0.4)]',
  softBlue: 'bg-white/25 shadow-[0_0_6px_rgba(157,255,63,0.28)]',
};

export function BackgroundAtmosphere() {
  const { settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const showParticles = settings.animations.enableAmbientParticles && !shouldReduceMotion;
  const { scrollYProgress } = useScroll();
  const gridParallaxY = useTransform(scrollYProgress, [0, 1], [0, -36]);

  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(30);
  const smoothMouseX = useSpring(mouseX, { stiffness: 70, damping: 24 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 70, damping: 24 });
  const [hasMoved, setHasMoved] = useState(false);

  const mouseAmbientGlow = useMotionTemplate`radial-gradient(520px circle at ${smoothMouseX}% ${smoothMouseY}%, rgba(157, 255, 63, 0.05), rgba(182, 255, 85, 0.018) 45%, transparent 72%)`;

  useEffect(() => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    const onMove = (e: MouseEvent) => {
      mouseX.set((e.clientX / window.innerWidth) * 100);
      mouseY.set((e.clientY / window.innerHeight) * 100);
      if (!hasMoved) setHasMoved(true);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isDesktopPointer, shouldReduceMotion, mouseX, mouseY, hasMoved]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Subtle Flowing Light Waves Backdrop tinted monochrome */}
      <img
        src={settings.images.ambientWavesUrl}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-[0.04] grayscale contrast-125 mix-blend-screen [mask-image:radial-gradient(ellipse_90%_75%_at_50%_20%,#000_25%,transparent_100%)]"
      />

      {/* Precision Architectural Grid with subtle scroll parallax */}
      <motion.div
        style={{ y: shouldReduceMotion ? 0 : gridParallaxY }}
        className="absolute -inset-y-12 inset-x-0 bg-studio-grid opacity-30 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_20%,#000_40%,transparent_100%)]"
      />

      {/* Desktop Mouse-Reactive Subtle Neon-Lime Atmosphere */}
      {isDesktopPointer && !shouldReduceMotion && hasMoved && (
        <motion.div
          style={{ background: mouseAmbientGlow }}
          className="absolute inset-0 pointer-events-none"
        />
      )}

      {/* Restrained Neon-Lime Atmospheric Light Beams (Desktop only) */}
      {showParticles && (
        <>
          <div className="hidden md:block absolute -top-40 left-[18%] w-[360px] h-[820px] bg-gradient-to-b from-[#9DFF3F]/[0.04] via-[#B6FF55]/[0.015] to-transparent blur-3xl animate-beam-drift" />
          <div
            className="hidden md:block absolute top-[24%] right-[14%] w-[320px] h-[740px] bg-gradient-to-b from-[#B6FF55]/[0.028] via-[#9DFF3F]/[0.012] to-transparent blur-3xl animate-beam-drift"
            style={{ animationDelay: '-8s' }}
          />
        </>
      )}

      {/* Subtle Deep-Black + Restrained Neon Lime Glow Orbs (keeps ~90% canvas dark) */}
      <div className="absolute -top-36 -left-28 w-[340px] sm:w-[460px] h-[340px] sm:h-[460px] rounded-full bg-[#9DFF3F]/[0.055] blur-[85px] sm:blur-[120px] animate-gradient-drift" />
      <div
        className="hidden sm:block absolute top-[38%] -right-36 w-[440px] h-[440px] rounded-full bg-[#B6FF55]/[0.04] blur-[120px] animate-aurora-shift"
        style={{ animationDelay: '-5s' }}
      />
      <div
        className="absolute -bottom-40 left-[26%] w-[300px] sm:w-[420px] h-[300px] sm:h-[420px] rounded-full bg-[#9DFF3F]/[0.035] blur-[85px] sm:blur-[120px] animate-gradient-drift"
        style={{ animationDelay: '-9s' }}
      />

      {/* Subtle Film Grain */}
      <div className="absolute inset-0 bg-noise-overlay opacity-[0.02]" />

      {/* Subtle Moving Neon-Lime Micro-Particles */}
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
              opacity: [0.12, 0.42, 0.12],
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
