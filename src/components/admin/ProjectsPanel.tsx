import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  FIELD_LIMITS,
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../../types/portfolio';
import { MediaFrame } from '../MediaFrame';

interface ProjectDraft {
  id?: string;
  title: string;
  category: ProjectCategory;
  description: string;
  client: string;
  year: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  projectUrl: string;
  featured: boolean;
  order: number;
}

const EMPTY_DRAFT: ProjectDraft = {
  title: '',
  category: 'Video',
  description: '',
  client: '',
  year: String(new Date().getFullYear()),
  mediaType: 'image',
  mediaUrl: '',
  thumbnailUrl: '',
  projectUrl: '',
  featured: false,
  order: 1,
};

export function ProjectsPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { projects, saveProject, deleteProject, uploadMediaFile } = usePortfolio();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<'All' | ProjectCategory>('All');
  const [editing, setEditing] = useState<ProjectDraft | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filtered = projects.filter((p) => {
    const matchesCat = filterCat === 'All' || p.category === filterCat;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.client.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'mediaUrl' | 'thumbnailUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setError('');
    setUploading(true);
    try {
      const result = await uploadMediaFile(file);
      if (target === 'mediaUrl') {
        setEditing({
          ...editing,
          mediaUrl: result.url,
          mediaType: result.mediaType,
          thumbnailUrl:
            result.mediaType === 'image' ? result.url : editing.thumbnailUrl,
        });
      } else {
        setEditing({ ...editing, thumbnailUrl: result.url });
      }
      onNotify('Media file uploaded.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    if (!editing.mediaUrl.trim()) {
      setError('Please upload an image/video or provide a valid media URL.');
      return;
    }
    setSaving(true);
    try {
      await saveProject(editing);
      setEditing(null);
      onNotify(editing.id ? 'Project updated on live site.' : 'New project published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: ProjectItem) => {
    await deleteProject(project.id);
    onNotify(`Deleted "${project.title}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Projects</h2>
          <p className="text-sm text-[#A1A1A1]">
            Add, edit, upload media, and organize projects shown in the public gallery.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            setEditing({ ...EMPTY_DRAFT, order: projects.length + 1 });
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#A1A1A1] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-[#0D0D0F] border border-[#9DFF3F]/20 text-white placeholder:text-[#A1A1A1]/60 focus:outline-none focus:border-[#B6FF55]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...PROJECT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                filterCat === cat
                  ? 'bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border-[#B6FF55]/50 font-semibold'
                  : 'bg-[#0D0D0F] text-[#A1A1A1] border-[#9DFF3F]/18 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Editor Modal / Panel */}
      {editing && (
        <div className="bg-[#0D0D0F] border border-[#9DFF3F]/22 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              {editing.id ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close project editor"
              className="w-9 h-9 rounded-lg text-[#A1A1A1] hover:text-white hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#A1A1A1]">Project Title</label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.projectTitle}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g. Horizon Brand Film"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#A1A1A1]">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as ProjectCategory })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#A1A1A1]">Media Type</label>
                  <select
                    value={editing.mediaType}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        mediaType: e.target.value === 'video' ? 'video' : 'image',
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#A1A1A1]">Client</label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.projectClient}
                  value={editing.client}
                  onChange={(e) => setEditing({ ...editing, client: e.target.value })}
                  placeholder="Client or brand name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#A1A1A1]">Year</label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.projectYear}
                    value={editing.year}
                    onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                    placeholder="2026"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#A1A1A1]">Sort Order</label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={editing.order}
                    onChange={(e) =>
                      setEditing({ ...editing, order: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white font-mono-tabular focus:outline-none focus:border-[#B6FF55]"
                  />
                </div>
              </div>
            </div>

            {/* Upload Image or Video + Preview */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start p-4 rounded-xl bg-[#08080A] border border-[#9DFF3F]/18">
              <div className="md:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#9DFF3F]/12 text-white border border-[#9DFF3F]/30 hover:border-[#B6FF55]/60 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-[#B6FF55]" />
                    {uploading ? 'Uploading...' : 'Upload Image / Video'}
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm,video/quicktime"
                      disabled={uploading}
                      onChange={(e) => handleFileUpload(e, 'mediaUrl')}
                      className="hidden"
                    />
                  </label>
                  {editing.mediaType === 'video' && (
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0D0D0F] text-[#A1A1A1] border border-[#9DFF3F]/20 hover:border-[#B6FF55]/50 hover:text-white cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Video Poster
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploading}
                        onChange={(e) => handleFileUpload(e, 'thumbnailUrl')}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#A1A1A1]">
                    Or paste Media URL (image/video)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.mediaUrl}
                    value={editing.mediaUrl}
                    onChange={(e) => setEditing({ ...editing, mediaUrl: e.target.value })}
                    placeholder="/uploads/... or https://..."
                    className="w-full px-3.5 py-2 text-xs rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#A1A1A1]">
                    External Project Link (optional)
                  </label>
                  <input
                    type="url"
                    maxLength={FIELD_LIMITS.projectUrl}
                    value={editing.projectUrl}
                    onChange={(e) => setEditing({ ...editing, projectUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 text-xs rounded-lg bg-[#0D0D0F] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
                  />
                </div>
              </div>

              <div className="md:col-span-5 aspect-video rounded-lg overflow-hidden border border-[#9DFF3F]/18 bg-[#0D0D0F]">
                <MediaFrame
                  src={editing.mediaUrl}
                  poster={editing.thumbnailUrl}
                  alt={editing.title || 'Project media preview'}
                  mediaType={editing.mediaType}
                  controls={editing.mediaType === 'video'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#A1A1A1]">Description</label>
              <textarea
                required
                rows={3}
                maxLength={FIELD_LIMITS.projectDescription}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Describe the creative direction, execution, and result..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-[#A1A1A1] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="w-4 h-4 accent-[#9DFF3F] rounded"
              />
              Feature as wide showcase tile when viewing All projects
            </label>

            {error && <p className="text-sm text-rose-400">{error}</p>}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium rounded-xl text-[#A1A1A1] hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects Table / Grid */}
      {filtered.length === 0 ? (
        <div className="border border-[#9DFF3F]/18 rounded-2xl p-10 text-center space-y-3 bg-[#0D0D0F]">
          <p className="font-display text-lg font-semibold text-white">No matching projects</p>
          <p className="text-sm text-[#A1A1A1]">
            Adjust your filter or add a new project to showcase your latest work.
          </p>
        </div>
      ) : (
        <div className="border border-[#9DFF3F]/18 rounded-2xl overflow-hidden bg-[#0D0D0F] divide-y divide-white/[0.08]">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-24 h-14 rounded-lg overflow-hidden border border-[#9DFF3F]/22 bg-[#08080A] shrink-0">
                  <MediaFrame
                    src={project.mediaUrl}
                    poster={project.thumbnailUrl}
                    alt={project.title}
                    mediaType={project.mediaType}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#A1A1A1]">
                    <span className="text-[#B6FF55] font-medium">{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">#{project.order}</span>
                    {project.year && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{project.year}</span>
                      </>
                    )}
                    {project.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9DFF3F]">Featured</span>
                      </>
                    )}
                  </div>
                  <h4 className="font-display text-base font-semibold text-white truncate">
                    {project.title}
                  </h4>
                  <p className="text-xs text-[#A1A1A1] truncate max-w-xl">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setEditing({ ...project });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#08080A] border border-[#9DFF3F]/20 text-white hover:border-[#B6FF55]/50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
