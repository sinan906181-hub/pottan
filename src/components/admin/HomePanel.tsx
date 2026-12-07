import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SiteProfile, type SiteSettings } from '../../types/portfolio';
import { MediaFrame } from '../MediaFrame';

export function HomePanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { profile, settings, saveProfile, saveSettings, uploadMediaFile } = usePortfolio();
  const [profileDraft, setProfileDraft] = useState<SiteProfile>(profile);
  const [homeDraft, setHomeDraft] = useState<SiteSettings['home']>(settings.home);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setProfileDraft(profile);
  }, [profile]);

  useEffect(() => {
    setHomeDraft(settings.home);
  }, [settings.home]);

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadMediaFile(file);
      if (res.mediaType !== 'image') {
        setError('Please upload an image file for the portrait.');
        return;
      }
      setProfileDraft((prev) => ({ ...prev, portraitUrl: res.url }));
      onNotify('Hero portrait image uploaded. Save changes to publish.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await Promise.all([
        saveProfile(profileDraft),
        saveSettings({ ...settings, home: homeDraft }),
      ]);
      onNotify('Home hero section updated on live site.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save Home changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Home &amp; Hero</h2>
          <p className="text-sm text-[#A1A1AA]">
            Control hero headline, tagline, bio, CTA buttons, availability, key metrics, and Sahal&apos;s hero portrait.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 hover:shadow-[0_0_24px_rgba(139,92,246,0.38)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Home'}
        </button>
      </div>

      {/* Hero Copy */}
      <div className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Hero Typography</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Hero Title</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.heroTitle}
              value={profileDraft.heroTitle}
              onChange={(e) => setProfileDraft({ ...profileDraft, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Gold Subtitle / Role Label</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.heroSubtitle}
              value={profileDraft.heroSubtitle}
              onChange={(e) => setProfileDraft({ ...profileDraft, heroSubtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Hero Tagline</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.tagline}
              value={profileDraft.tagline}
              onChange={(e) => setProfileDraft({ ...profileDraft, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Hero Description</label>
            <textarea
              required
              rows={3}
              maxLength={FIELD_LIMITS.heroIntro}
              value={profileDraft.heroIntro}
              onChange={(e) => setProfileDraft({ ...profileDraft, heroIntro: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      </div>

      {/* Hero CTA Buttons */}
      <div className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Action Buttons</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Primary Button Text</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.ctaLabel}
              value={homeDraft.primaryCtaLabel}
              onChange={(e) => setHomeDraft({ ...homeDraft, primaryCtaLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Primary Button Link</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.navHref}
              value={homeDraft.primaryCtaHref}
              onChange={(e) => setHomeDraft({ ...homeDraft, primaryCtaHref: e.target.value })}
              placeholder="#portfolio"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Secondary Button Text</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.ctaLabel}
              value={homeDraft.secondaryCtaLabel}
              onChange={(e) => setHomeDraft({ ...homeDraft, secondaryCtaLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Secondary Button Link</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.navHref}
              value={homeDraft.secondaryCtaHref}
              onChange={(e) => setHomeDraft({ ...homeDraft, secondaryCtaHref: e.target.value })}
              placeholder="#contact"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      </div>

      {/* Hero Portrait + Stats */}
      <div className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-5">
        <h3 className="font-display text-lg font-semibold text-white">Hero Portrait &amp; Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-3 w-28 h-36 rounded-xl overflow-hidden border border-[#8B5CF6]/30 bg-[#050507]">
            <MediaFrame
              src={profileDraft.portraitUrl}
              alt="Sahal portrait preview"
              className="w-full h-full object-cover object-[50%_20%]"
            />
          </div>
          <div className="md:col-span-9 space-y-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#8B5CF6]/15 text-white border border-[#8B5CF6]/35 hover:border-[#D4AF37]/60 cursor-pointer">
              <Upload className="w-4 h-4 text-[#D4AF37]" />
              {uploading ? 'Uploading Portrait...' : 'Upload New Hero Portrait'}
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handlePortraitUpload}
                className="hidden"
              />
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.portraitUrl}
              value={profileDraft.portraitUrl}
              onChange={(e) => setProfileDraft({ ...profileDraft, portraitUrl: e.target.value })}
              placeholder="/uploads/... or https://..."
              className="w-full px-3.5 py-2 text-xs rounded-lg bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2 border-t border-[#8B5CF6]/15">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Experience Stat</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.statsValue}
              value={profileDraft.statsYears}
              onChange={(e) => setProfileDraft({ ...profileDraft, statsYears: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Projects Stat</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.statsValue}
              value={profileDraft.statsProjects}
              onChange={(e) => setProfileDraft({ ...profileDraft, statsProjects: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Clients Stat</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.statsValue}
              value={profileDraft.statsClients}
              onChange={(e) => setProfileDraft({ ...profileDraft, statsClients: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Location</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.location}
              value={profileDraft.location}
              onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Availability</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.availability}
              value={profileDraft.availability}
              onChange={(e) => setProfileDraft({ ...profileDraft, availability: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
