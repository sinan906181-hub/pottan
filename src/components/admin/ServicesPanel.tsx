import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type ServiceItem } from '../../types/portfolio';
import { ICON_OPTIONS, PortfolioIcon } from '../IconMap';

interface ServiceDraft {
  id?: string;
  title: string;
  description: string;
  deliverables: string;
  iconName: string;
  order: number;
}

export function ServicesPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { services, saveService, deleteService } = usePortfolio();
  const [editing, setEditing] = useState<ServiceDraft | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await saveService(editing);
      setEditing(null);
      onNotify(editing.id ? 'Service updated.' : 'Service added.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (service: ServiceItem) => {
    await deleteService(service.id);
    onNotify(`Deleted service "${service.title}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Services</h2>
          <p className="text-sm text-[#A1A1AA]">
            Manage the creative services and deliverables offered on your portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              description: '',
              deliverables: '',
              iconName: 'Monitor',
              order: services.length + 1,
            })
          }
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 hover:shadow-[0_0_24px_rgba(139,92,246,0.38)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#111116] border border-[#8B5CF6]/25 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h3 className="font-display text-lg font-semibold text-white">
              {editing.id ? 'Edit Service' : 'New Service'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="w-9 h-9 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-medium text-[#A1A1AA]">Service Title</label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.serviceTitle}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#A1A1AA]">Order</label>
              <input
                type="number"
                min={0}
                max={1000}
                value={editing.order}
                onChange={(e) =>
                  setEditing({ ...editing, order: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white font-mono-tabular focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">Description</label>
            <textarea
              required
              rows={3}
              maxLength={FIELD_LIMITS.serviceDescription}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">
              Deliverables Summary
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.serviceDeliverables}
              value={editing.deliverables}
              onChange={(e) => setEditing({ ...editing, deliverables: e.target.value })}
              placeholder="e.g. 4K Master Cut · Color Grade · Sound Mix"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#A1A1AA]">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setEditing({ ...editing, iconName: icon })}
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    editing.iconName === icon
                      ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border-[#D4AF37]/50'
                      : 'bg-[#050507] text-[#A1A1AA] border-[#8B5CF6]/20 hover:text-white'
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
              className="px-4 py-2 text-sm text-[#A1A1AA] hover:text-white rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white border border-[#D4AF37]/30 hover:shadow-[0_0_24px_rgba(139,92,246,0.38)] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-[#111116] border border-[#8B5CF6]/20 rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#D4AF37] flex items-center justify-center">
                    <PortfolioIcon name={service.iconName} className="w-4 h-4" />
                  </div>
                  <h4 className="font-display text-base font-semibold text-white">
                    {service.title}
                  </h4>
                </div>
                <span className="font-mono-tabular text-xs text-[#A1A1AA]">#{service.order}</span>
              </div>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">{service.description}</p>
              {service.deliverables && (
                <p className="text-xs text-[#C084FC]">{service.deliverables}</p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditing({ ...service })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#050507] border border-[#8B5CF6]/25 text-white hover:border-[#D4AF37]/50 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(service)}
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
