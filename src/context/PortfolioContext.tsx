import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_CONTACT,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from '../data/defaultContent';
import {
  clampString,
  isHexColor,
  isSafeExternalUrl,
  isSafeMediaUrl,
  isSafeNavHref,
} from '../lib/firebase';
import {
  FIELD_LIMITS,
  type ContactMessageItem,
  type MessageStatus,
  type ProjectItem,
  type ServiceItem,
  type SiteContact,
  type SiteProfile,
  type SiteSettings,
  type SkillItem,
  type UploadedMediaFile,
} from '../types/portfolio';

interface PortfolioContextValue {
  profile: SiteProfile;
  contact: SiteContact;
  settings: SiteSettings;
  skills: SkillItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  messages: ContactMessageItem[];
  isLoadingPublic: boolean;
  authReady: boolean;
  isPasswordConfigured: boolean;
  isAdmin: boolean;
  signInAdmin: (password: string) => Promise<void>;
  setupAdminPassword: (password: string) => Promise<void>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveProfile: (next: SiteProfile) => Promise<void>;
  saveContact: (next: SiteContact) => Promise<void>;
  saveSettings: (next: SiteSettings) => Promise<void>;
  resetSettings: () => Promise<void>;
  saveSkill: (skill: Omit<SkillItem, 'id'> & { id?: string }) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  saveService: (service: Omit<ServiceItem, 'id'> & { id?: string }) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  saveProject: (project: Omit<ProjectItem, 'id'> & { id?: string }) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  submitContactMessage: (payload: { name: string; email: string; message: string }) => Promise<void>;
  updateMessageStatus: (id: string, status: MessageStatus) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  uploadMediaFile: (file: File) => Promise<{ url: string; mediaType: 'image' | 'video' }>;
  listUploadedFiles: () => Promise<UploadedMediaFile[]>;
  deleteUploadedFile: (filename: string) => Promise<void>;
  seedDefaultContent: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function makeSlugId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function mergeProfile(raw?: Record<string, unknown> | null): SiteProfile {
  if (!raw) return DEFAULT_PROFILE;
  const legacyPortraitUrls = new Set([
    '/src/assets/images/sahal_studio_portrait_1795449848728.jpg',
    '/src/assets/images/regenerated_image_1795497403700.png',
    '/src/assets/images/sahal_cinematic_portrait_1795710508884.jpg',
  ]);
  const rawPortrait = typeof raw.portraitUrl === 'string' ? raw.portraitUrl : '';
  return {
    brandName: String(raw.brandName ?? DEFAULT_PROFILE.brandName),
    tagline: String(raw.tagline ?? DEFAULT_PROFILE.tagline),
    heroTitle: String(raw.heroTitle ?? DEFAULT_PROFILE.heroTitle),
    heroSubtitle: String(raw.heroSubtitle ?? DEFAULT_PROFILE.heroSubtitle),
    heroIntro: String(raw.heroIntro ?? DEFAULT_PROFILE.heroIntro),
    portraitUrl:
      !rawPortrait || legacyPortraitUrls.has(rawPortrait)
        ? DEFAULT_PROFILE.portraitUrl
        : rawPortrait,
    aboutIntro: String(raw.aboutIntro ?? DEFAULT_PROFILE.aboutIntro),
    aboutExperience: String(raw.aboutExperience ?? DEFAULT_PROFILE.aboutExperience),
    aboutInterests: String(raw.aboutInterests ?? DEFAULT_PROFILE.aboutInterests),
    aboutGoals: String(raw.aboutGoals ?? DEFAULT_PROFILE.aboutGoals),
    personalSkills: Array.isArray(raw.personalSkills)
      ? raw.personalSkills.map(String)
      : DEFAULT_PROFILE.personalSkills,
    statsYears: String(raw.statsYears ?? DEFAULT_PROFILE.statsYears),
    statsProjects: String(raw.statsProjects ?? DEFAULT_PROFILE.statsProjects),
    statsClients: String(raw.statsClients ?? DEFAULT_PROFILE.statsClients),
    location:
      !raw.location || raw.location === 'Available Worldwide · Remote Studio'
        ? DEFAULT_PROFILE.location
        : String(raw.location),
    availability: String(raw.availability ?? DEFAULT_PROFILE.availability),
  };
}

function mergeContact(raw?: Record<string, unknown> | null): SiteContact {
  if (!raw) return DEFAULT_CONTACT;
  const legacyYoutube = 'https://www.youtube.com/channel/UCBL8Dawg35WZxhDpkk_xsdA';
  const legacyPinterest = 'https://pin.it/4L9dxd26h';
  const legacyLocation = 'Available Worldwide · Remote Studio';
  return {
    ctaHeading: String(raw.ctaHeading ?? DEFAULT_CONTACT.ctaHeading),
    ctaSubtext: String(raw.ctaSubtext ?? DEFAULT_CONTACT.ctaSubtext),
    email: String(raw.email ?? DEFAULT_CONTACT.email),
    phone: String(raw.phone ?? DEFAULT_CONTACT.phone),
    location:
      !raw.location || raw.location === legacyLocation
        ? DEFAULT_CONTACT.location
        : String(raw.location),
    instagram: String(raw.instagram ?? DEFAULT_CONTACT.instagram),
    youtube:
      !raw.youtube || raw.youtube === legacyYoutube
        ? DEFAULT_CONTACT.youtube
        : String(raw.youtube),
    pinterest:
      !raw.pinterest || raw.pinterest === legacyPinterest
        ? DEFAULT_CONTACT.pinterest
        : String(raw.pinterest),
    behance: String(raw.behance ?? DEFAULT_CONTACT.behance),
    linkedin: String(raw.linkedin ?? DEFAULT_CONTACT.linkedin),
    xTwitter: String(raw.xTwitter ?? DEFAULT_CONTACT.xTwitter),
  };
}

function mergeSettings(raw?: Record<string, unknown> | null): SiteSettings {
  if (!raw) return DEFAULT_SETTINGS;
  const home = (raw.home ?? {}) as Partial<SiteSettings['home']>;
  const about = (raw.about ?? {}) as Partial<SiteSettings['about']>;
  const images = (raw.images ?? {}) as Partial<SiteSettings['images']>;
  const animations = (raw.animations ?? {}) as Partial<SiteSettings['animations']>;
  const theme = (raw.theme ?? {}) as Partial<SiteSettings['theme']>;
  const navigation = (raw.navigation ?? {}) as Partial<SiteSettings['navigation']>;
  const seo = (raw.seo ?? {}) as Partial<SiteSettings['seo']>;
  const website = (raw.website ?? {}) as Partial<SiteSettings['website']>;

  const rawLinks = Array.isArray(navigation.links)
    ? navigation.links
    : DEFAULT_SETTINGS.navigation.links;

  return {
    home: {
      primaryCtaLabel: String(home.primaryCtaLabel ?? DEFAULT_SETTINGS.home.primaryCtaLabel),
      primaryCtaHref: String(home.primaryCtaHref ?? DEFAULT_SETTINGS.home.primaryCtaHref),
      secondaryCtaLabel: String(home.secondaryCtaLabel ?? DEFAULT_SETTINGS.home.secondaryCtaLabel),
      secondaryCtaHref: String(home.secondaryCtaHref ?? DEFAULT_SETTINGS.home.secondaryCtaHref),
    },
    about: {
      sectionLabel: String(about.sectionLabel ?? DEFAULT_SETTINGS.about.sectionLabel),
      sectionHeading: String(about.sectionHeading ?? DEFAULT_SETTINGS.about.sectionHeading),
    },
    images: {
      heroBackdropUrl: String(images.heroBackdropUrl ?? DEFAULT_SETTINGS.images.heroBackdropUrl),
      aboutStudioUrl:
        !images.aboutStudioUrl ||
        images.aboutStudioUrl === '/src/assets/images/about_designer_cinematic_1795497500566.jpg'
          ? DEFAULT_SETTINGS.images.aboutStudioUrl
          : String(images.aboutStudioUrl),
      skillsStudioUrl:
        !images.skillsStudioUrl ||
        images.skillsStudioUrl === '/src/assets/images/skills_workspace_cinematic_1795497500753.jpg'
          ? DEFAULT_SETTINGS.images.skillsStudioUrl
          : String(images.skillsStudioUrl),
      servicesStudioUrl:
        !images.servicesStudioUrl ||
        images.servicesStudioUrl === '/src/assets/images/services_agency_cinematic_1795497500718.jpg'
          ? DEFAULT_SETTINGS.images.servicesStudioUrl
          : String(images.servicesStudioUrl),
      contactStudioUrl: String(images.contactStudioUrl ?? DEFAULT_SETTINGS.images.contactStudioUrl),
      ambientWavesUrl: String(images.ambientWavesUrl ?? DEFAULT_SETTINGS.images.ambientWavesUrl),
    },
    animations: {
      enablePageLoader: animations.enablePageLoader ?? DEFAULT_SETTINGS.animations.enablePageLoader,
      enableCustomCursor: animations.enableCustomCursor ?? DEFAULT_SETTINGS.animations.enableCustomCursor,
      enableScrollProgress:
        animations.enableScrollProgress ?? DEFAULT_SETTINGS.animations.enableScrollProgress,
      enableParallax: animations.enableParallax ?? DEFAULT_SETTINGS.animations.enableParallax,
      enableAmbientParticles:
        animations.enableAmbientParticles ?? DEFAULT_SETTINGS.animations.enableAmbientParticles,
      speed:
        animations.speed === 'slow' || animations.speed === 'snappy' ? animations.speed : 'normal',
    },
    theme: {
      bgPrimary:
        !theme.bgPrimary || ['#050505', '#050507', '#040406'].includes(theme.bgPrimary.toUpperCase())
          ? DEFAULT_SETTINGS.theme.bgPrimary
          : String(theme.bgPrimary),
      bgSecondary:
        !theme.bgSecondary || ['#09070D', '#0A0A0F', '#0A0A0D'].includes(theme.bgSecondary.toUpperCase())
          ? DEFAULT_SETTINGS.theme.bgSecondary
          : String(theme.bgSecondary),
      cardSurface:
        !theme.cardSurface || ['#101014', '#111116', '#0A0A0D', '#0D0E13', '#0B0D12'].includes(theme.cardSurface.toUpperCase())
          ? DEFAULT_SETTINGS.theme.cardSurface
          : String(theme.cardSurface),
      purpleAccent:
        !theme.purpleAccent ||
        ['#7C3AED', '#8B5CF6', '#A855F7', '#00A8FF', '#00D9FF', '#0088E8'].includes(
          theme.purpleAccent.toUpperCase(),
        )
          ? DEFAULT_SETTINGS.theme.purpleAccent
          : String(theme.purpleAccent),
      purpleGlow:
        !theme.purpleGlow ||
        ['#8B5CF6', '#A855F7', '#C084FC', '#00D9FF', '#00A8FF', '#00C6FF'].includes(
          theme.purpleGlow.toUpperCase(),
        )
          ? DEFAULT_SETTINGS.theme.purpleGlow
          : String(theme.purpleGlow),
      goldAccent:
        !theme.goldAccent || ['#F5B942', '#D4AF37', '#00A8FF', '#00D9FF'].includes(theme.goldAccent.toUpperCase())
          ? DEFAULT_SETTINGS.theme.goldAccent
          : String(theme.goldAccent),
      goldHover:
        !theme.goldHover || ['#EAB308', '#F5D76E', '#00D9FF', '#00A8FF'].includes(theme.goldHover.toUpperCase())
          ? DEFAULT_SETTINGS.theme.goldHover
          : String(theme.goldHover),
      textPrimary: String(theme.textPrimary ?? DEFAULT_SETTINGS.theme.textPrimary),
      textMuted:
        !theme.textMuted || ['#D4D4D8', '#A1A1AA'].includes(theme.textMuted.toUpperCase())
          ? DEFAULT_SETTINGS.theme.textMuted
          : String(theme.textMuted),
    },
    navigation: {
      ctaLabel: String(navigation.ctaLabel ?? DEFAULT_SETTINGS.navigation.ctaLabel),
      ctaHref: String(navigation.ctaHref ?? DEFAULT_SETTINGS.navigation.ctaHref),
      showCta: navigation.showCta ?? DEFAULT_SETTINGS.navigation.showCta,
      sticky: navigation.sticky ?? DEFAULT_SETTINGS.navigation.sticky,
      showFooterNav: navigation.showFooterNav ?? DEFAULT_SETTINGS.navigation.showFooterNav,
      links: rawLinks.map((item, idx) => ({
        id: String((item as { id?: string })?.id ?? `nav-${idx}`),
        label: String((item as { label?: string })?.label ?? 'Link'),
        href: String((item as { href?: string })?.href ?? '#top'),
        visible: Boolean((item as { visible?: boolean })?.visible ?? true),
      })),
    },
    seo: {
      metaTitle: String(seo.metaTitle ?? DEFAULT_SETTINGS.seo.metaTitle),
      metaDescription: String(seo.metaDescription ?? DEFAULT_SETTINGS.seo.metaDescription),
      ogTitle: String(seo.ogTitle ?? DEFAULT_SETTINGS.seo.ogTitle),
      ogDescription: String(seo.ogDescription ?? DEFAULT_SETTINGS.seo.ogDescription),
      ogImage: String(seo.ogImage ?? DEFAULT_SETTINGS.seo.ogImage),
      keywords: String(seo.keywords ?? DEFAULT_SETTINGS.seo.keywords),
    },
    website: {
      showStatsStrip: website.showStatsStrip ?? DEFAULT_SETTINGS.website.showStatsStrip,
      showMarquee: website.showMarquee ?? DEFAULT_SETTINGS.website.showMarquee,
      showAbout: website.showAbout ?? DEFAULT_SETTINGS.website.showAbout,
      showSkills: website.showSkills ?? DEFAULT_SETTINGS.website.showSkills,
      showServices: website.showServices ?? DEFAULT_SETTINGS.website.showServices,
      showPortfolio: website.showPortfolio ?? DEFAULT_SETTINGS.website.showPortfolio,
      showContact: website.showContact ?? DEFAULT_SETTINGS.website.showContact,
      contactFormEnabled: website.contactFormEnabled ?? DEFAULT_SETTINGS.website.contactFormEnabled,
      footerCopyright: String(website.footerCopyright ?? DEFAULT_SETTINGS.website.footerCopyright),
      maintenanceMode: website.maintenanceMode ?? DEFAULT_SETTINGS.website.maintenanceMode,
      maintenanceMessage: String(
        website.maintenanceMessage ?? DEFAULT_SETTINGS.website.maintenanceMessage,
      ),
      adminShortcut: {
        ctrl: website.adminShortcut?.ctrl ?? DEFAULT_SETTINGS.website.adminShortcut.ctrl,
        shift: website.adminShortcut?.shift ?? DEFAULT_SETTINGS.website.adminShortcut.shift,
        alt: website.adminShortcut?.alt ?? DEFAULT_SETTINGS.website.adminShortcut.alt,
        key:
          typeof website.adminShortcut?.key === 'string' &&
          /^[A-Z0-9]$/.test(website.adminShortcut.key.trim().toUpperCase())
            ? website.adminShortcut.key.trim().toUpperCase()
            : DEFAULT_SETTINGS.website.adminShortcut.key,
      },
    },
  };
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE);
  const [contact, setContact] = useState<SiteContact>(DEFAULT_CONTACT);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [isLoadingPublic, setIsLoadingPublic] = useState(true);

