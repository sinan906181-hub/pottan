import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Keyboard, KeyRound, RotateCcw, Save } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { DEFAULT_SETTINGS } from '../../data/defaultContent';
import type { AdminShortcutConfig } from '../../types/portfolio';

function formatShortcut(shortcut: AdminShortcutConfig): string {
  const parts: string[] = [];
  if (shortcut.ctrl) parts.push('Ctrl');
  if (shortcut.shift) parts.push('Shift');
  if (shortcut.alt) parts.push('Alt');
  parts.push((shortcut.key || 'E').toUpperCase());
  return parts.join(' + ');
}

export function SecurityPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const { settings, saveSettings, changeAdminPassword } = usePortfolio();

  // Shortcut state
  const [shortcutDraft, setShortcutDraft] = useState<AdminShortcutConfig>(
    settings.website.adminShortcut,
  );
  const [recording, setRecording] = useState(false);
  const [savingShortcut, setSavingShortcut] = useState(false);
  const [shortcutError, setShortcutError] = useState('');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    setShortcutDraft(settings.website.adminShortcut);
  }, [settings.website.adminShortcut]);

  // Interactive key-combo capture while recorder is active
  useEffect(() => {
    if (!recording) return;

    const handleCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setRecording(false);
        return;
      }

      if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
        return;
      }

      let capturedKey = '';
      if (/^[a-zA-Z0-9]$/.test(e.key)) {
        capturedKey = e.key.toUpperCase();
      } else if (/^Key([A-Z])$/.test(e.code)) {
        capturedKey = e.code.slice(3);
      } else if (/^Digit([0-9])$/.test(e.code)) {
        capturedKey = e.code.slice(5);
      }

      if (!capturedKey) {
        setShortcutError('Please press a letter (A-Z) or number (0-9) key.');
        return;
      }

      if (!e.ctrlKey && !e.altKey) {
        setShortcutError('Include Ctrl or Alt with your key so normal typing is not interrupted.');
        return;
      }

      setShortcutError('');
      setShortcutDraft({
        ctrl: e.ctrlKey,
        shift: e.shiftKey,
        alt: e.altKey,
        key: capturedKey,
      });
      setRecording(false);
    };

    window.addEventListener('keydown', handleCapture, { capture: true });
    return () => window.removeEventListener('keydown', handleCapture, { capture: true });
  }, [recording]);

  const handleSaveShortcut = async (e: React.FormEvent) => {
    e.preventDefault();
    setShortcutError('');

    const normalizedKey = shortcutDraft.key.trim().toUpperCase();
    if ((!shortcutDraft.ctrl && !shortcutDraft.alt) || !/^[A-Z0-9]$/.test(normalizedKey)) {
      setShortcutError(
        'Shortcut must include Ctrl or Alt along with a single letter or number (A-Z, 0-9).',
      );
      return;
    }

    setSavingShortcut(true);
    try {
      const nextShortcut: AdminShortcutConfig = {
        ctrl: shortcutDraft.ctrl,
        shift: shortcutDraft.shift,
        alt: shortcutDraft.alt,
        key: normalizedKey,
      };
      await saveSettings({
        ...settings,
        website: {
          ...settings.website,
          adminShortcut: nextShortcut,
        },
      });
      onNotify(`Admin shortcut updated to ${formatShortcut(nextShortcut)}.`);
    } catch (err) {
      setShortcutError(err instanceof Error ? err.message : 'Unable to save keyboard shortcut.');
    } finally {
      setSavingShortcut(false);
    }
  };

  const handleResetShortcut = async () => {
    setShortcutError('');
    setRecording(false);
    const defaultShortcut = DEFAULT_SETTINGS.website.adminShortcut;
    setShortcutDraft(defaultShortcut);
    setSavingShortcut(true);
    try {
      await saveSettings({
        ...settings,
        website: {
          ...settings.website,
          adminShortcut: defaultShortcut,
        },
      });
      onNotify(`Admin shortcut reset to ${formatShortcut(defaultShortcut)}.`);
    } catch (err) {
      setShortcutError(err instanceof Error ? err.message : 'Unable to reset shortcut.');
    } finally {
      setSavingShortcut(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Please enter your current admin password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New admin password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      onNotify('Admin password updated successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update admin password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Security &amp; Access</h2>
        <p className="text-sm text-[#D4D4D8]/80">
          Update the administrator login password and customize the hidden keyboard shortcut for opening this portal.
        </p>
      </div>

      {/* Hidden Admin Portal Keyboard Shortcut */}
      <form
        onSubmit={handleSaveShortcut}
        className="bg-[#101014] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 border border-[#8B5CF6]/30 text-[#F5B942] flex items-center justify-center shrink-0">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Admin Portal Keyboard Shortcut
              </h3>
              <p className="text-xs text-[#D4D4D8]/75">
                Press this hidden key combination anywhere on the public website to open the Admin Login screen.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#050505] border border-[#8B5CF6]/30 text-xs font-mono-tabular text-[#F5B942] shrink-0">
            <span>Active:</span>
            <span className="font-semibold text-white">{formatShortcut(shortcutDraft)}</span>
          </div>
        </div>

        {/* Interactive Recorder + Manual Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5 space-y-2">
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Quick Key Capture
            </label>
            <button
              type="button"
              data-shortcut-recorder="true"
              onClick={() => {
                setShortcutError('');
                setRecording((prev) => !prev);
              }}
              className={`w-full px-4 py-3 text-sm font-medium rounded-xl border transition-all text-left cursor-pointer ${
                recording
                  ? 'bg-[#7C3AED]/20 border-[#F5B942] text-[#F5B942] shadow-[0_0_20px_rgba(245,185,66,0.2)]'
                  : 'bg-[#050505] border-[#8B5CF6]/25 text-white hover:border-[#8B5CF6]/60'
              }`}
            >
              {recording
                ? 'Press new shortcut keys now (Esc to cancel)...'
                : `Click & press new shortcut (${formatShortcut(shortcutDraft)})`}
            </button>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Modifiers (Ctrl or Alt required)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'ctrl', label: 'Ctrl' },
                  { key: 'shift', label: 'Shift' },
                  { key: 'alt', label: 'Alt' },
                ] as const
              ).map((mod) => (
                <label
                  key={mod.key}
                  className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                    shortcutDraft[mod.key]
                      ? 'bg-[#7C3AED]/20 border-[#8B5CF6]/60 text-white'
                      : 'bg-[#050505] border-[#8B5CF6]/20 text-[#D4D4D8]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={shortcutDraft[mod.key]}
                    onChange={(e) =>
                      setShortcutDraft((prev) => ({ ...prev, [mod.key]: e.target.checked }))
                    }
                    className="w-3.5 h-3.5 accent-[#F5B942]"
                  />
                  <span>{mod.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2">
            <label
              htmlFor="admin-shortcut-key"
              className="block text-xs font-medium text-[#D4D4D8]"
            >
              Key (A-Z, 0-9)
            </label>
            <input
              id="admin-shortcut-key"
              type="text"
              maxLength={1}
              value={shortcutDraft.key}
              onChange={(e) => {
                const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                setShortcutDraft((prev) => ({ ...prev, key: val }));
              }}
              placeholder="E"
              className="w-full px-3.5 py-3 text-sm font-mono-tabular font-semibold text-center uppercase rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white focus:outline-none focus:border-[#F5B942]"
            />
          </div>
        </div>

        {shortcutError && (
          <p role="alert" className="text-sm text-rose-400">
            {shortcutError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            disabled={savingShortcut}
            onClick={handleResetShortcut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-[#D4D4D8] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Ctrl + Shift + E
          </button>
          <button
            type="submit"
            disabled={savingShortcut}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#F5B942] text-[#050505] hover:bg-[#EAB308] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {savingShortcut ? 'Saving...' : 'Save Shortcut'}
          </button>
        </div>
      </form>

      {/* Change Admin Password */}
      <form
        onSubmit={handlePasswordChange}
        className="bg-[#101014] border border-[#8B5CF6]/20 rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 border border-[#8B5CF6]/30 text-[#F5B942] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Change Admin Password</h3>
            <p className="text-xs text-[#D4D4D8]/75">
              Update the single administrator password. Changing your password immediately signs out older sessions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="current-admin-password"
              className="block text-xs font-medium text-[#D4D4D8]"
            >
              Current Password
            </label>
            <div className="relative">
              <input
                id="current-admin-password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white placeholder:text-[#D4D4D8]/40 focus:outline-none focus:border-[#F5B942]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-[#D4D4D8]/70 hover:text-white cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-admin-password"
              className="block text-xs font-medium text-[#D4D4D8]"
            >
              New Password (min 8 chars)
            </label>
            <div className="relative">
              <input
                id="new-admin-password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white placeholder:text-[#D4D4D8]/40 focus:outline-none focus:border-[#F5B942]"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-[#D4D4D8]/70 hover:text-white cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirm-new-admin-password"
              className="block text-xs font-medium text-[#D4D4D8]"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirm-new-admin-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl bg-[#050505] border border-[#8B5CF6]/25 text-white placeholder:text-[#D4D4D8]/40 focus:outline-none focus:border-[#F5B942]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-[#D4D4D8]/70 hover:text-white cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {passwordError && (
          <p role="alert" className="text-sm text-rose-400">
            {passwordError}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#F5B942] text-[#050505] hover:bg-[#EAB308] disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            {savingPassword ? 'Updating...' : 'Update Admin Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
