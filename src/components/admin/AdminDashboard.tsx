import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  FolderKanban,
  Home,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Mail,
  Palette,
  PhoneCall,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { AboutPanel } from './AboutPanel';
import { AnimationsPanel } from './AnimationsPanel';
import { ContactPanel } from './ContactPanel';
import { HomePanel } from './HomePanel';
import { ImagesPanel } from './ImagesPanel';
import { MessagesPanel } from './MessagesPanel';
import { NavigationPanel } from './NavigationPanel';
import { ProjectsPanel } from './ProjectsPanel';
import { SecurityPanel } from './SecurityPanel';
import { SeoPanel } from './SeoPanel';
import { ServicesPanel } from './ServicesPanel';
import { SkillsPanel } from './SkillsPanel';
import { ThemePanel } from './ThemePanel';
import { WebsiteSettingsPanel } from './WebsiteSettingsPanel';

type AdminTab =
  | 'home'
  | 'about'
  | 'skills'
  | 'services'
  | 'portfolio'
  | 'contact'
  | 'messages'
  | 'images'
  | 'animations'
  | 'theme'
  | 'navigation'
  | 'seo'
  | 'website'
  | 'security';

interface NavItem {
  id: AdminTab;
  label: string;
  icon: typeof Home;
  count?: number;
}