  // Admin session token held strictly in React state (memory only, never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [tokenExpiresAt, setTokenExpiresAt] = useState<number>(0);
  const [authReady, setAuthReady] = useState(false);
  const [isPasswordConfigured, setIsPasswordConfigured] = useState(true);

  const isAdmin = Boolean(adminToken && tokenExpiresAt > Date.now());

  // Apply live Theme CSS variables whenever settings.theme updates
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg-primary', settings.theme.bgPrimary);
    root.style.setProperty('--theme-bg-secondary', settings.theme.bgSecondary);
    root.style.setProperty('--theme-card-surface', settings.theme.cardSurface);
    root.style.setProperty('--theme-accent', settings.theme.purpleAccent);
    root.style.setProperty('--theme-accent-bright', settings.theme.purpleGlow);
    root.style.setProperty('--theme-text-primary', settings.theme.textPrimary);
    root.style.setProperty('--theme-text-muted', settings.theme.textMuted);
  }, [settings.theme]);

  // Auto-expire session token in memory when TTL reaches expiration
  useEffect(() => {
    if (!adminToken || !tokenExpiresAt) return;
    const msLeft = tokenExpiresAt - Date.now();
    if (msLeft <= 0) {
      setAdminToken(null);
      setTokenExpiresAt(0);
      setMessages([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setAdminToken(null);
      setTokenExpiresAt(0);
      setMessages([]);
    }, msLeft);
    return () => window.clearTimeout(timer);
  }, [adminToken, tokenExpiresAt]);

  // Check whether admin password is configured on server + load public CMS state
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [statusRes, portfolioRes] = await Promise.all([
          fetch('/api/admin/auth-status'),
          fetch('/api/portfolio'),
        ]);

        if (!cancelled && statusRes.ok) {
          const statusData = (await statusRes.json()) as { configured?: boolean };
          setIsPasswordConfigured(Boolean(statusData.configured));
        }

        if (!cancelled && portfolioRes.ok) {
          const data = (await portfolioRes.json()) as {
            profile?: Record<string, unknown>;
            contact?: Record<string, unknown>;
            settings?: Record<string, unknown>;
            skills?: SkillItem[];
            services?: ServiceItem[];
            projects?: ProjectItem[];
          };
          if (data.profile) setProfile(mergeProfile(data.profile));
          if (data.contact) setContact(mergeContact(data.contact));
          if (data.settings) setSettings(mergeSettings(data.settings));
          if (Array.isArray(data.skills) && data.skills.length > 0) setSkills(data.skills);
          if (Array.isArray(data.services) && data.services.length > 0) setServices(data.services);
          if (Array.isArray(data.projects) && data.projects.length > 0) setProjects(data.projects);
        }
      } catch {
        // Fallback smoothly to default content
      } finally {
        if (!cancelled) {
          setAuthReady(true);
          setIsLoadingPublic(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const authorizedFetch = useCallback(
    async (input: string, init: RequestInit = {}): Promise<Response> => {
      if (!adminToken || tokenExpiresAt <= Date.now()) {
        setAdminToken(null);
        setTokenExpiresAt(0);
        throw new Error('Admin session expired. Please log in again.');
      }
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${adminToken}`);
      const res = await fetch(input, { ...init, headers });
      if (res.status === 401) {
        setAdminToken(null);
        setTokenExpiresAt(0);
        setMessages([]);
        throw new Error('Admin session expired. Please log in again.');
      }
      return res;
    },
    [adminToken, tokenExpiresAt],
  );

  // Fetch private messages whenever authenticated as admin
  useEffect(() => {
    if (!isAdmin) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await authorizedFetch('/api/admin/messages');
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { messages?: ContactMessageItem[] };
        if (!cancelled && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Session error clears adminToken inside authorizedFetch
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, authorizedFetch]);

  const signInAdmin = async (password: string): Promise<void> => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      expiresAt?: number;
      error?: string;
    };
    if (!res.ok || !data.token || !data.expiresAt) {
      throw new Error(data.error || 'Incorrect admin password. Please try again.');
    }
    setAdminToken(data.token);
    setTokenExpiresAt(data.expiresAt);
  };

  const setupAdminPassword = async (password: string): Promise<void> => {
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      expiresAt?: number;
      error?: string;
    };
    if (!res.ok || !data.token || !data.expiresAt) {
      throw new Error(data.error || 'Unable to set admin password.');
    }
    setIsPasswordConfigured(true);
    setAdminToken(data.token);
    setTokenExpiresAt(data.expiresAt);
  };

  const changeAdminPassword = async (
    currentPassword: string,
    newPassword: string,
  ): Promise<void> => {
    const res = await authorizedFetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      expiresAt?: number;
      error?: string;
    };
    if (!res.ok || !data.token || !data.expiresAt) {
      throw new Error(data.error || 'Unable to update admin password.');
    }
    setIsPasswordConfigured(true);
    setAdminToken(data.token);
    setTokenExpiresAt(data.expiresAt);
  };

  const signOutAdmin = async (): Promise<void> => {
    const current = adminToken;
    setAdminToken(null);
    setTokenExpiresAt(0);
    setMessages([]);
    if (current) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${current}` },
      }).catch(() => undefined);
    }
  };

  const seedDefaultContent = useCallback(async () => {
    const res = await authorizedFetch('/api/admin/seed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile: DEFAULT_PROFILE,
        contact: DEFAULT_CONTACT,
        settings: DEFAULT_SETTINGS,
        skills: DEFAULT_SKILLS,
        services: DEFAULT_SERVICES,
        projects: DEFAULT_PROJECTS,
      }),
    });
    if (!res.ok) {
      throw new Error('Unable to sync default content.');
    }
  }, [authorizedFetch]);

  const saveProfile = async (next: SiteProfile) => {
    if (!isSafeMediaUrl(next.portraitUrl)) {
      throw new Error('Portrait URL must be http(s) or an uploaded asset.');
    }
    const payload: SiteProfile = {
      brandName: clampString(next.brandName, FIELD_LIMITS.brandName) || 'SAHAL',
      tagline: clampString(next.tagline, FIELD_LIMITS.tagline) || DEFAULT_PROFILE.tagline,
      heroTitle: clampString(next.heroTitle, FIELD_LIMITS.heroTitle) || 'SAHAL',
      heroSubtitle:
        clampString(next.heroSubtitle, FIELD_LIMITS.heroSubtitle) || 'Creative Digital Professional',
      heroIntro: clampString(next.heroIntro, FIELD_LIMITS.heroIntro) || DEFAULT_PROFILE.heroIntro,
      portraitUrl: clampString(next.portraitUrl, FIELD_LIMITS.portraitUrl),
      aboutIntro: clampString(next.aboutIntro, FIELD_LIMITS.aboutIntro) || DEFAULT_PROFILE.aboutIntro,
      aboutExperience: clampString(next.aboutExperience, FIELD_LIMITS.aboutExperience),
      aboutInterests: clampString(next.aboutInterests, FIELD_LIMITS.aboutInterests),
      aboutGoals: clampString(next.aboutGoals, FIELD_LIMITS.aboutGoals),
      personalSkills: next.personalSkills
        .map((s) => clampString(s, FIELD_LIMITS.personalSkillItem))
        .filter(Boolean)
        .slice(0, FIELD_LIMITS.personalSkillsMaxCount),
      statsYears: clampString(next.statsYears, FIELD_LIMITS.statsValue),
      statsProjects: clampString(next.statsProjects, FIELD_LIMITS.statsValue),
      statsClients: clampString(next.statsClients, FIELD_LIMITS.statsValue),
      location: clampString(next.location, FIELD_LIMITS.location),
      availability: clampString(next.availability, FIELD_LIMITS.availability),
    };

    const res = await authorizedFetch('/api/admin/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      profile?: Record<string, unknown>;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save profile.');
    }
    setProfile(mergeProfile(data.profile ?? (payload as unknown as Record<string, unknown>)));
  };

  const normalizeSocialUrl = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const saveContact = async (next: SiteContact) => {
    const normalized: SiteContact = {
      ...next,
      instagram: normalizeSocialUrl(next.instagram),
      youtube: normalizeSocialUrl(next.youtube),
      pinterest: normalizeSocialUrl(next.pinterest),
      behance: normalizeSocialUrl(next.behance),
      linkedin: normalizeSocialUrl(next.linkedin),
      xTwitter: normalizeSocialUrl(next.xTwitter),
    };
    const urls = [
      normalized.instagram,
      normalized.youtube,
      normalized.pinterest,
      normalized.behance,
      normalized.linkedin,
      normalized.xTwitter,
    ];
    if (urls.some((u) => !isSafeExternalUrl(u))) {
      throw new Error('Social links must start with https:// or http://.');
    }
    const payload: SiteContact = {
      ctaHeading:
        clampString(normalized.ctaHeading, FIELD_LIMITS.ctaHeading) || DEFAULT_CONTACT.ctaHeading,
      ctaSubtext: clampString(normalized.ctaSubtext, FIELD_LIMITS.ctaSubtext),
      email: clampString(normalized.email, FIELD_LIMITS.email) || DEFAULT_CONTACT.email,
      phone: clampString(normalized.phone, FIELD_LIMITS.phone),
      location: clampString(normalized.location, FIELD_LIMITS.location),
      instagram: clampString(normalized.instagram, FIELD_LIMITS.socialUrl),
      youtube: clampString(normalized.youtube, FIELD_LIMITS.socialUrl),
      pinterest: clampString(normalized.pinterest, FIELD_LIMITS.socialUrl),
      behance: clampString(normalized.behance, FIELD_LIMITS.socialUrl),
      linkedin: clampString(normalized.linkedin, FIELD_LIMITS.socialUrl),
      xTwitter: clampString(normalized.xTwitter, FIELD_LIMITS.socialUrl),
    };

    const res = await authorizedFetch('/api/admin/contact', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      contact?: Record<string, unknown>;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save contact details.');
    }
    setContact(mergeContact(data.contact ?? (payload as unknown as Record<string, unknown>)));
  };

  const saveSettings = async (next: SiteSettings) => {
    const mediaUrls = [
      next.images.heroBackdropUrl,
      next.images.aboutStudioUrl,
      next.images.skillsStudioUrl,
      next.images.servicesStudioUrl,
      next.images.contactStudioUrl,
      next.images.ambientWavesUrl,
      next.seo.ogImage,
    ];
    if (mediaUrls.some((url) => !isSafeMediaUrl(url))) {
      throw new Error('Image URLs must start with http(s) or reference an uploaded studio asset.');
    }
    const navHrefs = [
      next.home.primaryCtaHref,
      next.home.secondaryCtaHref,
      next.navigation.ctaHref,
      ...next.navigation.links.map((l) => l.href),
    ];
    if (navHrefs.some((href) => !isSafeNavHref(href))) {
      throw new Error('Navigation links must be #section anchors, /, or http(s) URLs.');
    }
    const colors = Object.values(next.theme);
    if (colors.some((c) => !isHexColor(c))) {
      throw new Error('All theme colors must be valid 6-digit hex values (e.g. #9DFF3F).');
    }

    const payload: SiteSettings = {
      home: {
        primaryCtaLabel:
          clampString(next.home.primaryCtaLabel, FIELD_LIMITS.ctaLabel) || 'Explore My Work',
        primaryCtaHref: clampString(next.home.primaryCtaHref, FIELD_LIMITS.navHref) || '#portfolio',
        secondaryCtaLabel:
          clampString(next.home.secondaryCtaLabel, FIELD_LIMITS.ctaLabel) || 'Contact Me',
        secondaryCtaHref:
          clampString(next.home.secondaryCtaHref, FIELD_LIMITS.navHref) || '#contact',
      },
      about: {
        sectionLabel: clampString(next.about.sectionLabel, FIELD_LIMITS.sectionLabel) || 'About Sahal',
        sectionHeading:
          clampString(next.about.sectionHeading, FIELD_LIMITS.sectionHeading) ||
          DEFAULT_SETTINGS.about.sectionHeading,
      },
      images: {
        heroBackdropUrl: clampString(next.images.heroBackdropUrl, FIELD_LIMITS.mediaUrl),
        aboutStudioUrl: clampString(next.images.aboutStudioUrl, FIELD_LIMITS.mediaUrl),
        skillsStudioUrl: clampString(next.images.skillsStudioUrl, FIELD_LIMITS.mediaUrl),
        servicesStudioUrl: clampString(next.images.servicesStudioUrl, FIELD_LIMITS.mediaUrl),
        contactStudioUrl: clampString(next.images.contactStudioUrl, FIELD_LIMITS.mediaUrl),
        ambientWavesUrl: clampString(next.images.ambientWavesUrl, FIELD_LIMITS.mediaUrl),
      },
      animations: {
        enablePageLoader: Boolean(next.animations.enablePageLoader),
        enableCustomCursor: Boolean(next.animations.enableCustomCursor),
        enableScrollProgress: Boolean(next.animations.enableScrollProgress),
        enableParallax: Boolean(next.animations.enableParallax),
        enableAmbientParticles: Boolean(next.animations.enableAmbientParticles),
        speed:
          next.animations.speed === 'slow' || next.animations.speed === 'snappy'
            ? next.animations.speed
            : 'normal',
      },
      theme: {
        bgPrimary: next.theme.bgPrimary.trim().toUpperCase(),
        bgSecondary: next.theme.bgSecondary.trim().toUpperCase(),
        cardSurface: next.theme.cardSurface.trim().toUpperCase(),
        purpleAccent: next.theme.purpleAccent.trim().toUpperCase(),
        purpleGlow: next.theme.purpleGlow.trim().toUpperCase(),
        goldAccent: next.theme.goldAccent.trim().toUpperCase(),
        goldHover: next.theme.goldHover.trim().toUpperCase(),
        textPrimary: next.theme.textPrimary.trim().toUpperCase(),
        textMuted: next.theme.textMuted.trim().toUpperCase(),
      },
      navigation: {
        ctaLabel: clampString(next.navigation.ctaLabel, FIELD_LIMITS.ctaLabel) || "Let's Talk",
        ctaHref: clampString(next.navigation.ctaHref, FIELD_LIMITS.navHref) || '#contact',
        showCta: Boolean(next.navigation.showCta),
        sticky: Boolean(next.navigation.sticky),
        showFooterNav: Boolean(next.navigation.showFooterNav),
        links: next.navigation.links.slice(0, 8).map((link, idx) => ({
          id: clampString(link.id, FIELD_LIMITS.navId) || `link-${idx}`,
          label: clampString(link.label, FIELD_LIMITS.ctaLabel) || 'Section',
          href: clampString(link.href, FIELD_LIMITS.navHref) || '#top',
          visible: Boolean(link.visible),
        })),
      },
      seo: {
        metaTitle:
          clampString(next.seo.metaTitle, FIELD_LIMITS.metaTitle) || DEFAULT_SETTINGS.seo.metaTitle,
        metaDescription: clampString(next.seo.metaDescription, FIELD_LIMITS.metaDescription),
        ogTitle: clampString(next.seo.ogTitle, FIELD_LIMITS.metaTitle),
        ogDescription: clampString(next.seo.ogDescription, FIELD_LIMITS.metaDescription),
        ogImage: clampString(next.seo.ogImage, FIELD_LIMITS.mediaUrl),
        keywords: clampString(next.seo.keywords, FIELD_LIMITS.keywords),
      },
      website: {
        showStatsStrip: Boolean(next.website.showStatsStrip),
        showMarquee: Boolean(next.website.showMarquee),
        showAbout: Boolean(next.website.showAbout),
        showSkills: Boolean(next.website.showSkills),
        showServices: Boolean(next.website.showServices),
        showPortfolio: Boolean(next.website.showPortfolio),
        showContact: Boolean(next.website.showContact),
        contactFormEnabled: Boolean(next.website.contactFormEnabled),
        footerCopyright:
          clampString(next.website.footerCopyright, FIELD_LIMITS.footerCopyright) ||
          'All rights reserved.',
        maintenanceMode: Boolean(next.website.maintenanceMode),
        maintenanceMessage: clampString(
          next.website.maintenanceMessage,
          FIELD_LIMITS.maintenanceMessage,
        ),
        adminShortcut: {
          ctrl: Boolean(next.website.adminShortcut?.ctrl),
          shift: Boolean(next.website.adminShortcut?.shift),
          alt: Boolean(next.website.adminShortcut?.alt),
          key: (next.website.adminShortcut?.key || 'E').trim().toUpperCase().slice(0, 1),
        },
      },
    };

    const res = await authorizedFetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      settings?: Record<string, unknown>;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save website settings.');
    }
    setSettings(mergeSettings(data.settings ?? (payload as unknown as Record<string, unknown>)));
  };

  const resetSettings = async () => {
    await saveSettings(DEFAULT_SETTINGS);
  };

  const persistSkills = async (nextItems: SkillItem[]) => {
    const res = await authorizedFetch('/api/admin/skills', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: nextItems }),
    });
    const data = (await res.json().catch(() => ({}))) as { skills?: SkillItem[]; error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save skills.');
    }
    setSkills(data.skills ?? nextItems);
  };

  const saveSkill = async (skill: Omit<SkillItem, 'id'> & { id?: string }) => {
    const id = skill.id && /^[a-zA-Z0-9_-]+$/.test(skill.id) ? skill.id : makeSlugId('skill');
    const nextItem: SkillItem = {
      id,
      title: clampString(skill.title, FIELD_LIMITS.skillTitle),
      description: clampString(skill.description, FIELD_LIMITS.skillDescription),
      iconName: clampString(skill.iconName, FIELD_LIMITS.iconName) || 'Layers',
      order: Math.max(0, Math.min(1000, Number(skill.order) || 0)),
    };
    const exists = skills.some((s) => s.id === id);
    const nextList = exists
      ? skills.map((s) => (s.id === id ? nextItem : s))
      : [...skills, nextItem];
    await persistSkills(nextList.sort((a, b) => a.order - b.order));
  };

  const deleteSkill = async (id: string) => {
    await persistSkills(skills.filter((s) => s.id !== id));
  };

  const persistServices = async (nextItems: ServiceItem[]) => {
    const res = await authorizedFetch('/api/admin/services', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: nextItems }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      services?: ServiceItem[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save services.');
    }
    setServices(data.services ?? nextItems);
  };

  const saveService = async (service: Omit<ServiceItem, 'id'> & { id?: string }) => {
    const id =
      service.id && /^[a-zA-Z0-9_-]+$/.test(service.id) ? service.id : makeSlugId('service');
    const nextItem: ServiceItem = {
      id,
      title: clampString(service.title, FIELD_LIMITS.serviceTitle),
      description: clampString(service.description, FIELD_LIMITS.serviceDescription),
      deliverables: clampString(service.deliverables, FIELD_LIMITS.serviceDeliverables),
      iconName: clampString(service.iconName, FIELD_LIMITS.iconName) || 'Monitor',
      order: Math.max(0, Math.min(1000, Number(service.order) || 0)),
    };
    const exists = services.some((s) => s.id === id);
    const nextList = exists
      ? services.map((s) => (s.id === id ? nextItem : s))
      : [...services, nextItem];
    await persistServices(nextList.sort((a, b) => a.order - b.order));
  };

  const deleteService = async (id: string) => {
    await persistServices(services.filter((s) => s.id !== id));
  };

  const persistProjects = async (nextItems: ProjectItem[]) => {
    const res = await authorizedFetch('/api/admin/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: nextItems }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      projects?: ProjectItem[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save portfolio projects.');
    }
    setProjects(data.projects ?? nextItems);
  };

  const saveProject = async (project: Omit<ProjectItem, 'id'> & { id?: string }) => {
    if (!isSafeMediaUrl(project.mediaUrl) || !isSafeMediaUrl(project.thumbnailUrl)) {
      throw new Error('Media URL must be http(s) or an uploaded asset.');
    }
    if (!isSafeExternalUrl(project.projectUrl)) {
      throw new Error('Project external URL must start with https:// or http://.');
    }
    const id = project.id && /^[a-zA-Z0-9_-]+$/.test(project.id) ? project.id : makeSlugId('proj');
    const nextItem: ProjectItem = {
      id,
      title: clampString(project.title, FIELD_LIMITS.projectTitle),
      category: project.category,
      description: clampString(project.description, FIELD_LIMITS.projectDescription),
      client: clampString(project.client, FIELD_LIMITS.projectClient),
      year: clampString(project.year, FIELD_LIMITS.projectYear),
      mediaType: project.mediaType,
      mediaUrl: clampString(project.mediaUrl, FIELD_LIMITS.mediaUrl),
      thumbnailUrl: clampString(project.thumbnailUrl || project.mediaUrl, FIELD_LIMITS.mediaUrl),
      projectUrl: clampString(project.projectUrl, FIELD_LIMITS.projectUrl),
      featured: Boolean(project.featured),
      order: Math.max(0, Math.min(1000, Number(project.order) || 0)),
    };
    const exists = projects.some((p) => p.id === id);
    const nextList = exists
      ? projects.map((p) => (p.id === id ? nextItem : p))
      : [...projects, nextItem];
    await persistProjects(nextList.sort((a, b) => a.order - b.order));
  };

  const deleteProject = async (id: string) => {
    await persistProjects(projects.filter((p) => p.id !== id));
  };

  const submitContactMessage = async (payload: {
    name: string;
    email: string;
    message: string;
  }) => {
    const name = clampString(payload.name, FIELD_LIMITS.contactName);
    const email = clampString(payload.email, FIELD_LIMITS.email);
    const message = clampString(payload.message, FIELD_LIMITS.contactMessage);

    if (!name || !email || !message) {
      throw new Error('Please fill in your name, email, and message.');
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new Error('Please enter a valid email address.');
    }

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to send your message.');
    }
  };

  const updateMessageStatus = async (id: string, status: MessageStatus) => {
    const res = await authorizedFetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      messages?: ContactMessageItem[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to update message status.');
    }
    if (Array.isArray(data.messages)) {
      setMessages(data.messages);
    }
  };

  const deleteMessage = async (id: string) => {
    const res = await authorizedFetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = (await res.json().catch(() => ({}))) as {
      messages?: ContactMessageItem[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Unable to delete message.');
    }
    if (Array.isArray(data.messages)) {
      setMessages(data.messages);
    }
  };

  const uploadMediaFile = async (
    file: File,
  ): Promise<{ url: string; mediaType: 'image' | 'video' }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await authorizedFetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const data = (await response.json().catch(() => ({}))) as {
      url?: string;
      mediaType?: 'image' | 'video';
      error?: string;
    };

    if (!response.ok || !data.url) {
      throw new Error(data.error || 'File upload failed.');
    }
    return {
      url: data.url,
      mediaType: data.mediaType === 'video' ? 'video' : 'image',
    };
  };

  const listUploadedFiles = useCallback(async (): Promise<UploadedMediaFile[]> => {
    if (!isAdmin) return [];
    const response = await authorizedFetch('/api/uploads');
    if (!response.ok) return [];
    const data = (await response.json()) as { files?: UploadedMediaFile[] };
    return Array.isArray(data.files) ? data.files : [];
  }, [isAdmin, authorizedFetch]);

  const deleteUploadedFile = async (filename: string): Promise<void> => {
    const response = await authorizedFetch(`/api/upload/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error || 'Unable to delete file.');
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        contact,
        settings,
        skills,
        services,
        projects,
        messages,
        isLoadingPublic,
        authReady,
        isPasswordConfigured,
        isAdmin,
        signInAdmin,
        setupAdminPassword,
        changeAdminPassword,
        signOutAdmin,
        saveProfile,
        saveContact,
        saveSettings,
        resetSettings,
        saveSkill,
        deleteSkill,
        saveService,
        deleteService,
        saveProject,
        deleteProject,
        submitContactMessage,
        updateMessageStatus,
        deleteMessage,
        uploadMediaFile,
        listUploadedFiles,
        deleteUploadedFile,
        seedDefaultContent,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
