import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SiteSettings } from '../../types/portfolio';

export function WebsiteSettingsPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { settings, saveSettings, resetSettings } = usePortfolio();
  const [draft, setDraft] = useState<SiteSettings['website']>(settings.website);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(settings.website);
  }, [settings.website]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveSettings({ ...settings, website: draft });
      onNotify('Website settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save website settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    setError('');
    setResetting(true);
    try {
      await resetSettings();
      onNotify('All website settings restored to defaults.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset settings.');
    } finally {
      setResetting(false);
    }
  };

  const sectionToggles: {
    key:
      | 'showStatsStrip'
      | 'showMarquee'
      | 'showAbout'
      | 'showSkills'
      | 'showServices'
      | 'showPortfolio'
      | 'showContact'
      | 'contactFormEnabled';
    label: string;
  }[] = [
    { key: 'showStatsStrip', label: 'Hero Metrics Strip' },
    { key: 'showMarquee', label: 'Disciplines Marquee Banner' },
    { key: 'showAbout', label: 'About Section' },
    { key: 'showSkills', label: 'Skills Section' },
    { key: 'showServices', label: 'Services Section' },
    { key: 'showPortfolio', label: 'Portfolio Projects Section' },
    { key: 'showContact', label: 'Contact Section' },
    { key: 'contactFormEnabled', label: 'Public Contact Form' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Website Settings</h2>
          <p className="text-sm text-[#A1A1A1]">
            Control section visibility, footer copyright, maintenance notice, and global site defaults.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={resetting}
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-xl bg-[#0D0D0F] border border-[#9DFF3F]/20 text-[#A1A1A1] hover:text-white hover:border-[#B6FF55]/50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {resetting ? 'Resetting...' : 'Reset Defaults'}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      {/* Section Visibility */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Section Visibility</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sectionToggles.map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18 text-xs font-medium text-white cursor-pointer"
            >
              <input
                type="checkbox"
                checked={draft[item.key]}
                onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#9DFF3F]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Footer & Maintenance */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Footer &amp; Maintenance</h3>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#A1A1A1]">Footer Copyright Text</label>
          <input
            type="text"
            maxLength={FIELD_LIMITS.footerCopyright}
            value={draft.footerCopyright}
            onChange={(e) => setDraft({ ...draft, footerCopyright: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18 cursor-pointer">
          <div>
            <p className="font-display text-sm font-semibold text-white">Studio Maintenance Banner</p>
            <p className="text-xs text-[#A1A1A1]">
              Display a subtle top notice banner on the public site when updating projects.
            </p>
          </div>
          <input
            type="checkbox"
            checked={draft.maintenanceMode}
            onChange={(e) => setDraft({ ...draft, maintenanceMode: e.target.checked })}
            className="w-5 h-5 accent-[#9DFF3F]"
          />
        </label>

        {draft.maintenanceMode && (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">Maintenance Notice Message</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.maintenanceMessage}
              value={draft.maintenanceMessage}
              onChange={(e) => setDraft({ ...draft, maintenanceMessage: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
        )}
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
