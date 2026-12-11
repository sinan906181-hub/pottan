import React, { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  CINEMATIC_EASE,
  ElectricButton,
  MagneticWrapper,
  TextRoll,
} from './motion/MotionPrimitives';
import { LetterSlideReveal, ScrambleText } from './motion/TextAnimations';

const drawerListVariants = {
  closed: {
    transition: {
      staggerChildren: 0.035,
      staggerDirection: -1,
    },
  },
  open: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.1,
    },
  },
};

const drawerItemVariants = {
  closed: {
    opacity: 0,
    y: 16,
    filter: 'blur(4px)',
    transition: { duration: 0.18, ease: CINEMATIC_EASE },
  },
  open: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.28, ease: CINEMATIC_EASE },
  },
};

export function Navbar() {
  const { profile, settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');

  const navLinks = useMemo(
    () => settings.navigation.links.filter((link) => link.visible),
    [settings.navigation.links],
  );
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (mobileOpen || !settings.navigation.sticky) {
      if (navHidden) setNavHidden(false);
      return;
    }
    if (latest < 120) {
      setNavHidden(false);
    } else if (latest > prev + 6 && latest > 180) {
      setNavHidden(true);
    } else if (latest < prev - 4) {
      setNavHidden(false);
    }
  });

  useEffect(() => {
    const sectionIds = navLinks
      .filter((l) => l.href.startsWith('#'))
      .map((l) => l.href.slice(1));

    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (sectionIds.length === 0) return;

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 60;
      if (nearBottom) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const anchorLine = y + 140;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + y;
        if (top <= anchorLine) {
          current = id;
        }
      }
      setActiveId(current);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [navLinks]);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleSmoothNav = (e: React.MouseEvent, href: string) => {
    if (!href.startsWith('#')) {
      setMobileOpen(false);
      return;
    }
    e.preventDefault();
    const id = href.slice(1);
    setActiveId(id);
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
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
  };

  return (
    <>
      <motion.header
        onFocusCapture={() => setNavHidden(false)}
        initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: -18, opacity: 0 }}
        animate={{
          y: navHidden ? '-100%' : 0,
          opacity: 1,
        }}
        transition={{ duration: 0.35, ease: CINEMATIC_EASE }}
        className={`${settings.navigation.sticky ? 'sticky top-0' : 'relative'} z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#08080A]/92 backdrop-blur-xl border-b border-[#9DFF3F]/[0.18] shadow-[0_14px_40px_-10px_rgba(157,255,63,0.14),0_8px_28px_rgba(0,0,0,0.85)]'
            : 'bg-[#08080A]/55 backdrop-blur-md border-b border-white/[0.06]'
        }`}
      >
        {/* Subtle neon-lime accent hairline */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-[#9DFF3F]/55 to-transparent transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-45'
          }`}
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8 relative">
          {/* Brand wordmark */}
          <MagneticWrapper strength={0.14}>
            <motion.a
              href="#top"
              onClick={(e) => handleSmoothNav(e, '#top')}
              initial={shouldReduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.4, delay: 0.04, ease: CINEMATIC_EASE }}
              className="group font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#9DFF3F] rounded transition-all duration-200 hover:text-[#9DFF3F] hover:drop-shadow-[0_0_16px_rgba(157,255,63,0.4)]"
            >
              <ScrambleText text={profile.brandName} durationMs={540} immediate replayOnHover />
            </motion.a>
          </MagneticWrapper>

          {/* Desktop navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navLinks.map((link, idx) => {
              const targetId = link.href.startsWith('#') ? link.href.slice(1) : link.id;
              const isActive = activeId === targetId;
              return (
                <MagneticWrapper key={`${link.id}-${link.href}`} strength={0.12}>
                  <motion.a
                    href={link.href}
                    onClick={(e) => handleSmoothNav(e, link.href)}
                    initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, delay: 0.06 + idx * 0.035, ease: CINEMATIC_EASE }}
                    className={`group relative py-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#9DFF3F] rounded transition-all duration-200 ${
                      isActive
                        ? 'text-[#9DFF3F] drop-shadow-[0_0_12px_rgba(157,255,63,0.4)]'
                        : 'text-[#A1A1A1] hover:text-white'
                    }`}
                  >
                    <TextRoll>{link.label}</TextRoll>
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out" />
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] rounded-full shadow-[0_0_14px_rgba(157,255,63,0.6)]"
                      />
                    )}
                  </motion.a>
                </MagneticWrapper>
              );
            })}
          </nav>

          {/* Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {settings.navigation.showCta && (
              <div className="hidden md:inline-flex">
                <ElectricButton
                  href={settings.navigation.ctaHref}
                  onClick={(e) => handleSmoothNav(e, settings.navigation.ctaHref)}
                  variant="primary"
                  magneticStrength={0.16}
                  className="px-4 py-2 text-xs rounded-lg"
                >
                  {settings.navigation.ctaLabel}
                </ElectricButton>
              </div>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden relative z-50 inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#9DFF3F]/25 bg-[#0D0D0F]/85 text-white hover:border-[#B6FF55] hover:text-[#9DFF3F] focus-visible:outline-2 focus-visible:outline-[#9DFF3F] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Fullscreen Cinematic Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-fullscreen-menu"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, clipPath: 'circle(0% at calc(100% - 2.25rem) 2rem)' }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, clipPath: 'circle(150% at calc(100% - 2.25rem) 2rem)' }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    clipPath: 'circle(0% at calc(100% - 2.25rem) 2rem)',
                    transition: { duration: 0.36, delay: 0.08, ease: CINEMATIC_EASE },
                  }
            }
            transition={{ duration: 0.44, ease: CINEMATIC_EASE }}
            className="md:hidden fixed inset-0 z-50 bg-[#08080A]/98 backdrop-blur-2xl flex flex-col justify-between p-6 pt-20 overflow-y-auto"
          >
            {/* Neon-Lime Ambient Light Reveal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/4 right-0 w-72 h-72 rounded-full bg-[#9DFF3F]/12 blur-[110px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 left-0 w-64 h-64 rounded-full bg-[#B6FF55]/8 blur-[100px]"
            />

            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-5 inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#9DFF3F]/30 bg-[#0D0D0F] text-white hover:border-[#B6FF55] hover:text-[#9DFF3F] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.nav
              aria-label="Mobile Navigation"
              variants={drawerListVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="relative z-10 flex flex-col gap-2 my-auto"
            >
              {navLinks.map((link, idx) => {
                const targetId = link.href.startsWith('#') ? link.href.slice(1) : link.id;
                const isActive = activeId === targetId;
                return (
                  <motion.a
                    key={`${link.id}-${link.href}`}
                    href={link.href}
                    variants={drawerItemVariants}
                    onClick={(e) => handleSmoothNav(e, link.href)}
                    className={`group flex items-center justify-between py-3.5 px-4 rounded-xl border transition-all ${
                      isActive
                        ? 'text-[#9DFF3F] bg-[#9DFF3F]/10 border-[#9DFF3F]/45 shadow-[0_0_24px_rgba(157,255,63,0.18)]'
                        : 'text-white border-white/[0.06] hover:border-[#9DFF3F]/40 hover:bg-[#0D0D0F]'
                    }`}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono-tabular text-xs text-[#9DFF3F]">
                        <ScrambleText
                          text={String(idx + 1).padStart(2, '0')}
                          delay={0.08 + idx * 0.04}
                          durationMs={460}
                          immediate
                        />
                      </span>
                      <span className="font-display text-2xl font-bold tracking-tight">
                        <LetterSlideReveal
                          text={link.label}
                          delay={0.1 + idx * 0.04}
                          stagger={0.02}
                          immediate
                        />
                      </span>
                    </span>
                    <ArrowUpRight className="w-5 h-5 text-[#A1A1A1] group-hover:text-[#B6FF55] transition-colors" />
                  </motion.a>
                );
              })}

              {settings.navigation.showCta && (
                <motion.div variants={drawerItemVariants} className="pt-4">
                  <ElectricButton
                    href={settings.navigation.ctaHref}
                    onClick={(e) => handleSmoothNav(e, settings.navigation.ctaHref)}
                    variant="primary"
                    className="w-full py-3.5 px-5 text-sm"
                    icon={<ArrowUpRight className="w-4 h-4 text-[#9DFF3F] group-hover:text-[#08080A] transition-colors" />}
                  >
                    {settings.navigation.ctaLabel}
                  </ElectricButton>
                </motion.div>
              )}
            </motion.nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="relative z-10 pt-6 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#A1A1A1]"
            >
              <span className="text-white font-semibold">{profile.brandName}</span>
              <span>{profile.availability}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
