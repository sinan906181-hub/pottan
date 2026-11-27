import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CINEMATIC_EASE, MagneticWrapper } from './motion/MotionPrimitives';

const drawerListVariants = {
  closed: {
    transition: {
      staggerChildren: 0.03,
      staggerDirection: -1,
    },
  },
  open: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.04,
    },
  },
};

const drawerItemVariants = {
  closed: {
    opacity: 0,
    x: -14,
    transition: { duration: 0.16, ease: CINEMATIC_EASE },
  },
  open: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.22, ease: CINEMATIC_EASE },
  },
};

export function Navbar() {
  const { profile, settings } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');

  const navLinks = settings.navigation.links.filter((link) => link.visible);

  // Track navbar background scroll solidity & accurate active section position
  useEffect(() => {
    const sectionIds = navLinks
      .filter((l) => l.href.startsWith('#'))
      .map((l) => l.href.slice(1));

    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (sectionIds.length === 0) return;

      // If near the bottom of the page, highlight the last section (Contact)
      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 60;
      if (nearBottom) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const anchorLine = y + 130;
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

  // Lock background page scroll while mobile navigation drawer is open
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

  const handleSmoothNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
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
      target.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', href);
    }
  };

  return (
    <motion.header
      initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.42, ease: CINEMATIC_EASE }}
      className={`${settings.navigation.sticky ? 'sticky top-0' : 'relative'} z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#050505]/94 backdrop-blur-xl border-b border-[#8B5CF6]/28 shadow-[0_14px_40px_-10px_rgba(124,58,237,0.32),0_0_24px_rgba(6,182,212,0.12),0_8px_28px_rgba(0,0,0,0.75)]'
          : 'bg-[#050505]/55 backdrop-blur-md border-b border-[#8B5CF6]/14 shadow-[0_10px_30px_-12px_rgba(124,58,237,0.18)]'
      }`}
    >
      {/* Subtle multi-hue accent strip underneath navbar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/60 via-[#EC4899]/40 to-transparent transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-60'
        }`}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8 relative">
        {/* Brand wordmark */}
        <motion.a
          href="#top"
          onClick={(e) => handleSmoothNav(e, '#top')}
          initial={shouldReduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
          transition={{ duration: 0.4, delay: 0.05, ease: CINEMATIC_EASE }}
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F5B942] rounded transition-all duration-200 hover:drop-shadow-[0_0_14px_rgba(139,92,246,0.65)]"
        >
          {profile.brandName}
        </motion.a>

        {/* Desktop navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navLinks.map((link, idx) => {
            const targetId = link.href.startsWith('#') ? link.href.slice(1) : link.id;
            const isActive = activeId === targetId;
            return (
              <motion.a
                key={`${link.id}-${link.href}`}
                href={link.href}
                onClick={(e) => handleSmoothNav(e, link.href)}
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.08 + idx * 0.035, ease: CINEMATIC_EASE }}
                className={`group relative py-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F5B942] rounded transition-all duration-200 ${
                  isActive
                    ? 'text-white drop-shadow-[0_0_12px_rgba(245,185,66,0.45)]'
                    : 'text-[#D4D4D8] hover:text-white'
                }`}
              >
                {link.label}
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#06B6D4] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out" />
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5B942] rounded-full shadow-[0_0_14px_rgba(245,185,66,0.75)]"
                  />
                )}
              </motion.a>
            );
          })}
        </nav>

        {/* Magnetic Gold CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {settings.navigation.showCta && (
            <MagneticWrapper className="hidden md:inline-flex">
              <motion.a
                href={settings.navigation.ctaHref}
                onClick={(e) => handleSmoothNav(e, settings.navigation.ctaHref)}
                initial={shouldReduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.2, ease: CINEMATIC_EASE }}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                className="btn-light-sweep inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg bg-[#F5B942] text-[#050505] hover:bg-[#EAB308] hover:shadow-[0_0_26px_rgba(245,185,66,0.52)] focus-visible:outline-2 focus-visible:outline-white transition-all duration-200 whitespace-nowrap shrink-0"
              >
                {settings.navigation.ctaLabel}
              </motion.a>
            </MagneticWrapper>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-[#7C3AED]/15 focus-visible:outline-2 focus-visible:outline-[#F5B942] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0, transition: { duration: 0.24, delay: 0.06, ease: CINEMATIC_EASE } }}
            transition={{ duration: 0.26, ease: CINEMATIC_EASE }}
            className="md:hidden overflow-hidden border-t border-[#8B5CF6]/22 bg-[#09070D]/98 backdrop-blur-xl max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <motion.div
              variants={drawerListVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="px-5 py-5 space-y-1.5"
            >
              {navLinks.map((link) => {
                const targetId = link.href.startsWith('#') ? link.href.slice(1) : link.id;
                const isActive = activeId === targetId;
                return (
                  <motion.a
                    key={`${link.id}-${link.href}`}
                    href={link.href}
                    variants={drawerItemVariants}
                    onClick={(e) => handleSmoothNav(e, link.href)}
                    className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-base font-medium transition-colors ${
                      isActive
                        ? 'text-[#F5B942] bg-[#7C3AED]/18 border border-[#8B5CF6]/30 shadow-[0_0_16px_rgba(124,58,237,0.22)]'
                        : 'text-[#D4D4D8] hover:text-white hover:bg-[#7C3AED]/10'
                    }`}
                  >
                    <span>{link.label}</span>
                  </motion.a>
                );
              })}
              {settings.navigation.showCta && (
                <motion.div variants={drawerItemVariants} className="pt-2">
                  <a
                    href={settings.navigation.ctaHref}
                    onClick={(e) => handleSmoothNav(e, settings.navigation.ctaHref)}
                    className="btn-light-sweep flex items-center justify-center w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#F5B942] text-[#050505] hover:bg-[#EAB308] transition-colors"
                  >
                    {settings.navigation.ctaLabel}
                  </a>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
