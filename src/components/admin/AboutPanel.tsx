import React, { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SiteProfile, type SiteSettings } from '../../types/portfolio';

export function AboutPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { profile, settings, saveProfile, saveSettings } = usePortfolio();
  const [profileDraft, setProfileDraft] = useState<SiteProfile>(profile);
  const [aboutDraft, setAboutDraft] = useState<SiteSettings['about']>(settings.about);
  const [newSkillText, setNewSkillText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setProfileDraft(profile);
  }, [profile]);

  useEffect(() => {
    setAboutDraft(settings.about);
  }, [settings.about]);

  const addPersonalSkill = () => {
    const clean = newSkillText.trim().slice(0, FIELD_LIMITS.personalSkillItem);
    if (!clean) return;
    if (profileDraft.personalSkills.length >= FIELD_LIMITS.personalSkillsMaxCount) return;
    setProfileDraft({
      ...profileDraft,
      personalSkills: [...profileDraft.personalSkills, clean],
    });
    setNewSkillText('');
  };

  const removePersonalSkill = (index: number) => {
    setProfileDraft({
      ...profileDraft,
      personalSkills: profileDraft.personalSkills.filter((_, idx) => idx !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await Promise.all([
        saveProfile(profileDraft),
        saveSettings({ ...settings, about: aboutDraft }),
      ]);
      onNotify('About section updated on live site.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save About changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">About Section</h2>
          <p className="text-sm text-[#D4D4D8]/80">
            Edit Sahal&apos;s brand name, section heading, biography, experience, creative interests, goals, and strengths.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#F5B942] text-[#050505] hover:bg-[#EAB308] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save About'}
        </button>
      </div>

      <div className="bg-[#101014] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Section Header &amp; Brand</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">Brand Name</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.brandName}
              value={profileDraft.brandName}
              onChange={(e) => setProfileDraft({ ...profileDraft, brandName: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">Section Label</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.sectionLabel}
              value={aboutDraft.sectionLabel}
              onChange={(e) => setAboutDraft({ ...aboutDraft, sectionLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
          <div className="md:col-span-3 space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">Section Heading</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.sectionHeading}
              value={aboutDraft.sectionHeading}
              onChange={(e) => setAboutDraft({ ...aboutDraft, sectionHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#101014] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Biography &amp; Details</h3>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D4D4D8]">Professional Introduction</label>
          <textarea
            required
            rows={4}
            maxLength={FIELD_LIMITS.aboutIntro}
            value={profileDraft.aboutIntro}
            onChange={(e) => setProfileDraft({ ...profileDraft, aboutIntro: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">Experience</label>
            <textarea
              rows={3}
              maxLength={FIELD_LIMITS.aboutExperience}
              value={profileDraft.aboutExperience}
              onChange={(e) => setProfileDraft({ ...profileDraft, aboutExperience: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">Creative Interests</label>
            <textarea
              rows={3}
              maxLength={FIELD_LIMITS.aboutInterests}
              value={profileDraft.aboutInterests}
              onChange={(e) => setProfileDraft({ ...profileDraft, aboutInterests: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D4D4D8]">Goals &amp; Direction</label>
            <textarea
              rows={3}
              maxLength={FIELD_LIMITS.aboutGoals}
              value={profileDraft.aboutGoals}
              onChange={(e) => setProfileDraft({ ...profileDraft, aboutGoals: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
        </div>

        {/* Personal Strengths */}
        <div className="space-y-2 pt-2">
          <label className="block text-xs font-medium text-[#D4D4D8]">
            Personal Strengths (up to {FIELD_LIMITS.personalSkillsMaxCount})
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={FIELD_LIMITS.personalSkillItem}
              value={newSkillText}
              onChange={(e) => setNewSkillText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addPersonalSkill();
                }
              }}
              placeholder="Add personal strength..."
              className="flex-1 max-w-sm px-3.5 py-2 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
            <button
              type="button"
              onClick={addPersonalSkill}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#7C3AED]/20 text-white border border-[#8B5CF6]/35 hover:border-[#F5B942]/60 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-2">
            {profileDraft.personalSkills.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg bg-[#050505] border border-[#8B5CF6]/20 text-[#D4D4D8]"
              >
                <span className="truncate">{item}</span>
                <button
                  type="button"
                  onClick={() => removePersonalSkill(index)}
                  aria-label={`Remove ${item}`}
                  className="text-zinc-400 hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
