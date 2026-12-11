import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PROJECT_CATEGORIES, type ProjectCategory, type ProjectItem } from '../types/portfolio';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ElectricButton,
  ExpandingGoldLine,
  ImageReveal,
  RevealHeading,
  TiltCard,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';
import {
  BlurSharpText,
  LetterMaskReveal,
  ScrambleText,
} from './motion/TextAnimations';

type FilterTab = 'All' | ProjectCategory;

const FILTER_TABS: FilterTab[] = ['All', ...PROJECT_CATEGORIES];
const FEATURED_STUDIO_IMAGE = '/src/assets/images/portfolio_presentation_cinematic_1795497501171.jpg';

function ProjectCard({
  project,
  index,
  shouldReduceMotion,
  isDesktopPointer,
  onSelect,
}: {
  project: ProjectItem;
  index: number;
  shouldReduceMotion: boolean;
  isDesktopPointer: boolean;
  onSelect: (project: ProjectItem) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const revealed = useSafeViewportReveal(cardRef);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const mediaParallaxY = useTransform(scrollYProgress, [0, 1], [-10, 10]);

  // Subtle cursor-following image displacement inside card frame
  const imgX = useMotionValue(0);
  const imgY = useMotionValue(0);
  const smoothImgX = useSpring(imgX, { stiffness: 180, damping: 24 });
  const smoothImgY = useSpring(imgY, { stiffness: 180, damping: 24 });

  const handleMediaEnter = () => {
    if (project.mediaType === 'video' && isDesktopPointer && !shouldReduceMotion) {
      videoRef.current?.play().catch(() => {});
    }
  };

  const handleMediaMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopPointer || shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    imgX.set(-px * 10);
    imgY.set(-py * 8);
  };

  const handleMediaLeave = () => {
    imgX.set(0);
    imgY.set(0);
    if (project.mediaType === 'video' && videoRef.current) {
      videoRef.current.pause();
    }
  };

  const previewPoster =
    project.thumbnailUrl ||
    (project.mediaType === 'image' ? project.mediaUrl : FEATURED_STUDIO_IMAGE);

  return (
    <motion.article
      ref={cardRef}
      layout={!shouldReduceMotion}
      initial={
        shouldReduceMotion
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 26, scale: 0.97, filter: 'blur(4px)' }
      }
      animate={
        revealed
          ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
          : undefined
      }
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
      transition={{
        duration: 0.46,
        delay: Math.min((index % 3) * 0.06, 0.18),
        ease: CINEMATIC_EASE,
      }}
      className="h-full"
    >
      <TiltCard
        tiltMax={2.4}
        hoverY={-5}
        hoverScale={1.012}
        showLightSweep
        spotlightTone="blue"
        className="group rounded-2xl bg-[#0B0B0D]/95 border border-white/[0.08] overflow-hidden flex flex-col h-full transition-all duration-300 hover:border-[#9DFF3F]/55 hover:shadow-[0_24px_56px_-18px_rgba(157,255,63,0.28),0_0_24px_rgba(182,255,85,0.12)]"
      >
        {/* Media Container */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`Open project preview for ${project.title}`}
          onClick={() => onSelect(project)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(project);
            }
          }}
          onMouseEnter={handleMediaEnter}
          onMouseMove={handleMediaMove}
          onMouseLeave={handleMediaLeave}
          data-cursor="media"
          data-cursor-label="OPEN"
          data-cursor-preview={previewPoster}
          data-cursor-title={project.title}
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#08080A] cursor-pointer z-10 focus-visible:outline-2 focus-visible:outline-[#9DFF3F]"
        >
          <ImageReveal
            variant={index % 2 === 0 ? 'clip-bottom' : 'circle'}
            delay={Math.min((index % 3) * 0.04, 0.16)}
            className="w-full h-full"
          >
            <motion.div
              style={{
                y: isDesktopPointer && !shouldReduceMotion ? mediaParallaxY : 0,
                x: isDesktopPointer && !shouldReduceMotion ? smoothImgX : 0,
                translateY: isDesktopPointer && !shouldReduceMotion ? smoothImgY : 0,
              }}
              className="w-full h-full scale-[1.07]"
            >
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <MediaFrame
                  videoRef={videoRef}
                  src={project.mediaUrl}
                  poster={project.thumbnailUrl || FEATURED_STUDIO_IMAGE}
                  alt={project.title}
                  mediaType={project.mediaType}
                  muted
                  loop
                  autoPlay={false}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </ImageReveal>

          {/* Subtle Neon-Lime Cinematic Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#08080A]/85 via-[#08080A]/20 to-[#9DFF3F]/10 opacity-75 group-hover:opacity-95 transition-opacity duration-300 pointer-events-none" />

          {project.mediaType === 'video' && (
            <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#08080A]/85 border border-[#9DFF3F]/45 shadow-[0_0_16px_rgba(157,255,63,0.28)] group-hover:border-[#B6FF55] group-hover:bg-[#9DFF3F] transition-all flex items-center justify-center text-white group-hover:text-[#08080A] pointer-events-none">
              <Play className="w-4 h-4 fill-current" />
            </div>
          )}

          {/* Hover Slide-Up Title & Neon-Lime Prompt */}
          <div className="absolute inset-x-0 bottom-0 p-5 translate-y-2.5 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out pointer-events-none">
            <p className="text-xs font-semibold text-[#9DFF3F] mb-0.5 transition-all duration-300 delay-75 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0">
              {project.category} · Open Preview
            </p>
            <p className="font-display text-sm font-semibold text-white truncate">
              {project.title}
            </p>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 flex-1 flex flex-col justify-between gap-5 relative z-10">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-[#A1A1A1]">
              <span className="text-[#9DFF3F] font-semibold">
                <ScrambleText text={project.category} durationMs={480} replayOnHover />
              </span>
              {project.client && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{project.client}</span>
                </>
              )}
              {project.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </>
              )}
            </div>

            <h3 className="font-display text-xl font-semibold text-white leading-snug transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-[#9DFF3F]">
              <LetterMaskReveal text={project.title} delay={0.06} stagger={0.018} />
            </h3>

            <p className="text-sm text-[#A1A1A1] leading-relaxed line-clamp-2">
              {project.description}
            </p>
          </div>

          <div className="pt-2">
            <ElectricButton
              onClick={() => onSelect(project)}
              variant="primary"
              magneticStrength={0.14}
              className="px-4 py-2 text-xs sm:text-sm rounded-lg"
              icon={
                <ArrowUpRight className="w-4 h-4 text-[#9DFF3F] group-hover:text-[#08080A] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              }
            >
              View Project
            </ElectricButton>
          </div>
        </div>
      </TiltCard>
    </motion.article>
  );
}

