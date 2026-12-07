import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PROJECT_CATEGORIES, type ProjectCategory, type ProjectItem } from '../types/portfolio';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  ImageReveal,
  RevealHeading,
  TiltCard,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';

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
  const revealed = useSafeViewportReveal(cardRef);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const mediaParallaxY = useTransform(scrollYProgress, [0, 1], [-8, 8]);

  return (
    <motion.article
      ref={cardRef}
      initial={
        shouldReduceMotion
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 24, scale: 0.98 }
      }
      animate={
        revealed
          ? { opacity: 1, y: 0, scale: 1 }
          : undefined
      }
      transition={{
        duration: 0.45,
        delay: Math.min((index % 3) * 0.06, 0.2),
        ease: CINEMATIC_EASE,
      }}
      className="h-full"
    >
      <TiltCard
        tiltMax={2}
        hoverY={-5}
        hoverScale={1.012}
        showLightSweep
        spotlightTone="purple"
        className="group glass-surface glass-surface-hover rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:border-[#8B5CF6]/65 hover:shadow-[0_24px_56px_-18px_rgba(139,92,246,0.42),0_0_24px_rgba(168,85,247,0.18)]"
      >
        {/* Media Container */}
        <div
          onClick={() => onSelect(project)}
          data-cursor="media"
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0F] cursor-pointer z-10"
        >
          <ImageReveal
            variant={index % 2 === 0 ? 'clip-bottom' : 'fade'}
            delay={Math.min((index % 3) * 0.04, 0.16)}
            className="w-full h-full"
          >
            <motion.div
              style={{ y: isDesktopPointer && !shouldReduceMotion ? mediaParallaxY : 0 }}
              className="w-full h-full scale-[1.06]"
            >
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                <MediaFrame
                  src={project.mediaUrl}
                  poster={project.thumbnailUrl || FEATURED_STUDIO_IMAGE}
                  alt={project.title}
                  mediaType={project.mediaType}
                  muted
                  loop
                  autoPlay={project.mediaType === 'video'}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </ImageReveal>

          <div className="absolute inset-0 bg-gradient-to-t from-[#050507]/92 via-[#050507]/25 to-transparent opacity-70 group-hover:opacity-95 transition-opacity duration-300 pointer-events-none" />

          {project.mediaType === 'video' && (
            <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#050507]/80 border border-[#8B5CF6]/50 shadow-[0_0_16px_rgba(139,92,246,0.35)] flex items-center justify-center text-white pointer-events-none">
              <Play className="w-4 h-4 fill-white" />
            </div>
          )}

          {/* Hover Slide-Up Title & Gold Category */}
          <div className="absolute inset-x-0 bottom-0 p-5 translate-y-2.5 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out pointer-events-none">
            <p className="text-xs font-semibold text-[#D4AF37] mb-0.5 transition-all duration-300 delay-75 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0">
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
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <span className="text-[#D4AF37] font-semibold">{project.category}</span>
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

            <h3 className="font-display text-xl font-semibold text-white leading-snug transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-[#C084FC]">
              {project.title}
            </h3>

            <p className="text-sm text-[#A1A1AA] leading-relaxed line-clamp-2">
              {project.description}
            </p>
          </div>

          <div className="pt-2">
            <motion.button
              type="button"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => onSelect(project)}
              className="btn-light-sweep inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#0A0A0F]/80 text-white border border-[#8B5CF6]/40 group-hover:bg-gradient-to-r group-hover:from-[#8B5CF6] group-hover:to-[#A855F7] group-hover:border-[#D4AF37]/40 hover:shadow-[0_0_24px_rgba(139,92,246,0.45)] focus-visible:outline-2 focus-visible:outline-[#D4AF37] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Project
              <ArrowUpRight className="w-4 h-4 text-[#D4AF37] group-hover:text-[#F5D76E]" />
            </motion.button>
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

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  return (
    <section id="portfolio" className="relative py-16 sm:py-24 bg-[#08080D] overflow-hidden">
      {/* Subtle purple ambient glow */}
      <div
        aria-hidden="true"
        className="absolute top-28 left-[12%] w-80 h-80 rounded-full bg-[#8B5CF6]/10 blur-[105px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-24 right-[8%] w-72 h-72 rounded-full bg-[#A855F7]/8 blur-[100px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header + Filter Bar */}
        <div ref={headerRef} className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.4, ease: CINEMATIC_EASE }}
              className="text-sm font-semibold text-[#D4AF37] mb-2"
            >
              Projects
            </motion.p>
            <RevealHeading
              text="Selected creative works & digital builds"
              highlightWords={['digital', 'builds']}
              highlightTone="purple"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
            />
            <ExpandingGoldLine className="w-16 mt-3" />
          </div>

          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={headerRevealed ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, delay: 0.1, ease: CINEMATIC_EASE }}
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#111116]/95 border border-white/[0.08]"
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
                    isActive ? 'text-white font-semibold' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border border-[#D4AF37]/35 shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Empty State or Clean 3-Column Responsive Grid */}
        {filteredProjects.length === 0 ? (
          <div className="glass-surface rounded-2xl p-12 text-center space-y-3">
            <p className="font-display text-xl font-semibold text-white">
              No projects in {activeCategory} yet
            </p>
            <p className="text-sm text-[#A1A1AA]">
              Select another category to explore more work.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
          </div>
        )}
      </div>

      {/* Fullscreen Project Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="fixed inset-0 z-50 bg-[#050507]/92 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              className="relative w-full max-w-4xl bg-[#111116] border border-[#8B5CF6]/30 rounded-2xl overflow-hidden shadow-[0_28px_90px_rgba(0,0,0,0.9),0_0_60px_rgba(139,92,246,0.22)] my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close project preview"
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-[#050507]/80 border border-[#8B5CF6]/40 text-white hover:bg-gradient-to-r hover:from-[#8B5CF6] hover:to-[#A855F7] hover:border-[#D4AF37]/50 transition-all flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-video bg-[#050507] w-full">
                <MediaFrame
                  src={selectedProject.mediaUrl}
                  poster={selectedProject.thumbnailUrl}
                  alt={selectedProject.title}
                  mediaType={selectedProject.mediaType}
                  controls
                  autoPlay={selectedProject.mediaType === 'video'}
                  muted={false}
                  className="w-full h-full object-contain bg-[#050507]"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#A1A1AA]">
                  <span className="text-[#D4AF37] font-semibold">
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
                  {selectedProject.title}
                </h3>

                <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                  {selectedProject.description}
                </p>

                {selectedProject.projectUrl && (
                  <div className="pt-2">
                    <a
                      href={selectedProject.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-light-sweep inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 shadow-[0_0_24px_rgba(139,92,246,0.35)] hover:shadow-[0_0_32px_rgba(168,85,247,0.55)] transition-all"
                    >
                      Open Live Project
                      <ArrowUpRight className="w-4 h-4 text-[#F5D76E]" />
                    </a>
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
