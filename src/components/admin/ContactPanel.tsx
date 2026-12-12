import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SiteContact } from '../../types/portfolio';

export function ContactPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { contact, saveContact } = usePortfolio();
  const [draft, setDraft] = useState<SiteContact>(contact);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(contact);
  }, [contact]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveContact(draft);
      onNotify('Contact details and social links updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save contact info.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Contact &amp; Socials</h2>
          <p className="text-sm text-[#A1A1A1]">
            Update public contact details, call-to-action copy, and social media URLs.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Contact Info'}
        </button>
      </div>

      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#A1A1A1]">CTA Heading</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.ctaHeading}
            value={draft.ctaHeading}
            onChange={(e) => setDraft({ ...draft, ctaHeading: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#A1A1A1]">CTA Subtext</label>
          <textarea
            rows={2}
            maxLength={FIELD_LIMITS.ctaSubtext}
            value={draft.ctaSubtext}
            onChange={(e) => setDraft({ ...draft, ctaSubtext: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">Public Email</label>
            <input
              type="email"
              required
              maxLength={FIELD_LIMITS.email}
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">Phone</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.phone}
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1A1]">Location</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.location}
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Social Media URLs</h3>
        <p className="text-xs text-[#A1A1A1]">
          Leave any field blank to hide that social button on the public site.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'youtube', label: 'YouTube' },
            { key: 'pinterest', label: 'Pinterest' },
            { key: 'instagram', label: 'Instagram' },
            { key: 'behance', label: 'Behance' },
            { key: 'linkedin', label: 'LinkedIn' },
            { key: 'xTwitter', label: 'X / Twitter' },
          ].map((item) => (
            <div key={item.key} className="space-y-1.5">
              <label className="block text-xs font-medium text-[#A1A1A1]">{item.label}</label>
              <input
                type="text"
                inputMode="url"
                maxLength={FIELD_LIMITS.socialUrl}
                value={draft[item.key as keyof SiteContact]}
                onChange={(e) =>
                  setDraft({ ...draft, [item.key]: e.target.value })
                }
                onBlur={(e) => {
                  const val = e.target.value.trim();
                  if (val && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val)) {
                    setDraft((prev) => ({ ...prev, [item.key]: `https://${val}` }));
                  }
                }}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
              />
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
