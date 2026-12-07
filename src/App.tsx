import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { BackgroundAtmosphere } from './components/BackgroundAtmosphere';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import { SkillsSection } from './components/SkillsSection';
import { AdminDashboard } from './components/admin/AdminDashboard';
import {
  CustomCursor,
  PageLoader,
  ScrollProgressBar,
  SectionTransitionGlow,
} from './components/motion/MotionPrimitives';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function AppRoutes() {
  const { profile, settings } = usePortfolio();
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    window.location.pathname.startsWith('/admin'),
  );

  const navigateTo = useCallback((path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setIsAdminRoute(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Hidden global Admin shortcut (configurable inside Admin Security settings)
  useEffect(() => {
    const shortcut = settings.website.adminShortcut;
    const targetKey = (shortcut?.key || 'E').toUpperCase();

    const onKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      if (isAdminRoute || activeEl?.dataset?.shortcutRecorder === 'true') {
        return;
      }

      const keyMatch =
        e.key.toUpperCase() === targetKey ||
        e.code === `Key${targetKey}` ||
        e.code === `Digit${targetKey}`;

      const isShortcut =
        e.ctrlKey === Boolean(shortcut?.ctrl) &&
        e.shiftKey === Boolean(shortcut?.shift) &&
        e.altKey === Boolean(shortcut?.alt) &&
        !e.metaKey &&
        keyMatch;

      if (isShortcut) {
        e.preventDefault();
        e.stopPropagation();
        navigateTo('/admin');
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isAdminRoute, navigateTo, settings.website.adminShortcut]);

  // Dynamic SEO metadata sync
  useEffect(() => {
    if (isAdminRoute) {
      document.title = `${profile.brandName} — Studio Access`;
      return;
    }
    document.title = settings.seo.metaTitle || `${profile.brandName} — ${profile.heroSubtitle} & Portfolio`;
    if (settings.seo.metaDescription) {
      upsertMeta('name', 'description', settings.seo.metaDescription);
    }
    if (settings.seo.keywords) {
      upsertMeta('name', 'keywords', settings.seo.keywords);
    }
    if (settings.seo.ogTitle) {
      upsertMeta('property', 'og:title', settings.seo.ogTitle);
      upsertMeta('name', 'twitter:title', settings.seo.ogTitle);
    }
    if (settings.seo.ogDescription) {
      upsertMeta('property', 'og:description', settings.seo.ogDescription);
      upsertMeta('name', 'twitter:description', settings.seo.ogDescription);
    }
    if (settings.seo.ogImage) {
      upsertMeta('property', 'og:image', settings.seo.ogImage);
    }
  }, [isAdminRoute, profile.brandName, profile.heroSubtitle, settings.seo]);

  const speedDuration =
    settings.animations.speed === 'slow'
      ? 0.55
      : settings.animations.speed === 'snappy'
        ? 0.2
        : 0.35;

  return (
    <AnimatePresence mode="wait">
      {isAdminRoute ? (
        <motion.div
          key="admin-view"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <AdminDashboard onBackToPublic={() => navigateTo('/')} />
        </motion.div>
      ) : (
        <motion.div
          key="public-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: speedDuration, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-screen bg-[var(--theme-bg-primary)] text-[var(--theme-text-primary)]"
        >
          {settings.animations.enablePageLoader && <PageLoader />}
          {settings.animations.enableScrollProgress && <ScrollProgressBar />}
          {settings.animations.enableCustomCursor && <CustomCursor />}
          <BackgroundAtmosphere />

          {settings.website.maintenanceMode && settings.website.maintenanceMessage && (
            <div className="relative z-50 bg-[#8B5CF6]/18 border-b border-[#8B5CF6]/35 px-4 py-2 text-center text-xs font-medium text-white backdrop-blur-md">
              {settings.website.maintenanceMessage}
            </div>
          )}

          <Navbar />
          <main className="relative z-10">
            <HeroSection />
            {settings.website.showAbout && (
              <>
                <SectionTransitionGlow />
                <AboutSection />
              </>
            )}
            {settings.website.showSkills && (
              <>
                <SectionTransitionGlow />
                <SkillsSection />
              </>
            )}
            {settings.website.showServices && (
              <>
                <SectionTransitionGlow />
                <ServicesSection />
              </>
            )}
            {settings.website.showPortfolio && (
              <>
                <SectionTransitionGlow />
                <PortfolioSection />
              </>
            )}
            {settings.website.showContact && (
              <>
                <SectionTransitionGlow />
                <ContactSection />
              </>
            )}
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <PortfolioProvider>
          <AppRoutes />
        </PortfolioProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
