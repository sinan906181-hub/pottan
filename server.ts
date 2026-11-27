import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const CMS_FILE = path.resolve(DATA_DIR, 'cms-store.json');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages-store.json');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Signing secret stays strictly in server memory / env (never exposed to client)
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const revokedTokens = new Set<string>();

// Simple in-memory rate limiter for password attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 15;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;

interface AuthRecord {
  scryptHash: string;
  createdAt: number;
  updatedAt?: number;
  overridesEnvSha256?: string;
  minIssuedAt?: number;
}

interface CmsStore {
  profile?: Record<string, unknown>;
  contact?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  skills?: Record<string, unknown>[];
  services?: Record<string, unknown>[];
  projects?: Record<string, unknown>[];
}

interface StoredMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  createdAtMs: number;
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  const tmpPath = `${resolved}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode: 0o600 });
  fs.renameSync(tmpPath, resolved);
}

function getEnvAdminPassword(): string {
  return typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function readClaimedAuthRecord(): AuthRecord | null {
  if (!fs.existsSync(AUTH_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8')) as Partial<AuthRecord>;
    if (typeof parsed.scryptHash === 'string' && parsed.scryptHash.includes(':')) {
      return {
        scryptHash: parsed.scryptHash,
        createdAt: Number(parsed.createdAt ?? Date.now()),
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : undefined,
        overridesEnvSha256:
          typeof parsed.overridesEnvSha256 === 'string' ? parsed.overridesEnvSha256 : undefined,
        minIssuedAt: typeof parsed.minIssuedAt === 'number' ? parsed.minIssuedAt : undefined,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function isAdminConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || readClaimedAuthRecord() !== null;
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, salt, expected.length);
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function verifyAdminPassword(candidate: string): boolean {
  if (!candidate) return false;
  const envPass = getEnvAdminPassword();
  const record = readClaimedAuthRecord();
  if (envPass.length > 0 && (!record || record.overridesEnvSha256 !== sha256Hex(envPass))) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!record) return false;
  return verifyPasswordScrypt(candidate, record.scryptHash);
}

function issueAdminToken(issuedAt = Date.now()): { token: string; expiresAt: number } {
  const expiresAt = issuedAt + SESSION_TTL_MS;
  const payload = {
    role: 'admin',
    jti: crypto.randomUUID(),
    iat: issuedAt,
    exp: expiresAt,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return { token: `${payloadB64}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string): { jti: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payloadB64)
      .digest('base64url');
    const actualBuf = Buffer.from(sigB64, 'utf-8');
    const expectedBuf = Buffer.from(expectedSig, 'utf-8');
    if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      jti?: string;
      iat?: number;
      exp?: number;
    };
    const record = readClaimedAuthRecord();
    const minIssuedAt = record?.minIssuedAt ?? 0;

    if (
      decoded.role !== 'admin' ||
      typeof decoded.jti !== 'string' ||
      typeof decoded.iat !== 'number' ||
      typeof decoded.exp !== 'number' ||
      decoded.iat < minIssuedAt ||
      decoded.exp <= Date.now() ||
      revokedTokens.has(decoded.jti)
    ) {
      return null;
    }
    return { jti: decoded.jti, exp: decoded.exp };
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

function clampString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function isSafeMediaUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 800) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    /^\/uploads\/[a-zA-Z0-9._-]+$/.test(trimmed) ||
    /^\/src\/assets\/images\/[a-zA-Z0-9._-]+$/.test(trimmed) ||
    /^\/assets\/aistudio\/[a-zA-Z0-9._-]+$/.test(trimmed)
  );
}

function isSafeExternalUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function isSafeNavHref(href: unknown): boolean {
  if (typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed || trimmed.length > 120) return false;
  return (
    /^#[a-zA-Z0-9_-]+$/.test(trimmed) ||
    trimmed === '/' ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

function isHexColor(color: unknown): boolean {
  return typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.trim());
}

function isValidSlugId(id: unknown): id is string {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_EXTENSIONS[file.mimetype] ?? '.bin';
    const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB max
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype in ALLOWED_MIME_EXTENSIONS) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Upload JPG, PNG, WebP, GIF, MP4, WebM, or MOV.'));
    }
  },
});

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Serve uploaded media files safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'deny',
      index: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
  );

  // --- Admin Authentication Routes (Password Only) ---
  app.get('/api/admin/auth-status', (_req: Request, res: Response) => {
    res.json({ configured: isAdminConfigured() });
  });

  app.get('/api/admin/session', requireAdmin, (_req: Request, res: Response) => {
    res.json({ authenticated: true });
  });

  // One-time first-run password setup (only active when no env password or claimed hash exists)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
      return;
    }
    try {
      const record: AuthRecord = {
        scryptHash: hashPasswordScrypt(password),
        createdAt: Date.now(),
      };
      // Atomic exclusive create prevents race conditions on first-run setup
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf-8',
        mode: 0o600,
        flag: 'wx',
      });
      const session = issueAdminToken();
      res.status(201).json(session);
    } catch {
      res.status(409).json({ error: 'Admin password has already been initialized.' });
    }
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const record = loginAttempts.get(clientIp);
    if (record && record.resetAt > now && record.count >= MAX_LOGIN_ATTEMPTS) {
      res.status(429).json({ error: 'Too many failed attempts. Please wait a few minutes and try again.' });
      return;
    }

    if (!isAdminConfigured()) {
      res.status(400).json({ error: 'Admin password is not configured yet.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyAdminPassword(password)) {
      const nextCount = record && record.resetAt > now ? record.count + 1 : 1;
      loginAttempts.set(clientIp, {
        count: nextCount,
        resetAt: record && record.resetAt > now ? record.resetAt : now + LOGIN_WINDOW_MS,
      });
      res.status(401).json({ error: 'Incorrect admin password. Please try again.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const session = issueAdminToken();
    res.json(session);
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      const verified = verifyAdminToken(token);
      if (verified) {
        revokedTokens.add(verified.jti);
      }
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyAdminPassword(currentPassword)) {
      res.status(401).json({ error: 'Current admin password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New admin password must be between 8 and 128 characters.' });
      return;
    }

    const now = Date.now();
    const existingRecord = readClaimedAuthRecord();
    const envPass = getEnvAdminPassword();
    const nextRecord: AuthRecord = {
      scryptHash: hashPasswordScrypt(newPassword),
      createdAt: existingRecord?.createdAt ?? now,
      updatedAt: now,
      minIssuedAt: now,
      ...(envPass.length > 0 ? { overridesEnvSha256: sha256Hex(envPass) } : {}),
    };

    writeJsonAtomic(AUTH_FILE, nextRecord);
    const session = issueAdminToken(now);
    res.json(session);
  });

  // --- Public Portfolio Read + Contact Submission ---
  app.get('/api/portfolio', (_req: Request, res: Response) => {
    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    res.json(store);
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const name = clampString(req.body?.name, 100);
    const email = clampString(req.body?.email, 150);
    const message = clampString(req.body?.message, 3000);

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Please fill in your name, email, and message.' });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const messages = readJsonFile<StoredMessage[]>(MESSAGES_FILE, []);
    const nextItem: StoredMessage = {
      id: `msg-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
      name,
      email,
      message,
      status: 'unread',
      createdAtMs: Date.now(),
    };
    messages.unshift(nextItem);
    writeJsonAtomic(MESSAGES_FILE, messages.slice(0, 500));
    res.status(201).json({ ok: true });
  });

  // --- Admin CMS Persistence Routes ---
  app.put('/api/admin/profile', requireAdmin, (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!isSafeMediaUrl(body.portraitUrl)) {
      res.status(400).json({ error: 'Portrait URL must be http(s) or an uploaded studio asset.' });
      return;
    }
    const personalSkills = Array.isArray(body.personalSkills)
      ? body.personalSkills.map((s) => clampString(s, 60)).filter(Boolean).slice(0, 12)
      : [];

    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    store.profile = {
      brandName: clampString(body.brandName, 40) || 'SAHAL',
      tagline: clampString(body.tagline, 140),
      heroTitle: clampString(body.heroTitle, 80) || 'SAHAL',
      heroSubtitle: clampString(body.heroSubtitle, 100),
      heroIntro: clampString(body.heroIntro, 500),
      portraitUrl: clampString(body.portraitUrl, 800),
      aboutIntro: clampString(body.aboutIntro, 1200),
      aboutExperience: clampString(body.aboutExperience, 600),
      aboutInterests: clampString(body.aboutInterests, 600),
      aboutGoals: clampString(body.aboutGoals, 600),
      personalSkills,
      statsYears: clampString(body.statsYears, 20),
      statsProjects: clampString(body.statsProjects, 20),
      statsClients: clampString(body.statsClients, 20),
      location: clampString(body.location, 120),
      availability: clampString(body.availability, 80),
    };
    writeJsonAtomic(CMS_FILE, store);
    res.json({ profile: store.profile });
  });

  app.put('/api/admin/contact', requireAdmin, (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const socialFields = [
      body.instagram,
      body.youtube,
      body.pinterest,
      body.behance,
      body.linkedin,
      body.xTwitter,
    ];
    if (socialFields.some((u) => !isSafeExternalUrl(u))) {
      res.status(400).json({ error: 'Social links must start with https:// or http://.' });
      return;
    }

    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    store.contact = {
      ctaHeading: clampString(body.ctaHeading, 160),
      ctaSubtext: clampString(body.ctaSubtext, 400),
      email: clampString(body.email, 150),
      phone: clampString(body.phone, 40),
      location: clampString(body.location, 120),
      instagram: clampString(body.instagram, 300),
      youtube: clampString(body.youtube, 300),
      pinterest: clampString(body.pinterest, 300),
      behance: clampString(body.behance, 300),
      linkedin: clampString(body.linkedin, 300),
      xTwitter: clampString(body.xTwitter, 300),
    };
    writeJsonAtomic(CMS_FILE, store);
    res.json({ contact: store.contact });
  });

  app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, Record<string, unknown>>;
    const home = body.home ?? {};
    const about = body.about ?? {};
    const images = body.images ?? {};
    const animations = body.animations ?? {};
    const theme = body.theme ?? {};
    const navigation = body.navigation ?? {};
    const seo = body.seo ?? {};
    const website = body.website ?? {};

    const mediaUrls = [
      images.heroBackdropUrl,
      images.aboutStudioUrl,
      images.skillsStudioUrl,
      images.servicesStudioUrl,
      images.contactStudioUrl,
      images.ambientWavesUrl,
      seo.ogImage,
    ];
    if (mediaUrls.some((url) => !isSafeMediaUrl(url))) {
      res.status(400).json({ error: 'Image URLs must start with http(s) or reference an uploaded asset.' });
      return;
    }

    const rawLinks = Array.isArray(navigation.links) ? navigation.links.slice(0, 8) : [];
    const navHrefs = [
      home.primaryCtaHref,
      home.secondaryCtaHref,
      navigation.ctaHref,
      ...rawLinks.map((l) => (l as Record<string, unknown>)?.href),
    ];
    if (navHrefs.some((href) => !isSafeNavHref(href))) {
      res.status(400).json({ error: 'Navigation links must be #section anchors, /, or http(s) URLs.' });
      return;
    }

    const themeColors = [
      theme.bgPrimary,
      theme.bgSecondary,
      theme.cardSurface,
      theme.purpleAccent,
      theme.purpleGlow,
      theme.goldAccent,
      theme.goldHover,
      theme.textPrimary,
      theme.textMuted,
    ];
    if (themeColors.some((c) => !isHexColor(c))) {
      res.status(400).json({ error: 'All theme colors must be valid 6-digit hex values.' });
      return;
    }

    const rawShortcut = (website.adminShortcut ?? {}) as Record<string, unknown>;
    const shortcutCtrl = rawShortcut.ctrl !== undefined ? Boolean(rawShortcut.ctrl) : true;
    const shortcutShift = rawShortcut.shift !== undefined ? Boolean(rawShortcut.shift) : true;
    const shortcutAlt = Boolean(rawShortcut.alt);
    const shortcutKey =
      typeof rawShortcut.key === 'string' ? rawShortcut.key.trim().toUpperCase() : 'E';

    if ((!shortcutCtrl && !shortcutAlt) || !/^[A-Z0-9]$/.test(shortcutKey)) {
      res.status(400).json({
        error: 'Shortcut must include Ctrl or Alt plus a single letter or number key (A-Z, 0-9).',
      });
      return;
    }

    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    store.settings = {
      home: {
        primaryCtaLabel: clampString(home.primaryCtaLabel, 40) || 'Explore My Work',
        primaryCtaHref: clampString(home.primaryCtaHref, 120) || '#portfolio',
        secondaryCtaLabel: clampString(home.secondaryCtaLabel, 40) || 'Contact Me',
        secondaryCtaHref: clampString(home.secondaryCtaHref, 120) || '#contact',
      },
      about: {
        sectionLabel: clampString(about.sectionLabel, 60) || 'About Sahal',
        sectionHeading: clampString(about.sectionHeading, 160),
      },
      images: {
        heroBackdropUrl: clampString(images.heroBackdropUrl, 800),
        aboutStudioUrl: clampString(images.aboutStudioUrl, 800),
        skillsStudioUrl: clampString(images.skillsStudioUrl, 800),
        servicesStudioUrl: clampString(images.servicesStudioUrl, 800),
        contactStudioUrl: clampString(images.contactStudioUrl, 800),
        ambientWavesUrl: clampString(images.ambientWavesUrl, 800),
      },
      animations: {
        enablePageLoader: Boolean(animations.enablePageLoader),
        enableCustomCursor: Boolean(animations.enableCustomCursor),
        enableScrollProgress: Boolean(animations.enableScrollProgress),
        enableParallax: Boolean(animations.enableParallax),
        enableAmbientParticles: Boolean(animations.enableAmbientParticles),
        speed: animations.speed === 'slow' || animations.speed === 'snappy' ? animations.speed : 'normal',
      },
      theme: {
        bgPrimary: String(theme.bgPrimary).trim().toUpperCase(),
        bgSecondary: String(theme.bgSecondary).trim().toUpperCase(),
        cardSurface: String(theme.cardSurface).trim().toUpperCase(),
        purpleAccent: String(theme.purpleAccent).trim().toUpperCase(),
        purpleGlow: String(theme.purpleGlow).trim().toUpperCase(),
        goldAccent: String(theme.goldAccent).trim().toUpperCase(),
        goldHover: String(theme.goldHover).trim().toUpperCase(),
        textPrimary: String(theme.textPrimary).trim().toUpperCase(),
        textMuted: String(theme.textMuted).trim().toUpperCase(),
      },
      navigation: {
        ctaLabel: clampString(navigation.ctaLabel, 40) || "Let's Talk",
        ctaHref: clampString(navigation.ctaHref, 120) || '#contact',
        showCta: Boolean(navigation.showCta),
        sticky: Boolean(navigation.sticky),
        showFooterNav: Boolean(navigation.showFooterNav),
        links: rawLinks.map((l, idx) => {
          const item = (l ?? {}) as Record<string, unknown>;
          return {
            id: clampString(item.id, 30) || `link-${idx}`,
            label: clampString(item.label, 40) || 'Section',
            href: clampString(item.href, 120) || '#top',
            visible: Boolean(item.visible),
          };
        }),
      },
      seo: {
        metaTitle: clampString(seo.metaTitle, 140),
        metaDescription: clampString(seo.metaDescription, 320),
        ogTitle: clampString(seo.ogTitle, 140),
        ogDescription: clampString(seo.ogDescription, 320),
        ogImage: clampString(seo.ogImage, 800),
        keywords: clampString(seo.keywords, 300),
      },
      website: {
        showStatsStrip: Boolean(website.showStatsStrip),
        showMarquee: Boolean(website.showMarquee),
        showAbout: Boolean(website.showAbout),
        showSkills: Boolean(website.showSkills),
        showServices: Boolean(website.showServices),
        showPortfolio: Boolean(website.showPortfolio),
        showContact: Boolean(website.showContact),
        contactFormEnabled: Boolean(website.contactFormEnabled),
        footerCopyright: clampString(website.footerCopyright, 140) || 'All rights reserved.',
        maintenanceMode: Boolean(website.maintenanceMode),
        maintenanceMessage: clampString(website.maintenanceMessage, 240),
        adminShortcut: {
          ctrl: shortcutCtrl,
          shift: shortcutShift,
          alt: shortcutAlt,
          key: shortcutKey,
        },
      },
    };
    writeJsonAtomic(CMS_FILE, store);
    res.json({ settings: store.settings });
  });

  app.put('/api/admin/skills', requireAdmin, (req: Request, res: Response) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const sanitized = items
      .slice(0, 50)
      .map((item: Record<string, unknown>, idx: number) => ({
        id: isValidSlugId(item.id) ? item.id : `skill-${Date.now()}-${idx}`,
        title: clampString(item.title, 80),
        description: clampString(item.description, 320),
        iconName: clampString(item.iconName, 40) || 'Layers',
        order: Math.max(0, Math.min(1000, Number(item.order) || 0)),
      }))
      .filter((s: { title: string }) => Boolean(s.title))
      .sort((a: { order: number }, b: { order: number }) => a.order - b.order);

    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    store.skills = sanitized;
    writeJsonAtomic(CMS_FILE, store);
    res.json({ skills: sanitized });
  });

  app.put('/api/admin/services', requireAdmin, (req: Request, res: Response) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const sanitized = items
      .slice(0, 50)
      .map((item: Record<string, unknown>, idx: number) => ({
        id: isValidSlugId(item.id) ? item.id : `service-${Date.now()}-${idx}`,
        title: clampString(item.title, 80),
        description: clampString(item.description, 400),
        deliverables: clampString(item.deliverables, 240),
        iconName: clampString(item.iconName, 40) || 'Monitor',
        order: Math.max(0, Math.min(1000, Number(item.order) || 0)),
      }))
      .filter((s: { title: string }) => Boolean(s.title))
      .sort((a: { order: number }, b: { order: number }) => a.order - b.order);

    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    store.services = sanitized;
    writeJsonAtomic(CMS_FILE, store);
    res.json({ services: sanitized });
  });

  app.put('/api/admin/projects', requireAdmin, (req: Request, res: Response) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const validCategories = new Set(['Video', 'Design', 'Posters', 'Thumbnails', 'Web']);
    for (const item of items) {
      if (!isSafeMediaUrl(item?.mediaUrl) || !isSafeMediaUrl(item?.thumbnailUrl)) {
        res.status(400).json({ error: 'Media URL must be http(s) or an uploaded asset.' });
        return;
      }
      if (!isSafeExternalUrl(item?.projectUrl)) {
        res.status(400).json({ error: 'Project external URL must start with https:// or http://.' });
        return;
      }
    }

    const sanitized = items
      .slice(0, 100)
      .map((item: Record<string, unknown>, idx: number) => ({
        id: isValidSlugId(item.id) ? item.id : `proj-${Date.now()}-${idx}`,
        title: clampString(item.title, 120),
        category: validCategories.has(String(item.category)) ? String(item.category) : 'Design',
        description: clampString(item.description, 1000),
        client: clampString(item.client, 100),
        year: clampString(item.year, 20),
        mediaType: item.mediaType === 'video' ? 'video' : 'image',
        mediaUrl: clampString(item.mediaUrl, 800),
        thumbnailUrl: clampString(item.thumbnailUrl || item.mediaUrl, 800),
        projectUrl: clampString(item.projectUrl, 500),
        featured: Boolean(item.featured),
        order: Math.max(0, Math.min(1000, Number(item.order) || 0)),
      }))
      .filter((p: { title: string }) => Boolean(p.title))
      .sort((a: { order: number }, b: { order: number }) => a.order - b.order);

    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    store.projects = sanitized;
    writeJsonAtomic(CMS_FILE, store);
    res.json({ projects: sanitized });
  });

  app.post('/api/admin/seed', requireAdmin, (req: Request, res: Response) => {
    const body = (req.body ?? {}) as CmsStore;
    const store = readJsonFile<CmsStore>(CMS_FILE, {});
    if (!store.profile && body.profile) store.profile = body.profile;
    if (!store.contact && body.contact) store.contact = body.contact;
    if (!store.settings && body.settings) store.settings = body.settings;
    if ((!store.skills || store.skills.length === 0) && Array.isArray(body.skills)) {
      store.skills = body.skills;
    }
    if ((!store.services || store.services.length === 0) && Array.isArray(body.services)) {
      store.services = body.services;
    }
    if ((!store.projects || store.projects.length === 0) && Array.isArray(body.projects)) {
      store.projects = body.projects;
    }
    writeJsonAtomic(CMS_FILE, store);
    res.json(store);
  });

  // --- Admin Messages Routes ---
  app.get('/api/admin/messages', requireAdmin, (_req: Request, res: Response) => {
    const messages = readJsonFile<StoredMessage[]>(MESSAGES_FILE, []);
    res.json({ messages });
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    if (!isValidSlugId(id)) {
      res.status(400).json({ error: 'Invalid message id.' });
      return;
    }
    const status = req.body?.status;
    if (status !== 'unread' && status !== 'read' && status !== 'archived') {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const messages = readJsonFile<StoredMessage[]>(MESSAGES_FILE, []);
    const updated = messages.map((m) => (m.id === id ? { ...m, status } : m));
    writeJsonAtomic(MESSAGES_FILE, updated);
    res.json({ messages: updated });
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    if (!isValidSlugId(id)) {
      res.status(400).json({ error: 'Invalid message id.' });
      return;
    }
    const messages = readJsonFile<StoredMessage[]>(MESSAGES_FILE, []);
    const updated = messages.filter((m) => m.id !== id);
    writeJsonAtomic(MESSAGES_FILE, updated);
    res.json({ messages: updated });
  });

  // --- Admin Media Upload Routes ---
  app.post('/api/upload', requireAdmin, (req: Request, res: Response) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : 'Upload failed.';
        res.status(400).json({ error: message });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No file provided.' });
        return;
      }
      const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
      res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        mediaType,
        size: req.file.size,
      });
    });
  });

  app.get('/api/uploads', requireAdmin, (_req: Request, res: Response) => {
    try {
      const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
      const files = entries
        .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && /^[a-zA-Z0-9._-]+$/.test(entry.name))
        .map((entry) => {
          const fullPath = path.resolve(UPLOADS_DIR, entry.name);
          const stat = fs.statSync(fullPath);
          const ext = path.extname(entry.name).toLowerCase();
          const mediaType: 'image' | 'video' = ['.mp4', '.webm', '.mov'].includes(ext) ? 'video' : 'image';
          return {
            filename: entry.name,
            url: `/uploads/${entry.name}`,
            mediaType,
            size: stat.size,
            modifiedAtMs: stat.mtimeMs,
          };
        })
        .sort((a, b) => b.modifiedAtMs - a.modifiedAtMs);
      res.json({ files });
    } catch {
      res.status(500).json({ error: 'Unable to read uploaded media files.' });
    }
  });

  app.delete('/api/upload/:filename', requireAdmin, (req: Request, res: Response) => {
    const rawName = String(req.params.filename ?? '');
    if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, rawName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Invalid file path.' });
      return;
    }
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    res.json({ deleted: true });
  });

  const distDir = path.resolve(ROOT_DIR, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html'));

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