export function AdminDashboard({ onBackToPublic }: { onBackToPublic: () => void }) {
  const {
    authReady,
    isPasswordConfigured,
    isAdmin,
    signInAdmin,
    setupAdminPassword,
    signOutAdmin,
    projects,
    services,
    skills,
    messages,
    seedDefaultContent,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<AdminTab>('home');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState('');

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 3500);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Incorrect admin password. Please try again.');
      return;
    }
    setSigningIn(true);
    try {
      await signInAdmin(password);
      setPassword('');
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message
          ? err.message
          : 'Incorrect admin password. Please try again.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Admin password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSigningIn(true);
    try {
      await setupAdminPassword(password);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to set admin password.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setAuthError('');
    await signOutAdmin();
  };

  const handleSyncDefaults = async () => {
    setSyncing(true);
    try {
      await seedDefaultContent();
      notify('Default portfolio data synced.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to sync defaults.');
    } finally {
      setSyncing(false);
    }
  };

  // Loading auth status
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#08080A] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#0D0D0F] border border-[#9DFF3F]/20 rounded-2xl p-8 space-y-4">
          <div className="h-6 w-40 bg-white/10 rounded animate-pulse" />
          <div className="h-4 w-64 bg-white/[0.06] rounded animate-pulse" />
          <div className="h-11 w-full bg-white/10 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Protected Admin Password Login Gate
  if (!isAdmin) {
    return (
      <div className="relative min-h-screen bg-[#08080A] flex items-center justify-center p-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-[#9DFF3F]/14 blur-[140px] pointer-events-none"
        />

        <motion.div
          animate={authError ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.36 }}
          className="relative z-10 w-full max-w-md bg-[#0D0D0F] border border-[#9DFF3F]/22 rounded-2xl p-8 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(157,255,63,0.14)]"
        >
          <div className="space-y-2.5">
            <div className="w-11 h-11 rounded-xl bg-[#9DFF3F]/15 border border-[#9DFF3F]/30 text-[#B6FF55] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white pt-1">
              Studio Admin Login
            </h1>
            <p className="text-sm text-[#A1A1A1] leading-relaxed">
              {isPasswordConfigured
                ? 'Enter the administrator password to access full website controls.'
                : 'Initialize the administrator password to secure and unlock the Studio Admin Panel.'}
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
            >
              {authError}
            </div>
          )}

          {isPasswordConfigured ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-medium text-[#A1A1A1]"
                >
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-4 py-3 pr-11 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/22 text-white placeholder:text-[#A1A1A1]/50 focus:outline-none focus:border-[#B6FF55] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3.5 flex items-center text-[#A1A1A1] hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full py-3 px-4 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {signingIn ? 'Verifying...' : 'Login to Admin Panel'}
                </button>

                <button
                  type="button"
                  onClick={onBackToPublic}
                  className="w-full py-3 px-4 text-sm font-medium rounded-xl bg-[#08080A] text-[#A1A1A1] hover:text-white border border-[#9DFF3F]/20 hover:border-[#B6FF55]/50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Public Website
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleFirstRunSetup} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="admin-setup-password"
                  className="block text-xs font-medium text-[#A1A1A1]"
                >
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    id="admin-setup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    autoFocus
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-4 py-3 pr-11 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/22 text-white placeholder:text-[#A1A1A1]/50 focus:outline-none focus:border-[#B6FF55] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3.5 flex items-center text-[#A1A1A1] hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="admin-setup-confirm"
                  className="block text-xs font-medium text-[#A1A1A1]"
                >
                  Confirm Admin Password
                </label>
                <input
                  id="admin-setup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter admin password"
                  className="w-full px-4 py-3 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/22 text-white placeholder:text-[#A1A1A1]/50 focus:outline-none focus:border-[#B6FF55] transition-colors"
                />
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full py-3 px-4 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {signingIn ? 'Saving...' : 'Login to Admin Panel'}
                </button>

                <button
                  type="button"
                  onClick={onBackToPublic}
                  className="w-full py-3 px-4 text-sm font-medium rounded-xl bg-[#08080A] text-[#A1A1A1] hover:text-white border border-[#9DFF3F]/20 hover:border-[#B6FF55]/50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Public Website
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    );
  }

  const contentNavItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'about', label: 'About', icon: User },
    { id: 'skills', label: 'Skills', icon: Layers, count: skills.length },
    { id: 'services', label: 'Services', icon: Briefcase, count: services.length },
    { id: 'portfolio', label: 'Portfolio', icon: FolderKanban, count: projects.length },
    { id: 'contact', label: 'Contact', icon: PhoneCall },
    { id: 'messages', label: 'Messages', icon: Mail, count: unreadCount },
  ];

  const systemNavItems: NavItem[] = [
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'animations', label: 'Animations', icon: Sparkles },
    { id: 'theme', label: 'Theme', icon: Palette },
    { id: 'navigation', label: 'Navigation', icon: Compass },
    { id: 'seo', label: 'SEO', icon: Search },
    { id: 'website', label: 'Website Settings', icon: Settings },
    { id: 'security', label: 'Security & Access', icon: KeyRound },
  ];

  const allItems = [...contentNavItems, ...systemNavItems];
  const activeLabel = allItems.find((item) => item.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-[#08080A] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#9DFF3F]/18 bg-[#0D0D0F] flex flex-col justify-between">
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold text-white">SAHAL</p>
              <p className="text-xs text-[#B6FF55]">Admin Control Studio</p>
            </div>
            <div className="lg:hidden flex items-center gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#08080A] border border-[#9DFF3F]/20 text-[#A1A1A1] hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
              <button
                type="button"
                onClick={onBackToPublic}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#08080A] border border-[#9DFF3F]/20 text-[#A1A1A1] hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Site
              </button>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="space-y-5">
            <div className="space-y-1.5">
              <p className="hidden lg:block px-3 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1A1]/65">
                Sections &amp; Inbox
              </p>
              <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                {contentNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] font-semibold border border-[#B6FF55]/40 shadow-[0_0_20px_rgba(157,255,63,0.28)]'
                          : 'text-[#A1A1A1] hover:text-white hover:bg-[#9DFF3F]/12'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </span>
                      {typeof item.count === 'number' && (
                        <span
                          className={`font-mono-tabular text-xs ${
                            isActive ? 'text-[#08080A]/80 font-bold' : 'text-[#A1A1A1]/70'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="hidden lg:block px-3 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1A1]/65">
                Design &amp; System
              </p>
              <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                {systemNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] font-semibold border border-[#B6FF55]/40 shadow-[0_0_20px_rgba(157,255,63,0.28)]'
                          : 'text-[#A1A1A1] hover:text-white hover:bg-[#9DFF3F]/12'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-[#9DFF3F]/18 space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#A1A1A1] truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B6FF55] shrink-0" />
            <span className="truncate">Admin Session Active</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#08080A] text-[#A1A1A1] hover:text-white border border-[#9DFF3F]/20 hover:border-[#B6FF55]/50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 px-5 sm:px-8 border-b border-[#9DFF3F]/18 flex items-center justify-between gap-4 bg-[#08080A]/90 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-2 text-sm text-[#A1A1A1] min-w-0">
            <span className="whitespace-nowrap">Admin</span>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium truncate">{activeLabel}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={syncing}
              onClick={handleSyncDefaults}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0D0D0F] text-[#A1A1A1] hover:text-white border border-[#9DFF3F]/20 hover:border-[#B6FF55]/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync Defaults
            </button>
            <button
              type="button"
              onClick={onBackToPublic}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0D0D0F] text-white border border-[#9DFF3F]/30 hover:border-[#B6FF55]/60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#B6FF55]" />
              View Public Site
            </button>
          </div>
        </header>

        {/* Toast Feedback */}
        {toast && (
          <div className="mx-5 sm:mx-8 mt-5 flex items-center gap-2.5 px-4 py-3 text-sm rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <main className="p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'home' && <HomePanel onNotify={notify} />}
          {activeTab === 'about' && <AboutPanel onNotify={notify} />}
          {activeTab === 'skills' && <SkillsPanel onNotify={notify} />}
          {activeTab === 'services' && <ServicesPanel onNotify={notify} />}
          {activeTab === 'portfolio' && <ProjectsPanel onNotify={notify} />}
          {activeTab === 'contact' && <ContactPanel onNotify={notify} />}
          {activeTab === 'messages' && <MessagesPanel onNotify={notify} />}
          {activeTab === 'images' && <ImagesPanel onNotify={notify} />}
          {activeTab === 'animations' && <AnimationsPanel onNotify={notify} />}
          {activeTab === 'theme' && <ThemePanel onNotify={notify} />}
          {activeTab === 'navigation' && <NavigationPanel onNotify={notify} />}
          {activeTab === 'seo' && <SeoPanel onNotify={notify} />}
          {activeTab === 'website' && <WebsiteSettingsPanel onNotify={notify} />}
          {activeTab === 'security' && <SecurityPanel onNotify={notify} />}
        </main>
      </div>
    </div>
  );
}
