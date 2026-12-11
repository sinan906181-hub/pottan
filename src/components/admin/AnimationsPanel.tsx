import React, { useEffect, useState } from 'react';
import { Save, Sparkles } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { AnimationSpeed, SiteSettings } from '../../types/portfolio';

export function AnimationsPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { settings, saveSettings } = usePortfolio();
  const [draft, setDraft] = useState<SiteSettings['animations']>(settings.animations);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(settings.animations);
  }, [settings.animations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveSettings({ ...settings, animations: draft });
      onNotify('Animation settings updated on live site.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save animation settings.');
    } finally {
      setSaving(false);
    }
  };

  const toggles: {
    key: Exclude<keyof SiteSettings['animations'], 'speed'>;
    label: string;
    description: string;
  }[] = [
    {
      key: 'enablePageLoader',
      label: 'Cinematic Page Loader',
      description: 'Show the opening 0%–100% SAHAL studio reveal curtain on initial load.',
    },
    {
      key: 'enableCustomCursor',
      label: 'Custom Studio Cursor',
      description: 'Render the glowing neon-green dot & outer ring cursor on desktop devices.',
    },
    {
      key: 'enableScrollProgress',
      label: 'Top Scroll Progress Hairline',
      description: 'Display the neon-green scroll progress bar at the top edge.',
    },
    {
      key: 'enableParallax',
      label: 'Mouse & Scroll Parallax',
      description: 'Enable interactive mouse depth and scroll parallax on hero and featured media.',
    },
    {
      key: 'enableAmbientParticles',
      label: 'Ambient Studio Particles & Beams',
      description: 'Render floating ambient particles and slow neon-green studio light beams.',
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Animations &amp; Motion</h2>
          <p className="text-sm text-[#A1A1A1]">
            Configure opening curtain, custom cursor, parallax effects, ambient particles, and motion pacing.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Animations'}
        </button>
      </div>

      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-5">
        <div className="space-y-4">
          {toggles.map((item) => {
            const enabled = draft[item.key];
            return (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#08080A] border border-[#9DFF3F]/15 hover:border-[#B6FF55]/40 transition-colors cursor-pointer"
              >
                <div className="space-y-0.5">
                  <p className="font-display text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-xs text-[#A1A1A1]">{item.description}</p>
                </div>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
                  className="w-5 h-5 accent-[#9DFF3F] rounded shrink-0 cursor-pointer"
                />
              </label>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#9DFF3F]/15 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B6FF55]" />
            <span className="font-display text-sm font-semibold text-white">Motion Speed</span>
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {(['slow', 'normal', 'snappy'] as AnimationSpeed[]).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setDraft({ ...draft, speed })}
                className={`py-2.5 px-4 text-xs font-semibold rounded-xl border capitalize transition-all cursor-pointer ${
                  draft.speed === speed
                    ? 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border-[#B6FF55]/50'
                    : 'bg-[#08080A] text-[#A1A1A1] border-[#9DFF3F]/20 hover:text-white'
                }`}
              >
                {speed}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