export function PortfolioSection() {
  const { projects } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState<FilterTab>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();

  const headerRef = useRef<HTMLDivElement | null>(null);
  const headerRevealed = useSafeViewportReveal(headerRef);

  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  const activeIndex = selectedProject
    ? filteredProjects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const stepProject = useCallback(
    (delta: number) => {
      if (filteredProjects.length <= 1 || activeIndex === -1) return;
      const nextIdx =
        (activeIndex + delta + filteredProjects.length) % filteredProjects.length;
      setSelectedProject(filteredProjects[nextIdx]);
    },
    [filteredProjects, activeIndex],
  );

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      } else if (e.key === 'ArrowRight') {
        stepProject(1);
      } else if (e.key === 'ArrowLeft') {
        stepProject(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, stepProject]);

  return (
    <section id="portfolio" className="relative py-16 sm:py-24 bg-[#050505] overflow-hidden">
      {/* Subtle Neon-Lime Ambient Depth Glow */}
      <div
        aria-hidden="true"
        className="absolute top-28 left-[12%] w-80 h-80 rounded-full bg-[#9DFF3F]/[0.05] blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-24 right-[8%] w-72 h-72 rounded-full bg-[#B6FF55]/[0.035] blur-[100px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header + Filter Bar */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-xl space-y-3">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#A1A1A1]">
              <span aria-hidden="true" className="w-5 h-px bg-[#9DFF3F]/60" />
              <ScrambleText text="SELECTED CREATIVE WORKS" durationMs={520} replayOnHover />
            </p>
            <h2
              data-cursor="heading"
              className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.9] text-[clamp(2.4rem,5.4vw,4.15rem)]"
            >
              <span className="block text-white">FEATURED</span>
              <span className="block text-[#9DFF3F] drop-shadow-[0_0_22px_rgba(157,255,63,0.22)]">
                PROJECTS
              </span>
            </h2>
            <ExpandingGoldLine className="w-16" tone="blue" />
          </div>

          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, delay: 0.1, ease: CINEMATIC_EASE }}
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#0B0B0D] border border-white/[0.09]"
          >
            {FILTER_TABS.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-[#08080A] font-semibold' : 'text-[#A1A1A1] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#9DFF3F] border border-[#B6FF55]/70 shadow-[0_0_20px_rgba(157,255,63,0.35)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Empty State or Morphing 3-Column Responsive Grid */}
        {filteredProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-surface rounded-2xl p-12 text-center space-y-3"
          >
            <p className="font-display text-xl font-semibold text-white">
              No projects in {activeCategory} yet
            </p>
            <p className="text-sm text-[#A1A1A1]">
              Select another category to explore more work.
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout={!shouldReduceMotion}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  shouldReduceMotion={Boolean(shouldReduceMotion)}
                  isDesktopPointer={isDesktopPointer}
                  onSelect={setSelectedProject}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Cinematic Fullscreen Project Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(16px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="fixed inset-0 z-50 bg-[#08080A]/92 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              key={selectedProject.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, y: 20, filter: 'blur(6px)' }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, y: 12, filter: 'blur(4px)' }
              }
              transition={{ duration: 0.3, ease: CINEMATIC_EASE }}
              className="relative w-full max-w-4xl bg-[#0D0D0F] border border-[#9DFF3F]/30 rounded-2xl overflow-hidden shadow-[0_32px_100px_rgba(0,0,0,0.94),0_0_60px_rgba(157,255,63,0.14)] my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Neon-Lime Accent Hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9DFF3F]/80 to-transparent z-20"
              />

              <button
                type="button"
                aria-label="Close project preview"
                onClick={() => setSelectedProject(null)}
                className="btn-electric absolute top-4 right-4 z-20 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-video bg-[#08080A] w-full">
                <MediaFrame
                  src={selectedProject.mediaUrl}
                  poster={selectedProject.thumbnailUrl}
                  alt={selectedProject.title}
                  mediaType={selectedProject.mediaType}
                  controls
                  autoPlay={selectedProject.mediaType === 'video'}
                  muted={false}
                  className="w-full h-full object-contain bg-[#08080A]"
                />

                {filteredProjects.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous project"
                      onClick={() => stepProject(-1)}
                      className="btn-electric absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next project"
                      onClick={() => stepProject(1)}
                      className="btn-electric absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#A1A1A1]">
                  <span className="text-[#9DFF3F] font-semibold">
                    {selectedProject.category}
                  </span>
                  {selectedProject.client && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedProject.client}</span>
                    </>
                  )}
                  {selectedProject.year && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{selectedProject.year}</span>
                    </>
                  )}
                </div>

                <h3
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-white"
                >
                  <BlurSharpText text={selectedProject.title} immediate delay={0.05} stagger={0.018} />
                </h3>

                <p className="text-sm sm:text-base text-[#A1A1A1] leading-relaxed">
                  {selectedProject.description}
                </p>

                {selectedProject.projectUrl && (
                  <div className="pt-2">
                    <ElectricButton
                      href={selectedProject.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      className="px-5 py-2.5 text-sm"
                      icon={<ArrowUpRight className="w-4 h-4 text-[#9DFF3F] group-hover:text-[#08080A] transition-colors" />}
                    >
                      Open Live Project
                    </ElectricButton>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
