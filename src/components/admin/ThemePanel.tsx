import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { DEFAULT_SETTINGS } from '../../data/defaultContent';
import type { SiteSettings } from '../../types/portfolio';

const THEME_PRESETS: { name: string; theme: SiteSettings['theme'] }[] = [
  {
    name: 'Black + Neon Lime (Default)',
    theme: DEFAULT_SETTINGS.theme,
  },
  {
    name: 'Carbon Black & Bright Lime',
    theme: {
      bgPrimary: '#08080A',
      bgSecondary: '#0D0D0F',
      cardSurface: '#121417',
      purpleAccent: '#B6FF55',
      purpleGlow: '#9DFF3F',
      goldAccent: '#B6FF55',
      goldHover: '#9DFF3F',
      textPrimary: '#FFFFFF',
      textMuted: '#A1A1A1',
    },
  },
  {
    name: 'Obsidian & Electric Green',
    theme: {
      bgPrimary: '#060608',
      bgSecondary: '#0D0D0F',
      cardSurface: '#111315',
      purpleAccent: '#89F52E',
      purpleGlow: '#B6FF55',
      goldAccent: '#9DFF3F',
      goldHover: '#B6FF55',
      textPrimary: '#FFFFFF',
      textMuted: '#A1A1A1',
    },
  },
];

const COLOR_FIELDS: { key: keyof SiteSettings['theme']; label: string }[] = [
  { key: 'bgPrimary', label: 'Primary Background' },
  { key: 'bgSecondary', label: 'Secondary Background' },
  { key: 'cardSurface', label: 'Card Surface' },
  { key: 'purpleAccent', label: 'Primary Neon Green' },
  { key: 'purpleGlow', label: 'Bright Neon Highlight' },
  { key: 'goldAccent', label: 'Accent Neon Green' },
  { key: 'goldHover', label: 'Interactive Neon Hover' },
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
          <p className="text-sm text-[#A1A1A1]">
            Customize the Black + Neon Lime Green visual system, surface contrast, and interactive highlights.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_SETTINGS.theme)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-xl bg-[#0D0D0F] border border-[#9DFF3F]/25 text-[#A1A1A1] hover:text-white hover:border-[#B6FF55]/60 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Default
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-electric inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Theme'}
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/[0.18] rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-sm font-semibold text-white">Studio Presets</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setDraft(preset.theme)}
              className="p-3.5 rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 hover:border-[#B6FF55]/60 text-left space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                {[
                  preset.theme.bgPrimary,
                  preset.theme.cardSurface,
                  preset.theme.purpleAccent,
                  preset.theme.purpleGlow,
                ].map((swatch, i) => (
                  <span
                    key={i}
                    className="w-5 h-5 rounded-md border border-white/15"
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-white">{preset.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Color Pickers */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/[0.18] rounded-2xl p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLOR_FIELDS.map((field) => (
            <div
              key={field.key}
              className="p-4 rounded-xl bg-[#08080A] border border-[#9DFF3F]/[0.18] space-y-2"
            >
              <label className="block text-xs font-medium text-[#A1A1A1]">{field.label}</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={draft[field.key]}
                  onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value.toUpperCase() })}
                  className="w-10 h-10 rounded-lg bg-transparent border border-[#9DFF3F]/30 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  maxLength={7}
                  pattern="^#[0-9a-fA-F]{6}$"
                  value={draft[field.key]}
                  onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 text-xs font-mono-tabular rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/25 text-white focus:outline-none focus:border-[#B6FF55]"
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
