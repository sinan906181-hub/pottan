import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { FIELD_LIMITS } from '../types/portfolio';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  useIsDesktopPointer,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';
import { LineByLineReveal } from './motion/TextAnimations';

const STUDIO_HIGHLIGHTS = [
  'Usually responds within 24 hours',
  'Available for remote collaborations worldwide',
  'Open to selective freelance & retainer projects',
  'Focused on high-impact video, posters & web',
];

export function ContactSection() {
  const { contact, profile, settings, submitContactMessage } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeError, setShakeError] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contactContainerRef = useRef<HTMLElement | null>(null);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(sectionRef);

  const { scrollYProgress } = useScroll({
    target: contactContainerRef,
    offset: ['start end', 'end end'],
  });
  const studioBgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);

  const extractStat = (val: string, fallback: string) => {
    const match = val.match(/\d+\+?/);
    return match ? match[0] : fallback;
  };

  const toExternalHref = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const extractYoutubeHandle = (rawUrl: string) => {
    const match = rawUrl.match(/youtube\.com\/(@[A-Za-z0-9._-]+)/i);
    return match ? match[1] : 'YouTube Channel';
  };

  const socialLinks = [
    { label: 'YouTube', handle: extractYoutubeHandle(contact.youtube), url: contact.youtube },
    { label: 'Pinterest', handle: 'Pin Board', url: contact.pinterest },
    { label: 'Instagram', handle: 'Profile', url: contact.instagram },
    { label: 'Behance', handle: 'Portfolio', url: contact.behance },
    { label: 'LinkedIn', handle: 'Connect', url: contact.linkedin },
    { label: 'X / Twitter', handle: 'Updates', url: contact.xTwitter },
  ]
    .map((item) => ({ ...item, href: toExternalHref(item.url) }))
    .filter((item) => item.href.length > 0);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!contact.email) return;

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contact.email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = contact.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(textarea);
    }

    if (copied) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitted(false);
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to send message right now. Please try again.',
      );
      setShakeError(true);
      window.setTimeout(() => setShakeError(false), 450);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={contactContainerRef}
        id="contact"
        className="relative py-16 sm:py-24 bg-[#050505] overflow-hidden"
      >
        {/* Subtle Backdrop Atmosphere */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.45 }}
          animate={revealed ? { opacity: 1 } : undefined}
          transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          <motion.div
            style={{ scale: isDesktopPointer && !shouldReduceMotion ? studioBgScale : 1 }}
            className="w-full h-full opacity-[0.07] grayscale contrast-115"
          >
            <MediaFrame
              src={settings.images.contactStudioUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#050505]/92 to-[#050505]" />
          <div className="absolute top-16 right-[10%] w-80 h-80 rounded-full bg-[#9DFF3F]/[0.06] blur-[120px]" />
        </motion.div>

        <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* LEFT COLUMN: Stacked Heading + Mini Stats + Contact Info Badges */}
            <div className="lg:col-span-5 space-y-7">
              <div className="space-y-4">
                <p className="inline-flex items-center gap-2.5 text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#A1A1A1]">
                  <span aria-hidden="true" className="w-5 h-px bg-[#9DFF3F]/60" />
                  <span>START A PROJECT · WORK · 2026</span>
                </p>

                <h2
                  data-cursor="heading"
                  className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.88] text-[clamp(2.5rem,5.4vw,4.1rem)]"
                >
                  <span className="block text-white">LET&apos;S</span>
                  <span className="block text-white">WORK</span>
                  <span className="block text-[#9DFF3F] drop-shadow-[0_0_22px_rgba(157,255,63,0.25)]">
                    TOGETHER
                  </span>
                </h2>

                <LineByLineReveal
                  text={contact.ctaSubtext}
                  delay={0.12}
                  stagger={0.07}
                  lineClassName="text-sm sm:text-base text-[#A1A1A1] leading-relaxed"
                />
              </div>

              {/* 3-Column Mini Stats Row (matches video) */}
              <div className="grid grid-cols-3 gap-4 py-5 border-y border-white/[0.08]">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    {extractStat(profile.statsProjects, '140+')}
                  </p>
                  <p className="mt-0.5 text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1A1]">
                    Projects
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    {extractStat(profile.statsClients, '65+')}
                  </p>
                  <p className="mt-0.5 text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1A1]">
                    Clients
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#9DFF3F] tabular-nums">
                    24h
                  </p>
                  <p className="mt-0.5 text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1A1]">
                    Response
                  </p>
                </div>
              </div>

              {/* Clean Circular-Icon Contact Info List */}
              <div className="space-y-3.5 text-sm">
                {contact.email && (
                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -14 }}
                    animate={revealed ? { opacity: 1, x: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.08, ease: CINEMATIC_EASE }}
                    className="flex items-center justify-between gap-2 rounded-xl p-2 -ml-2 hover:bg-white/[0.03] transition-colors"
                  >
                    <a
                      href={`mailto:${contact.email}`}
                      className="group flex items-center gap-3.5 text-[#A1A1A1] hover:text-white transition-colors min-w-0"
                    >
                      <span className="w-10 h-10 rounded-full bg-[#0D0D0F] border border-white/[0.1] flex items-center justify-center text-[#9DFF3F] shrink-0 group-hover:border-[#9DFF3F]/60 transition-colors">
                        <Mail className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1A1]/70">
                          Email
                        </span>
                        <span className="block text-white font-medium truncate">
                          {contact.email}
                        </span>
                      </span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-[#9DFF3F]/25 bg-[#0D0D0F] text-[#A1A1A1] hover:text-white hover:border-[#B6FF55] transition-colors shrink-0 cursor-pointer"
                    >
                      <AnimatePresence mode="wait">
                        {copiedEmail ? (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            className="inline-flex items-center gap-1 text-[#9DFF3F] font-medium"
                          >
                            <Check className="w-3 h-3" />
                            Copied!
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="inline-flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            Copy
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </motion.div>
                )}

                {contact.phone && (
                  <motion.a
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -14 }}
                    animate={revealed ? { opacity: 1, x: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.14, ease: CINEMATIC_EASE }}
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="group flex items-center gap-3.5 p-2 -ml-2 rounded-xl hover:bg-white/[0.03] transition-colors"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#0D0D0F] border border-white/[0.1] flex items-center justify-center text-[#9DFF3F] shrink-0 group-hover:border-[#9DFF3F]/60 transition-colors">
                      <Phone className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1A1]/70">
                        Phone
                      </span>
                      <span className="block text-white font-medium tabular-nums">
                        {contact.phone}
                      </span>
                    </span>
                  </motion.a>
                )}

                {contact.location && (
                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -14 }}
                    animate={revealed ? { opacity: 1, x: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.2, ease: CINEMATIC_EASE }}
                    className="flex items-center gap-3.5 p-2 -ml-2"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#0D0D0F] border border-white/[0.1] flex items-center justify-center text-[#9DFF3F] shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#A1A1A1]/70">
                        Location
                      </span>
                      <span className="block text-white font-medium">{contact.location}</span>
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Active Social Channels (YouTube, Pinterest, etc.) */}
              {socialLinks.length > 0 && (
                <div className="pt-2 space-y-2.5">
                  <p className="text-[10px] font-mono-tabular uppercase tracking-[0.18em] text-[#A1A1A1]/75">
                    Social Channels
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {socialLinks.map((social, idx) => (
                      <motion.a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={revealed ? { opacity: 1, y: 0 } : undefined}
                        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                        transition={{
                          duration: 0.35,
                          delay: 0.22 + idx * 0.05,
                          ease: CINEMATIC_EASE,
                        }}
                        className="group flex items-center justify-between gap-3 rounded-xl bg-[#0D0D0F] border border-white/[0.1] px-4 py-3 hover:border-[#9DFF3F]/55 hover:shadow-[0_10px_28px_-12px_rgba(157,255,63,0.3)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#9DFF3F]"
                      >
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-white group-hover:text-[#9DFF3F] transition-colors truncate">
                            {social.label}
                          </span>
                          <span className="block text-[11px] text-[#A1A1A1] truncate">
                            {social.handle}
                          </span>
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[#9DFF3F] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </motion.a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Two Stacked Dark Cards (Form + Availability Promise Card) */}
            <div className="lg:col-span-7 space-y-5">
              {settings.website.contactFormEnabled && (
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  animate={
                    revealed
                      ? {
                          opacity: 1,
                          y: 0,
                          x: shakeError ? [0, -7, 7, -4, 4, 0] : 0,
                        }
                      : undefined
                  }
                  transition={{ duration: 0.5, delay: 0.08, ease: CINEMATIC_EASE }}
                  className="relative rounded-2xl bg-[#0B0B0D] border border-white/[0.09] p-6 sm:p-8 shadow-[0_24px_75px_rgba(0,0,0,0.88)] overflow-hidden"
                >
                  <div className="mb-6">
                    <h3 className="font-display text-lg font-bold text-white">
                      Send me a message
                    </h3>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                    {/* Floating Label: Name */}
                    <div className="relative">
                      <label
                        htmlFor="contact-name"
                        className={`pointer-events-none absolute left-4 transition-all duration-200 ease-out z-10 ${
                          focusedField === 'name' || name.length > 0
                            ? 'top-2 text-[11px] font-semibold text-[#9DFF3F]'
                            : 'top-1/2 -translate-y-1/2 text-sm text-[#A1A1A1]'
                        }`}
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.contactName}
                        value={name}
                        onFocus={() => setFocusedField('name')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={focusedField === 'name' ? 'Your name' : ''}
                        className="w-full px-4 pt-6 pb-2.5 text-sm rounded-xl bg-[#050505] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#9DFF3F] focus:shadow-[0_0_0_3px_rgba(157,255,63,0.14)] transition-all duration-200"
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-3 bottom-0 h-[1.5px] bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] origin-left transition-transform duration-300 ${
                          focusedField === 'name' ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </div>

                    {/* Floating Label: Email */}
                    <div className="relative">
                      <label
                        htmlFor="contact-email"
                        className={`pointer-events-none absolute left-4 transition-all duration-200 ease-out z-10 ${
                          focusedField === 'email' || email.length > 0
                            ? 'top-2 text-[11px] font-semibold text-[#9DFF3F]'
                            : 'top-1/2 -translate-y-1/2 text-sm text-[#A1A1A1]'
                        }`}
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={FIELD_LIMITS.email}
                        value={email}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={focusedField === 'email' ? 'you@example.com' : ''}
                        className="w-full px-4 pt-6 pb-2.5 text-sm rounded-xl bg-[#050505] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#9DFF3F] focus:shadow-[0_0_0_3px_rgba(157,255,63,0.14)] transition-all duration-200"
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-3 bottom-0 h-[1.5px] bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] origin-left transition-transform duration-300 ${
                          focusedField === 'email' ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </div>

                    {/* Floating Label: Message */}
                    <div className="relative">
                      <label
                        htmlFor="contact-message"
                        className={`pointer-events-none absolute left-4 transition-all duration-200 ease-out z-10 ${
                          focusedField === 'message' || message.length > 0
                            ? 'top-2.5 text-[11px] font-semibold text-[#9DFF3F]'
                            : 'top-4 text-sm text-[#A1A1A1]'
                        }`}
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        maxLength={FIELD_LIMITS.contactMessage}
                        value={message}
                        onFocus={() => setFocusedField('message')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={
                          focusedField === 'message'
                            ? 'Tell Sahal about your project, timeline, and goals...'
                            : ''
                        }
                        className="w-full px-4 pt-7 pb-3 text-sm rounded-xl bg-[#050505] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#9DFF3F] focus:shadow-[0_0_0_3px_rgba(157,255,63,0.14)] transition-all duration-200 resize-y"
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-3 bottom-0 h-[1.5px] bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] origin-left transition-transform duration-300 ${
                          focusedField === 'message' ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-sm text-rose-400">
                        {errorMsg}
                      </p>
                    )}

                    {submitted && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        role="status"
                        className="flex items-center gap-2.5 text-sm text-[#9DFF3F] bg-[#9DFF3F]/10 border border-[#9DFF3F]/35 rounded-xl px-4 py-3"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Message received. Sahal will get back to you shortly.</span>
                      </motion.div>
                    )}

                    {/* Full-Width Solid Neon Lime CTA Button matching video */}
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={shouldReduceMotion || submitting ? undefined : { scale: 1.01, y: -1 }}
                      whileTap={shouldReduceMotion || submitting ? undefined : { scale: 0.985 }}
                      className="btn-light-sweep group w-full py-3.5 px-6 rounded-xl bg-[#9DFF3F] hover:bg-[#B6FF55] text-[#050505] font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-[0_10px_30px_-6px_rgba(157,255,63,0.45)] transition-all duration-200 disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          <span>Send Message</span>
                        </>
                      )}
                    </motion.button>
                  </form>
                </motion.div>
              )}

              {/* Second Dark Info Card below Form (matches video) */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={revealed ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.5, delay: 0.16, ease: CINEMATIC_EASE }}
                className="rounded-2xl bg-[#0B0B0D] border border-white/[0.09] p-6 sm:p-7 space-y-4"
              >
                <div className="space-y-1.5">
                  <h3 className="font-display text-base sm:text-lg font-bold text-white">
                    Let&apos;s create something amazing together!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A1A1A1] leading-relaxed">
                    Whether you have a specific creative brief in mind or want to explore visual direction, I&apos;d love to hear from you.
                  </p>
                </div>

                <ul className="space-y-2.5 pt-1">
                  {STUDIO_HIGHLIGHTS.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-xs sm:text-sm text-[#A1A1A1]"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#9DFF3F]/15 border border-[#9DFF3F]/55 flex items-center justify-center text-[#9DFF3F] shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </div>
    </section>
  );
}
