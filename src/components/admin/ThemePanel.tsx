import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { DEFAULT_SETTINGS } from '../../data/defaultContent';
import type { SiteSettings } from '../../types/portfolio';

const THEME_PRESETS: { name: string; theme: SiteSettings['theme'] }[] = [
  {
    name: 'Dark Luxury Purple & Gold (Default)',
    theme: DEFAULT_SETTINGS.theme,
  },
  {
    name: 'Midnight Violet & Bright Gold',
    theme: {
      bgPrimary: '#06050A',
      bgSecondary: '#0C0A12',
      cardSurface: '#13111A',
      purpleAccent: '#8B5CF6',
      purpleGlow: '#C084FC',
      goldAccent: '#F5D76E',
      goldHover: '#D4AF37',
      textPrimary: '#FFFFFF',
      textMuted: '#A1A1AA',
    },
  },
  {
    name: 'Pure Obsidian & Electric Purple',
    theme: {
      bgPrimary: '#040406',
      bgSecondary: '#0A0A0F',
      cardSurface: '#111116',
      purpleAccent: '#A855F7',
      purpleGlow: '#C084FC',
      goldAccent: '#D4AF37',
      goldHover: '#F5D76E',
      textPrimary: '#FFFFFF',
      textMuted: '#A1A1AA',
    },
  },
];

const COLOR_FIELDS: { key: keyof SiteSettings['theme']; label: string }[] = [
  { key: 'bgPrimary', label: 'Primary Background' },
  { key: 'bgSecondary', label: 'Secondary Background' },
  { key: 'cardSurface', label: 'Card Surface' },
  { key: 'purpleAccent', label: 'Electric Purple Accent' },
  { key: 'purpleGlow', label: 'Neon Purple Glow' },
  { key: 'goldAccent', label: 'Luxury Gold Accent' },
  { key: 'goldHover', label: 'Bright Gold Accent' },
  { key: 'textPrimary', label: 'Primary Text' },
  { key: 'textMuted', label: 'Secondary Text' },
];

export function ThemePanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { settings, saveSettings } = usePortfolio();
  const [draft, setDraft] = useState<SiteSettings['theme']>(settings.theme);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(settings.theme);
  }, [settings.theme]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveSettings({ ...settings, theme: draft });
      onNotify('Theme palette updated across the website.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save theme settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Theme &amp; Colors</h2>
          <p className="text-sm text-[#A1A1AA]">
            Customize the dark luxury palette, electric purple lighting, gold accents, and text contrast.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_SETTINGS.theme)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-xl bg-[#111116] border border-[#8B5CF6]/25 text-[#A1A1AA] hover:text-white hover:border-[#D4AF37]/50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Default
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 hover:shadow-[0_0_24px_rgba(139,92,246,0.38)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Theme'}
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-sm font-semibold text-white">Luxury Presets</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setDraft(preset.theme)}
              className="p-3.5 rounded-xl bg-[#050507] border border-[#8B5CF6]/25 hover:border-[#D4AF37]/60 text-left space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                {[preset.theme.bgPrimary, preset.theme.cardSurface, preset.theme.purpleAccent, preset.theme.goldAccent].map(
                  (swatch, i) => (
                    <span
                      key={i}
                      className="w-5 h-5 rounded-md border border-white/15"
                      style={{ backgroundColor: swatch }}
                    />
                  ),
                )}
              </div>
              <p className="text-xs font-medium text-white">{preset.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Color Pickers */}
      <div className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLOR_FIELDS.map((field) => (
            <div
              key={field.key}
              className="p-4 rounded-xl bg-[#050507] border border-[#8B5CF6]/20 space-y-2"
            >
              <label className="block text-xs font-medium text-[#A1A1AA]">{field.label}</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={draft[field.key]}
                  onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value.toUpperCase() })}
                  className="w-10 h-10 rounded-lg bg-transparent border border-[#8B5CF6]/30 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  maxLength={7}
                  pattern="^#[0-9a-fA-F]{6}$"
                  value={draft[field.key]}
                  onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-lg bg-[#111116] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
