import type {
  ProjectItem,
  ServiceItem,
  SiteContact,
  SiteProfile,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';

export const DEFAULT_SETTINGS: SiteSettings = {
  home: {
    primaryCtaLabel: 'Explore My Work',
    primaryCtaHref: '#portfolio',
    secondaryCtaLabel: 'Contact Me',
    secondaryCtaHref: '#contact',
  },
  about: {
    sectionLabel: 'About Sahal',
    sectionHeading: 'Turning creative vision into purposeful digital craft',
  },
  images: {
    heroBackdropUrl: '/src/assets/images/hero_dark_studio_smoke_1795710507477.jpg',
    aboutStudioUrl: '/assets/aistudio/image__5__a3c04089.png',
    skillsStudioUrl: '/assets/aistudio/image__5__a3c04089.png',
    servicesStudioUrl: '/assets/aistudio/image__5__a3c04089.png',
    contactStudioUrl: '/src/assets/images/contact_studio_cinematic_1795497501020.jpg',
    ambientWavesUrl: '/src/assets/images/ambient_light_waves_1795497501427.jpg',
  },
  animations: {
    enablePageLoader: true,
    enableCustomCursor: true,
    enableScrollProgress: true,
    enableParallax: true,
    enableAmbientParticles: true,
    speed: 'normal',
  },
  theme: {
    bgPrimary: '#050505',
    bgSecondary: '#09070D',
    cardSurface: '#101014',
    purpleAccent: '#7C3AED',
    purpleGlow: '#8B5CF6',
    goldAccent: '#F5B942',
    goldHover: '#EAB308',
    textPrimary: '#FFFFFF',
    textMuted: '#D4D4D8',
  },
  navigation: {
    ctaLabel: "Let's Talk",
    ctaHref: '#contact',
    showCta: true,
    sticky: true,
    showFooterNav: true,
    links: [
      { id: 'top', label: 'Home', href: '#top', visible: true },
      { id: 'about', label: 'About', href: '#about', visible: true },
      { id: 'skills', label: 'Skills', href: '#skills', visible: true },
      { id: 'services', label: 'Services', href: '#services', visible: true },
      { id: 'portfolio', label: 'Projects', href: '#portfolio', visible: true },
      { id: 'contact', label: 'Contact', href: '#contact', visible: true },
    ],
  },
  seo: {
    metaTitle: 'SAHAL — Creative Digital Professional & Portfolio',
    metaDescription:
      'Portfolio of Sahal — Creative Mind. Digital Skills. Powerful Results. Specializing in video editing, graphic design, posters, thumbnails, UI/UX, and web design.',
    ogTitle: 'SAHAL — Creative Digital Professional & Portfolio',
    ogDescription:
      'Creative Mind. Digital Skills. Powerful Results. Explore Sahal curated work in video editing, graphic design, posters, thumbnails, and modern web design.',
    ogImage: '/assets/aistudio/image__5__a3c04089.png',
    keywords: 'Sahal, video editing, graphic design, poster design, thumbnail design, UI/UX, web design, creative portfolio',
  },
  website: {
    showStatsStrip: true,
    showMarquee: true,
    showAbout: true,
    showSkills: true,
    showServices: true,
    showPortfolio: true,
    showContact: true,
    contactFormEnabled: true,
    footerCopyright: 'All rights reserved.',
    maintenanceMode: false,
    maintenanceMessage: 'Portfolio is currently undergoing scheduled studio updates.',
    adminShortcut: {
      ctrl: true,
      shift: true,
      alt: false,
      key: 'E',
    },
  },
};

export const DEFAULT_PROFILE: SiteProfile = {
  brandName: 'SAHAL',
  tagline: 'Creative Mind. Digital Skills. Powerful Results.',
  heroTitle: 'SAHAL',
  heroSubtitle: 'Creative Digital Professional',
  heroIntro:
    'Designing bold visual identities, high-retention video edits, cinematic posters, and modern web experiences that help creators and brands stand out with precision.',
  portraitUrl: '/assets/aistudio/image__5__a3c04089.png',
  aboutIntro:
    'Hi, I’m Sahal. I’m a young creative who enjoys learning and creating things with technology and design. I like video editing, poster design, graphic design, and making websites.',
  aboutExperience:
    'I’m always interested in trying new ideas and improving my skills. I enjoy turning simple ideas into creative visuals and digital projects.',
  aboutInterests:
    'Video Editing, Graphic Design, Poster Design, Web Design, and Creative Content.',
  aboutGoals:
    'My goal is to keep learning, improve my creativity, and create better projects that I can be proud of.',
  personalSkills: [
    'Visual Storytelling',
    'Editorial Art Direction',
    'Color Grading & Pacing',
    'Attention to Detail',
    'Brand Consistency',
    'Fast Turnaround',
  ],
  statsYears: '1 Year',
  statsProjects: '140+ Projects',
  statsClients: '65+ Clients',
  location: 'Available Worldwide · Remote Studio',
  availability: 'Open for Selective Projects',
};

export const DEFAULT_CONTACT: SiteContact = {
  ctaHeading: "Let's Create Something Great.",
  ctaSubtext:
    'Whether you need a high-impact showreel, custom poster series, creator thumbnails, or a modern web presence, send a note and let us map out the vision.',
  email: 'ngsahal212@gmail.com',
  phone: '8086671798',
  location: 'Available Worldwide · Remote Studio',
  instagram: '',
  youtube: 'https://www.youtube.com/channel/UCBL8Dawg35WZxhDpkk_xsdA',
  pinterest: 'https://pin.it/4L9dxd26h',
  behance: '',
  linkedin: '',
  xTwitter: '',
};

export const DEFAULT_SKILLS: SkillItem[] = [
  {
    id: 'skill-video-editing',
    title: 'Video Editing',
    description:
      'Story-driven pacing, crisp sound design, and filmic color grading tailored for commercial films, documentaries, and creator channels.',
    iconName: 'Film',
    order: 1,
  },
  {
    id: 'skill-graphic-design',
    title: 'Graphic Design',
    description:
      'Cohesive visual systems, typography-led brand assets, and print-ready layouts built for lasting brand recognition.',
    iconName: 'Palette',
    order: 2,
  },
  {
    id: 'skill-poster-design',
    title: 'Poster Design',
    description:
      'Bold architectural compositions and expressive key art crafted for events, campaigns, film releases, and editorial exhibitions.',
    iconName: 'Frame',
    order: 3,
  },
  {
    id: 'skill-thumbnail-design',
    title: 'Thumbnail Design',
    description:
      'High-contrast, curiosity-led visual hooks engineered to maximize click-through rates without sacrificing brand polish.',
    iconName: 'Image',
    order: 4,
  },
  {
    id: 'skill-ui-ux-design',
    title: 'UI/UX Design',
    description:
      'Intuitive user flows, clean information architecture, and refined component systems tested for effortless digital interaction.',
    iconName: 'Layout',
    order: 5,
  },
  {
    id: 'skill-web-design',
    title: 'Web Design',
    description:
      'Responsive, fast-loading dark and editorial web experiences combining strong visual hierarchy with modern front-end craft.',
    iconName: 'Globe',
    order: 6,
  },
  {
    id: 'skill-motion-graphics',
    title: 'Motion Graphics',
    description:
      'Kinetic typography, title sequences, and smooth UI animations that bring static brand elements to life on screen.',
    iconName: 'Clapperboard',
    order: 7,
  },
  {
    id: 'skill-creative-content',
    title: 'Creative Content',
    description:
      'End-to-end digital campaign ideation and cross-platform visual direction designed for modern social and web audiences.',
    iconName: 'Layers',
    order: 8,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'service-video-editing',
    title: 'Video Editing',
    description:
      'Full post-production for YouTube documentaries, brand films, and short-form reels with precision pacing, soundscapes, and color.',
    deliverables: '4K Master Cut · Color Grade · Sound Mix',
    iconName: 'Video',
    order: 1,
  },
  {
    id: 'service-poster-design',
    title: 'Poster Design',
    description:
      'Custom exhibition, film, music, and event posters balancing bold typographic structure with atmospheric imagery.',
    deliverables: 'Print Ready CMYK · Digital Social Ratios',
    iconName: 'Frame',
    order: 2,
  },
  {
    id: 'service-graphic-design',
    title: 'Graphic Design',
    description:
      'Brand identity kits, packaging mockups, pitch decks, and editorial collateral crafted with disciplined visual consistency.',
    deliverables: 'Brand Assets · Vector Source · Style Guide',
    iconName: 'PenTool',
    order: 3,
  },
  {
    id: 'service-social-media-design',
    title: 'Social Media Design',
    description:
      'Scroll-stopping carousel templates, launch graphics, and cohesive feed systems tailored for creators and modern brands.',
    deliverables: 'Carousel Kits · Story Templates · Launch Graphics',
    iconName: 'Smartphone',
    order: 4,
  },
  {
    id: 'service-thumbnail-design',
    title: 'Thumbnail Design',
    description:
      'High-performing YouTube thumbnails built around clear focal hierarchy, dramatic lighting, and instant readability at any size.',
    deliverables: 'A/B Variations · PSD Source · 16:9 Exports',
    iconName: 'Image',
    order: 5,
  },
  {
    id: 'service-web-design',
    title: 'Web Design',
    description:
      'Bespoke portfolio, agency, and product landing pages designed for clarity, responsiveness, and strong conversion.',
    deliverables: 'Responsive UI · Interactive Prototype · Production Handoff',
    iconName: 'Monitor',
    order: 6,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-sheru-golden-helicopter',
    title: 'Sheru Bhai Orders Golden Helicopter',
    category: 'Video',
    description:
      'Creative short-form AI visual story featuring high-impact pacing, cinematic framing, sound design, and crisp color grading.',
    client: 'SAHAL Video Studio',
    year: '2026',
    mediaType: 'video',
    mediaUrl: '/assets/aistudio/Sheru_Bhai_orders_golden_helicopter_3bcedf75__1__006d2903.mp4',
    thumbnailUrl: '/src/assets/images/portfolio_presentation_cinematic_1795497501171.jpg',
    projectUrl: '',
    featured: true,
    order: 1,
  },
  {
    id: 'proj-man-asking-jackfruit',
    title: 'Jackfruit Street Story — Short Edit',
    category: 'Video',
    description:
      'Story-driven social short edit combining rhythmic cuts, atmospheric audio balance, and engaging visual storytelling.',
    client: 'SAHAL Video Studio',
    year: '2026',
    mediaType: 'video',
    mediaUrl: '/assets/aistudio/Man_asking_for_jackfruit_ae47c2fb__1__8ee0b53c.mp4',
    thumbnailUrl: '/src/assets/images/portfolio_video_cinema_1795449848881.jpg',
    projectUrl: '',
    featured: false,
    order: 2,
  },
  {
    id: 'proj-reporter-interviewing-lion',
    title: 'Street Reporter & Lion — Viral Reel',
    category: 'Video',
    description:
      'Surreal concept reel edited for maximum retention with dynamic camera pacing, clean compositing, and punchy audio cues.',
    client: 'SAHAL Video Studio',
    year: '2026',
    mediaType: 'video',
    mediaUrl: '/assets/aistudio/Reporter_interviewing_lion_on_st__0e4dc5d5_f9507bc2.mp4',
    thumbnailUrl: '/src/assets/images/portfolio_thumbnail_studio_1795449848647.jpg',
    projectUrl: '',
    featured: false,
    order: 3,
  },
  {
    id: 'proj-man-wedding-feast',
    title: 'Wedding Feast Story — Short Edit',
    category: 'Video',
    description:
      'Character-led short video edit crafted with expressive pacing, rich color grading, and crisp ambient audio design.',
    client: 'SAHAL Video Studio',
    year: '2026',
    mediaType: 'video',
    mediaUrl: '/assets/aistudio/Man_eating_at_wedding_feast_70cc3ccb_a4cddfb9.mp4',
    thumbnailUrl: '/src/assets/images/portfolio_graphic_identity_1795449848890.jpg',
    projectUrl: '',
    featured: false,
    order: 4,
  },
  {
    id: 'proj-helicopter-gold-school',
    title: 'Helicopter Gold Drop — Concept Film',
    category: 'Video',
    description:
      'High-energy visual storytelling reel combining dramatic aerial framing, dynamic sound effects, and cinematic sequence transitions.',
    client: 'SAHAL Video Studio',
    year: '2026',
    mediaType: 'video',
    mediaUrl: '/assets/aistudio/Helicopter_drops_gold_at_school_c2f13515__1__864b7518.mp4',
    thumbnailUrl: '/src/assets/images/portfolio_poster_editorial_1795449848478.jpg',
    projectUrl: '',
    featured: false,
    order: 5,
  },
  {
    id: 'proj-bodyguard-channel-reveal',
    title: 'Bodyguard Channel Reveal — Promo Reel',
    category: 'Video',
    description:
      'Promotional channel launch edit featuring rhythmic storytelling cuts, punchy sound design, and high-retention visual framing.',
    client: 'SAHAL Video Studio',
    year: '2026',
    mediaType: 'video',
    mediaUrl: '/assets/aistudio/Bodyguard_revealing_YouTube_channel_b5d34e00_ddf69a0a.mp4',
    thumbnailUrl: '/src/assets/images/featured_studio_showcase_1795497014424.jpg',
    projectUrl: '',
    featured: false,
    order: 6,
  },
];
