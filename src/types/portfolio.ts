export type ProjectCategory = 'Video' | 'Design' | 'Posters' | 'Thumbnails' | 'Web';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Video',
  'Design',
  'Posters',
  'Thumbnails',
  'Web',
];

export const ADMIN_EMAIL = 'msinank003@gmail.com';

export const FIELD_LIMITS = {
  brandName: 40,
  tagline: 140,
  heroTitle: 80,
  heroSubtitle: 100,
  heroIntro: 500,
  portraitUrl: 800,
  aboutIntro: 1200,
  aboutExperience: 600,
  aboutInterests: 600,
  aboutGoals: 600,
  personalSkillItem: 60,
  personalSkillsMaxCount: 12,
  statsValue: 20,
  location: 120,
  availability: 80,
  ctaHeading: 160,
  ctaSubtext: 400,
  email: 150,
  phone: 40,
  socialUrl: 300,
  skillTitle: 80,
  skillDescription: 320,
  serviceTitle: 80,
  serviceDescription: 400,
  serviceDeliverables: 240,
  iconName: 40,
  projectTitle: 120,
  projectDescription: 1000,
  projectClient: 100,
  projectYear: 20,
  mediaUrl: 800,
  projectUrl: 500,
  contactName: 100,
  contactMessage: 3000,
  ctaLabel: 40,
  navHref: 120,
  navId: 30,
  sectionLabel: 60,
  sectionHeading: 160,
  metaTitle: 140,
  metaDescription: 320,
  keywords: 300,
  footerCopyright: 140,
  maintenanceMessage: 240,
} as const;

export interface SiteProfile {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroIntro: string;
  portraitUrl: string;
  aboutIntro: string;
  aboutExperience: string;
  aboutInterests: string;
  aboutGoals: string;
  personalSkills: string[];
  statsYears: string;
  statsProjects: string;
  statsClients: string;
  location: string;
  availability: string;
}

export interface SiteContact {
  ctaHeading: string;
  ctaSubtext: string;
  email: string;
  phone: string;
  location: string;
  instagram: string;
  youtube: string;
  pinterest: string;
  behance: string;
  linkedin: string;
  xTwitter: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

export type AnimationSpeed = 'slow' | 'normal' | 'snappy';

export interface AdminShortcutConfig {
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  key: string;
}

export interface SiteSettings {
  home: {
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
  };
  about: {
    sectionLabel: string;
    sectionHeading: string;
  };
  images: {
    heroBackdropUrl: string;
    aboutStudioUrl: string;
    skillsStudioUrl: string;
    servicesStudioUrl: string;
    contactStudioUrl: string;
    ambientWavesUrl: string;
  };
  animations: {
    enablePageLoader: boolean;
    enableCustomCursor: boolean;
    enableScrollProgress: boolean;
    enableParallax: boolean;
    enableAmbientParticles: boolean;
    speed: AnimationSpeed;
  };
  theme: {
    bgPrimary: string;
    bgSecondary: string;
    cardSurface: string;
    purpleAccent: string;
    purpleGlow: string;
    goldAccent: string;
    goldHover: string;
    textPrimary: string;
    textMuted: string;
  };
  navigation: {
    ctaLabel: string;
    ctaHref: string;
    showCta: boolean;
    sticky: boolean;
    showFooterNav: boolean;
    links: NavLinkItem[];
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    keywords: string;
  };
  website: {
    showStatsStrip: boolean;
    showMarquee: boolean;
    showAbout: boolean;
    showSkills: boolean;
    showServices: boolean;
    showPortfolio: boolean;
    showContact: boolean;
    contactFormEnabled: boolean;
    footerCopyright: string;
    maintenanceMode: boolean;
    maintenanceMessage: string;
    adminShortcut: AdminShortcutConfig;
  };
}

export interface UploadedMediaFile {
  filename: string;
  url: string;
  mediaType: 'image' | 'video';
  size: number;
  modifiedAtMs?: number;
}

export interface SkillItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string;
  iconName: string;
  order: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  client: string;
  year: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  projectUrl: string;
  featured: boolean;
  order: number;
}

export type MessageStatus = 'unread' | 'read' | 'archived';

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  message: string;
  status: MessageStatus;
  createdAtMs: number;
}
