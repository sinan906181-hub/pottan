import React, { useCallback, useEffect, useState } from 'react';
import { Copy, RefreshCw, Save, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { FIELD_LIMITS, type SiteSettings, type UploadedMediaFile } from '../../types/portfolio';
import { MediaFrame } from '../MediaFrame';

type ImageSlotKey = keyof SiteSettings['images'];

const IMAGE_SLOTS: { key: ImageSlotKey; label: string; hint: string }[] = [
  { key: 'heroBackdropUrl', label: 'Hero Studio Backdrop', hint: 'Main background behind Home hero' },
  { key: 'skillsStudioUrl', label: 'Skills Studio Image', hint: 'Creative workstation image in Skills' },
  { key: 'servicesStudioUrl', label: 'Services Studio Image', hint: 'Agency environment visual in Services' },
  { key: 'contactStudioUrl', label: 'Contact Studio Backdrop', hint: 'Atmospheric background in Contact' },
  { key: 'ambientWavesUrl', label: 'Ambient Light Waves', hint: 'Subtle global light wave overlay' },
];

export function ImagesPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    profile,
    settings,
    saveProfile,
    saveSettings,
    uploadMediaFile,
    listUploadedFiles,
    deleteUploadedFile,
  } = usePortfolio();

  const [portraitUrl, setPortraitUrl] = useState(profile.portraitUrl);
  const [imagesDraft, setImagesDraft] = useState<SiteSettings['images']>(settings.images);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedMediaFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setPortraitUrl(profile.portraitUrl);
  }, [profile.portraitUrl]);

  useEffect(() => {
    setImagesDraft(settings.images);
  }, [settings.images]);

  const refreshFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const files = await listUploadedFiles();
      setUploadedFiles(files);
    } finally {
      setLoadingFiles(false);
    }
  }, [listUploadedFiles]);

  useEffect(() => {
    void refreshFiles();
  }, [refreshFiles]);

  const handleUploadForSlot = async (
    e: React.ChangeEvent<HTMLInputElement>,
    slot: 'portrait' | ImageSlotKey | 'library',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingSlot(slot);
    try {
      const result = await uploadMediaFile(file);
      if (slot === 'portrait') {
        if (result.mediaType !== 'image') {
          setError('Please upload an image file for the portrait.');
          return;
        }
        setPortraitUrl(result.url);
        onNotify('Portrait uploaded. Save Image Settings to publish.');
      } else if (slot !== 'library') {
        if (result.mediaType !== 'image') {
          setError('Please upload an image file for section visuals.');
          return;
        }
        setImagesDraft((prev) => ({ ...prev, [slot]: result.url }));
        onNotify('Section image uploaded. Save Image Settings to publish.');
      } else {
        onNotify('Media file uploaded to library.');
      }
      await refreshFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleDeleteUploaded = async (filename: string) => {
    try {
      await deleteUploadedFile(filename);
      setUploadedFiles((prev) => prev.filter((f) => f.filename !== filename));
      onNotify(`Removed ${filename} from server uploads.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onNotify(`Copied ${url}`);
    } catch {
      onNotify(url);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await Promise.all([
        saveProfile({ ...profile, portraitUrl }),
        saveSettings({ ...settings, images: imagesDraft }),
      ]);
      onNotify('All website images updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save images.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Images &amp; Media Library</h2>
          <p className="text-sm text-[#A1A1A1]">
            Upload, replace, and manage section visuals, Sahal&apos;s portrait, and server media assets.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || Boolean(uploadingSlot)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_24px_rgba(157,255,63,0.42)] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Image Settings'}
        </button>
      </div>

      {/* Sahal Portrait Slot */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Sahal Main Portrait</h3>
            <p className="text-xs text-[#A1A1A1]">Displayed in the Home hero stage and About profile card.</p>
          </div>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#9DFF3F]/12 text-white border border-[#9DFF3F]/30 hover:border-[#B6FF55]/60 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#B6FF55]" />
            {uploadingSlot === 'portrait' ? 'Uploading...' : 'Upload Portrait'}
            <input
              type="file"
              accept="image/*"
              disabled={Boolean(uploadingSlot)}
              onChange={(e) => handleUploadForSlot(e, 'portrait')}
              className="hidden"
            />
          </label>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="w-24 h-32 rounded-xl overflow-hidden border border-[#9DFF3F]/22 bg-[#08080A] shrink-0">
            <MediaFrame
              src={portraitUrl}
              alt="Sahal portrait"
              className="w-full h-full object-cover object-[50%_20%]"
            />
          </div>
          <input
            type="text"
            maxLength={FIELD_LIMITS.portraitUrl}
            value={portraitUrl}
            onChange={(e) => setPortraitUrl(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
          />
        </div>
      </div>

      {/* Section Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {IMAGE_SLOTS.map((slot) => (
          <div
            key={slot.key}
            className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-display text-base font-semibold text-white">{slot.label}</h4>
                <p className="text-xs text-[#A1A1A1]">{slot.hint}</p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#9DFF3F]/12 text-white border border-[#9DFF3F]/30 hover:border-[#B6FF55]/60 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5 text-[#B6FF55]" />
                {uploadingSlot === slot.key ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={Boolean(uploadingSlot)}
                  onChange={(e) => handleUploadForSlot(e, slot.key)}
                  className="hidden"
                />
              </label>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden border border-[#9DFF3F]/18 bg-[#08080A]">
              <MediaFrame
                src={imagesDraft[slot.key]}
                alt={slot.label}
                className="w-full h-full object-cover"
              />
            </div>
            <input
              type="text"
              maxLength={FIELD_LIMITS.mediaUrl}
              value={imagesDraft[slot.key]}
              onChange={(e) => setImagesDraft({ ...imagesDraft, [slot.key]: e.target.value })}
              placeholder="/uploads/... or https://..."
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#08080A] border border-[#9DFF3F]/20 text-white focus:outline-none focus:border-[#B6FF55]"
            />
          </div>
        ))}
      </div>

      {/* Uploaded Media Library */}
      <div className="bg-[#0D0D0F] border border-[#9DFF3F]/18 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Uploaded Media Library</h3>
            <p className="text-xs text-[#A1A1A1]">
              Files uploaded directly to your studio server. Copy any URL to assign it to sections or projects.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshFiles}
              disabled={loadingFiles}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#08080A] border border-[#9DFF3F]/20 text-[#A1A1A1] hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-[#9DFF3F] to-[#B6FF55] text-[#08080A] border border-[#B6FF55]/40 hover:shadow-[0_0_20px_rgba(157,255,63,0.38)] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploadingSlot === 'library' ? 'Uploading...' : 'Upload Media'}
              <input
                type="file"
                accept="image/*,video/mp4,video/webm,video/quicktime"
                disabled={Boolean(uploadingSlot)}
                onChange={(e) => handleUploadForSlot(e, 'library')}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {uploadedFiles.length === 0 ? (
          <div className="rounded-xl border border-[#9DFF3F]/15 bg-[#08080A] p-8 text-center text-xs text-[#A1A1A1]">
            No custom media files uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {uploadedFiles.map((file) => (
              <div
                key={file.filename}
                className="rounded-xl border border-[#9DFF3F]/18 bg-[#08080A] overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-video bg-[#08080A]">
                  <MediaFrame
                    src={file.url}
                    alt={file.filename}
                    mediaType={file.mediaType}
                    controls={file.mediaType === 'video'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-2">
                  <p className="text-xs font-mono-tabular text-white truncate">{file.filename}</p>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(file.url)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-[#9DFF3F]/12 text-[#A1A1A1] hover:text-white cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUploaded(file.filename)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </form>
  );
}
