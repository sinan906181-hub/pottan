import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type NavLinkItem, type SiteSettings } from '../../types/portfolio';

export function NavigationPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { settings, saveSettings } = usePortfolio();
  const [draft, setDraft] = useState<SiteSettings['navigation']>(settings.navigation);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(settings.navigation);
  }, [settings.navigation]);

  const updateLink = (idx: number, patch: Partial<NavLinkItem>) => {
    setDraft((prev) => ({
      ...prev,
      links: prev.links.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const moveLink = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.links.length) return;
    const copy = [...draft.links];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setDraft({ ...draft, links: copy });
  };

  const addLink = () => {
    if (draft.links.length >= 8) return;
    setDraft({
      ...draft,
      links: [
        ...draft.links,
        {
          id: `custom-${Date.now().toString(36)}`,
          label: 'New Link',
          href: '#top',
          visible: true,
        },
      ],
    });
  };

  const removeLink = (idx: number) => {
    setDraft({
      ...draft,
      links: draft.links.filter((_, i) => i !== idx),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveSettings({ ...settings, navigation: draft });
      onNotify('Navigation configuration updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save navigation.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Navigation</h2>
          <p className="text-sm text-[#A1A1A1]">
            Manage header links, order, visibility, sticky positioning, and the navbar CTA button.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Navigation'}
        </button>
      </div>

      {/* Navbar Behavior & CTA */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Header Settings &amp; CTA</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">CTA Button Label</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.ctaLabel}
              value={draft.ctaLabel}
              onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">CTA Target Link</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.navHref}
              value={draft.ctaHref}
              onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18 text-xs font-medium text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.showCta}
              onChange={(e) => setDraft({ ...draft, showCta: e.target.checked })}
              className="w-4 h-4 accent-[#9DFF3F]"
            />
            Show CTA Button
          </label>
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18 text-xs font-medium text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.sticky}
              onChange={(e) => setDraft({ ...draft, sticky: e.target.checked })}
              className="w-4 h-4 accent-[#9DFF3F]"
            />
            Sticky Top Navbar
          </label>
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18 text-xs font-medium text-white cursor-pointer">
            <input
              type="checkbox"
              checked={draft.showFooterNav}
              onChange={(e) => setDraft({ ...draft, showFooterNav: e.target.checked })}
              className="w-4 h-4 accent-[#9DFF3F]"
            />
            Show Footer Links
          </label>
        </div>
      </div>

      {/* Menu Items */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Menu Links</h3>
            <p className="text-xs text-[#A1A1A1]">Up to 8 navigation items. Public menus never contain admin links.</p>
          </div>
          <button
            type="button"
            disabled={draft.links.length >= 8}
            onClick={addLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#9DFF3F]/12 text-white border border-[#9DFF3F]/30 hover:border-[#B6FF55]/60 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#B6FF55]" />
            Add Link
          </button>
        </div>

        <div className="space-y-3">
          {draft.links.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="p-4 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-4">
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.ctaLabel}
                  value={item.label}
                  onChange={(e) => updateLink(idx, { label: e.target.value })}
                  placeholder="Label"
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                />
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.navHref}
                  value={item.href}
                  onChange={(e) => updateLink(idx, { href: e.target.value })}
                  placeholder="#section or https://..."
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#A1A1A1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={(e) => updateLink(idx, { visible: e.target.checked })}
                    className="w-4 h-4 accent-[#9DFF3F]"
                  />
                  Visible
                </label>
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => moveLink(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move link up"
                  className="w-8 h-8 rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/18 text-[#A1A1A1] hover:text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveLink(idx, 1)}
                  disabled={idx === draft.links.length - 1}
                  aria-label="Move link down"
                  className="w-8 h-8 rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/18 text-[#A1A1A1] hover:text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeLink(idx)}
                  aria-label="Delete link"
                  className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
