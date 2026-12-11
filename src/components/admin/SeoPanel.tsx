import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SiteSettings } from '../../types/portfolio';
import { MediaFrame } from '../MediaFrame';

export function SeoPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { settings, saveSettings, uploadMediaFile } = usePortfolio();
  const [draft, setDraft] = useState<SiteSettings['seo']>(settings.seo);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(settings.seo);
  }, [settings.seo]);

  const handleOgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadMediaFile(file);
      if (res.mediaType !== 'image') {
        setError('Please upload an image for the OpenGraph share preview.');
        return;
      }
      setDraft((prev) => ({ ...prev, ogImage: res.url }));
      onNotify('OpenGraph preview image uploaded.');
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
      await saveSettings({ ...settings, seo: draft });
      onNotify('SEO and social metadata updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save SEO settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">SEO &amp; Metadata</h2>
          <p className="text-sm text-[#A1A1A1]">
            Configure browser title, search description, OpenGraph tags, social share image, and keywords.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save SEO'}
        </button>
      </div>

      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#A1A1A1]">Page Title (&lt;title&gt;)</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.metaTitle}
            value={draft.metaTitle}
            onChange={(e) => setDraft({ ...draft, metaTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#A1A1A1]">Meta Description</label>
          <textarea
            rows={3}
            maxLength={FIELD_LIMITS.metaDescription}
            value={draft.metaDescription}
            onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">OpenGraph Share Title</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.metaTitle}
              value={draft.ogTitle}
              onChange={(e) => setDraft({ ...draft, ogTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">Keywords (comma-separated)</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.keywords}
              value={draft.keywords}
              onChange={(e) => setDraft({ ...draft, keywords: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#A1A1A1]">OpenGraph Description</label>
          <textarea
            rows={2}
            maxLength={FIELD_LIMITS.metaDescription}
            value={draft.ogDescription}
            onChange={(e) => setDraft({ ...draft, ogDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2">
          <div className="md:col-span-4 aspect-video rounded-xl overflow-hidden border border-[#9DFF3F]/22 bg-[#08080A]">
            <MediaFrame src={draft.ogImage} alt="OpenGraph share card" className="w-full h-full object-cover" />
          </div>
          <div className="md:col-span-8 space-y-2.5">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#9DFF3F]/12 text-white border border-[#9DFF3F]/30 hover:border-[#B6FF55]/60 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#B6FF55]" />
              {uploading ? 'Uploading...' : 'Upload Share Card Image'}
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handleOgUpload}
                className="hidden"
              />
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.mediaUrl}
              value={draft.ogImage}
              onChange={(e) => setDraft({ ...draft, ogImage: e.target.value })}
              placeholder="/uploads/... or https://..."
              className="w-full px-3.5 py-2 text-xs rounded-lg bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
