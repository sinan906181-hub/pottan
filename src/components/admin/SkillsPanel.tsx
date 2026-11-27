import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SkillItem } from '../../types/portfolio';
import { ICON_OPTIONS, PortfolioIcon } from '../IconMap';

interface SkillDraft {
  id?: string;
  title: string;
  description: string;
  iconName: string;
  order: number;
}

export function SkillsPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { skills, saveSkill, deleteSkill } = usePortfolio();
  const [editing, setEditing] = useState<SkillDraft | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await saveSkill(editing);
      setEditing(null);
      onNotify(editing.id ? 'Skill updated.' : 'Skill added.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill: SkillItem) => {
    await deleteSkill(skill.id);
    onNotify(`Deleted skill "${skill.title}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Skills</h2>
          <p className="text-sm text-zinc-400">
            Update, add, or reorder skill cards displayed on the portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              description: '',
              iconName: 'Layers',
              order: skills.length + 1,
            })
          }
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#E5A93C] text-[#08080A] hover:bg-[#EEB854] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Skill
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#111115] border border-white/15 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h3 className="font-display text-lg font-semibold text-white">
              {editing.id ? 'Edit Skill' : 'New Skill'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="w-9 h-9 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">Skill Title</label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.skillTitle}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-white/10 text-white focus:outline-none focus:border-[#E5A93C]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">Order</label>
              <input
                type="number"
                min={0}
                max={1000}
                value={editing.order}
                onChange={(e) =>
                  setEditing({ ...editing, order: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-white/10 text-white font-mono-tabular focus:outline-none focus:border-[#E5A93C]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">Description</label>
            <textarea
              required
              rows={3}
              maxLength={FIELD_LIMITS.skillDescription}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-white/10 text-white focus:outline-none focus:border-[#E5A93C]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setEditing({ ...editing, iconName: icon })}
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    editing.iconName === icon
                      ? 'bg-[#E5A93C] text-[#08080A] border-[#E5A93C]'
                      : 'bg-[#08080A] text-zinc-400 border-white/10 hover:text-white'
                  }`}
                  title={icon}
                >
                  <PortfolioIcon name={icon} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-sm text-zinc-300 hover:text-white rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#E5A93C] text-[#08080A] hover:bg-[#EEB854] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="bg-[#111115] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 text-[#E5A93C] flex items-center justify-center">
                    <PortfolioIcon name={skill.iconName} className="w-4 h-4" />
                  </div>
                  <h4 className="font-display text-base font-semibold text-white">
                    {skill.title}
                  </h4>
                </div>
                <span className="font-mono-tabular text-xs text-zinc-500">#{skill.order}</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">{skill.description}</p>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditing({ ...skill })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/[0.06] text-zinc-200 hover:text-white cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(skill)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
