import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { FIELD_LIMITS } from '../types/portfolio';
import { MediaFrame } from './MediaFrame';
import {
  CINEMATIC_EASE,
  ExpandingGoldLine,
  MagneticWrapper,
  RevealHeading,
  useSafeViewportReveal,
} from './motion/MotionPrimitives';

export function ContactSection() {
  const { contact, profile, settings, submitContactMessage } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const revealed = useSafeViewportReveal(sectionRef);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const footerRevealed = useSafeViewportReveal(footerRef);

  const footerLinks = settings.navigation.links.filter((link) => link.visible);

  const socialLinks = [
    { label: 'YouTube', url: contact.youtube },
    { label: 'Pinterest', url: contact.pinterest },
    { label: 'Instagram', url: contact.instagram },
    { label: 'Behance', url: contact.behance },
    { label: 'LinkedIn', url: contact.linkedin },
    { label: 'X / Twitter', url: contact.xTwitter },
  ].filter((item) => item.url.trim().length > 0);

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
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section id="contact" className="relative py-16 sm:py-24 bg-[#0A0A0F] overflow-hidden">
        {/* Dramatic Dark Studio Interior & Purple/Gold Lighting */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.5 }}
          animate={revealed ? { opacity: 1 } : undefined}
          transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          <motion.div
            animate={shouldReduceMotion ? undefined : { scale: [1.02, 1.05, 1.02] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="w-full h-full opacity-[0.14]"
          >
            <MediaFrame
              src={settings.images.contactStudioUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050507] via-[#0A0A0F]/86 to-[#050507]" />
          <div className="absolute top-12 right-[12%] w-80 h-80 rounded-full bg-gradient-to-tr from-[#8B5CF6]/18 via-[#A855F7]/10 to-transparent blur-[95px] sm:blur-[110px]" />
          <div className="hidden sm:block absolute bottom-8 left-[8%] w-72 h-72 rounded-full bg-gradient-to-tr from-[#8B5CF6]/10 via-[#D4AF37]/8 to-transparent blur-[100px]" />
        </motion.div>

        <div ref={sectionRef} className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: CTA & Direct Contact */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <motion.p
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={revealed ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.4, ease: CINEMATIC_EASE }}
                  className="text-sm font-semibold text-[#D4AF37]"
                >
                  Contact
                </motion.p>
                <RevealHeading
                  text={contact.ctaHeading}
                  highlightWords={['Great']}
                  highlightTone="gold"
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight text-balance"
                />
                <ExpandingGoldLine className="w-20" tone="aurora" />
                <motion.p
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={revealed ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.45, delay: 0.12, ease: CINEMATIC_EASE }}
                  className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed"
                >
                  {contact.ctaSubtext}
                </motion.p>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/[0.08] text-sm">
                {contact.email && (
                  <motion.a
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -14 }}
                    animate={revealed ? { opacity: 1, x: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.08, ease: CINEMATIC_EASE }}
                    href={`mailto:${contact.email}`}
                    className="group flex items-center gap-3 p-2.5 -ml-2.5 rounded-xl hover:bg-[#8B5CF6]/[0.12] text-[#A1A1AA] hover:text-white transition-all duration-200"
                  >
                    <Mail className="w-4 h-4 text-[#D4AF37] shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]" />
                    <span className="break-all">{contact.email}</span>
                  </motion.a>
                )}
                {contact.phone && (
                  <motion.a
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -14 }}
                    animate={revealed ? { opacity: 1, x: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.14, ease: CINEMATIC_EASE }}
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="group flex items-center gap-3 p-2.5 -ml-2.5 rounded-xl hover:bg-[#8B5CF6]/[0.12] text-[#A1A1AA] hover:text-white transition-all duration-200"
                  >
                    <Phone className="w-4 h-4 text-[#D4AF37] shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]" />
                    <span className="tabular-nums">{contact.phone}</span>
                  </motion.a>
                )}
                {contact.location && (
                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -14 }}
                    animate={revealed ? { opacity: 1, x: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.2, ease: CINEMATIC_EASE }}
                    className="flex items-center gap-3 p-2.5 -ml-2.5 rounded-xl text-[#A1A1AA]"
                  >
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>{contact.location}</span>
                  </motion.div>
                )}
              </div>

              {socialLinks.length > 0 && (
                <div className="pt-4 border-t border-white/[0.08] space-y-3">
                  <p className="text-xs font-medium text-[#A1A1AA]">Social Media</p>
                  <div className="flex flex-wrap gap-3">
                    {socialLinks.map((social, idx) => (
                      <MagneticWrapper key={social.label} strength={0.18}>
                        <motion.a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                          animate={revealed ? { opacity: 1, y: 0 } : undefined}
                          transition={{ duration: 0.34, delay: 0.1 + idx * 0.04, ease: CINEMATIC_EASE }}
                          whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.04 }}
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                          className="btn-light-sweep group inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg glass-surface text-white hover:border-[#8B5CF6]/65 hover:shadow-[0_0_20px_rgba(139,92,246,0.34)] focus-visible:outline-2 focus-visible:outline-[#D4AF37] transition-all duration-200"
                        >
                          {social.label}
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#A1A1AA] transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110 group-hover:text-[#F5D76E]" />
                        </motion.a>
                      </MagneticWrapper>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Dark Luxury Glass Contact Form */}
            {settings.website.contactFormEnabled && (
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={revealed ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.5, delay: 0.08, ease: CINEMATIC_EASE }}
                className="lg:col-span-7 relative glass-surface rounded-2xl p-6 sm:p-8 shadow-[0_24px_75px_rgba(0,0,0,0.82),0_0_60px_rgba(139,92,246,0.16)] overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#8B5CF6]/60 via-[#A855F7]/50 to-[#D4AF37]/45 pointer-events-none"
                />

                <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                      animate={revealed ? { opacity: 1, y: 0 } : undefined}
                      transition={{ duration: 0.4, delay: 0.12, ease: CINEMATIC_EASE }}
                      className="space-y-2"
                    >
                      <label
                        htmlFor="contact-name"
                        className={`block text-xs font-medium transition-all duration-200 ${
                          focusedField === 'name'
                            ? 'text-[#D4AF37] -translate-y-0.5 translate-x-0.5'
                            : 'text-[#A1A1AA]'
                        }`}
                      >
                        Name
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
                        placeholder="Your name"
                        className="w-full px-4 py-3 text-sm rounded-xl bg-[#050507]/85 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.2),0_0_22px_rgba(139,92,246,0.25)] transition-all duration-200"
                      />
                    </motion.div>

                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                      animate={revealed ? { opacity: 1, y: 0 } : undefined}
                      transition={{ duration: 0.4, delay: 0.18, ease: CINEMATIC_EASE }}
                      className="space-y-2"
                    >
                      <label
                        htmlFor="contact-email"
                        className={`block text-xs font-medium transition-all duration-200 ${
                          focusedField === 'email'
                            ? 'text-[#D4AF37] -translate-y-0.5 translate-x-0.5'
                            : 'text-[#A1A1AA]'
                        }`}
                      >
                        Email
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
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 text-sm rounded-xl bg-[#050507]/85 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.2),0_0_22px_rgba(139,92,246,0.25)] transition-all duration-200"
                      />
                    </motion.div>
                  </div>

                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={revealed ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.24, ease: CINEMATIC_EASE }}
                    className="space-y-2"
                  >
                    <label
                      htmlFor="contact-message"
                      className={`block text-xs font-medium transition-all duration-200 ${
                        focusedField === 'message'
                          ? 'text-[#D4AF37] -translate-y-0.5 translate-x-0.5'
                          : 'text-[#A1A1AA]'
                      }`}
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      maxLength={FIELD_LIMITS.contactMessage}
                      value={message}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell Sahal about your project, timeline, and creative goals..."
                      className="w-full px-4 py-3 text-sm rounded-xl bg-[#050507]/85 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.2),0_0_22px_rgba(139,92,246,0.25)] transition-all duration-200 resize-y"
                    />
                  </motion.div>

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
                      className="flex items-center gap-2.5 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Message received. Sahal will get back to you shortly.</span>
                    </motion.div>
                  )}

                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={revealed ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 0.3, ease: CINEMATIC_EASE }}
                  >
                    <MagneticWrapper strength={0.22}>
                      <motion.button
                        type="submit"
                        disabled={submitting}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.96, y: 0 }}
                        transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
                        className="btn-light-sweep group inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 shadow-[0_8px_28px_-4px_rgba(139,92,246,0.45),0_0_14px_rgba(212,175,55,0.16)] hover:shadow-[0_14px_34px_-4px_rgba(168,85,247,0.6),0_0_20px_rgba(212,175,55,0.28)] focus-visible:outline-2 focus-visible:outline-[#D4AF37] disabled:opacity-60 transition-all duration-200 cursor-pointer"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4 text-[#F5D76E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        )}
                        {submitting ? 'Sending...' : 'Send Message'}
                      </motion.button>
                    </MagneticWrapper>
                  </motion.div>
                </form>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Clean Minimal Dark Luxury Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#050507] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/65 via-[#A855F7]/50 to-[#D4AF37]/45 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -top-12 left-1/2 -translate-x-1/2 w-[480px] h-24 rounded-full bg-gradient-to-r from-[#8B5CF6]/16 via-[#A855F7]/10 to-[#D4AF37]/10 blur-3xl pointer-events-none"
        />

        <motion.div
          ref={footerRef}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={footerRevealed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.48, ease: CINEMATIC_EASE }}
          className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-8 relative z-10"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <a
                href="#top"
                className="font-display text-lg font-bold text-white hover:text-[#C084FC] transition-colors"
              >
                {profile.brandName}
              </a>
              <p className="text-xs text-[#A1A1AA]">{profile.tagline}</p>
            </div>

            {settings.navigation.showFooterNav && (
              <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#A1A1AA]">
                {footerLinks.map((link) => (
                  <a
                    key={`${link.id}-${link.href}`}
                    href={link.href}
                    className="hover:text-[#C084FC] transition-colors duration-150"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition-colors duration-150"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="w-3 h-3 text-[#D4AF37]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between gap-4 text-xs text-[#A1A1AA]/75">
            <span>
              © {new Date().getFullYear()} <span className="text-[#D4AF37] font-medium">{profile.brandName}</span>. {settings.website.footerCopyright}
            </span>
          </div>
        </motion.div>
      </footer>
    </>
  );
}
