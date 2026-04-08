import { useState } from 'react';
import type {
  ProfileUpdateInput,
  UserMutationResult,
} from '../controller/useAuthController';
import type { Account } from '../model/types';

interface GuidanceProfilePanelProps {
  currentUser: Account;
  onUpdateOwnProfile: (input: ProfileUpdateInput) => UserMutationResult;
  onChangeOwnPassword: (currentPassword: string, nextPassword: string) => UserMutationResult;
}

export default function GuidanceProfilePanel({
  currentUser,
  onUpdateOwnProfile,
  onChangeOwnPassword,
}: GuidanceProfilePanelProps) {
  const [name, setName] = useState(currentUser.name);
  const [profilePicture, setProfilePicture] = useState(currentUser.profilePicture ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setProfilePicture(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    const result = onUpdateOwnProfile({ name, profilePicture: profilePicture || undefined });
    setNotice({ ok: result.ok, text: result.message });
  };

  const savePassword = () => {
    const result = onChangeOwnPassword(currentPassword, newPassword);
    setNotice({ ok: result.ok, text: result.message });
    if (result.ok) {
      setCurrentPassword('');
      setNewPassword('');
    }
  };

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <h2 className="sbrs-section-title">Guidance Profile</h2>
        <p className="sbrs-section-desc">Guidance account information and profile picture attachment.</p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} className="sbrs-field" placeholder="Guidance name" />
          <input value={currentUser.email} disabled className="sbrs-field" />
        </div>

        <div className="mt-3 grid gap-3 md:max-w-md">
          <input type="file" accept="image/*" onChange={handleFileUpload} className="sbrs-field py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-red-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-red-800" />
          {profilePicture ? (
            <img src={profilePicture} alt="Profile preview" className="h-24 w-24 rounded-xl border border-red-200/90 object-cover shadow-sm" />
          ) : null}
          <button type="button" onClick={saveProfile} className="sbrs-btn-primary w-fit">
            Save profile
          </button>
        </div>
      </section>

      <section className="sbrs-card">
        <h3 className="text-lg font-semibold tracking-tight text-red-950">Change password</h3>
        <div className="mt-3 grid gap-3 md:max-w-md">
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="sbrs-field" placeholder="Current password" />
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="sbrs-field" placeholder="New password" />
          <button type="button" onClick={savePassword} className="sbrs-btn-secondary w-fit">
            Update password
          </button>
        </div>
        {notice ? (
          <p
            className={`mt-3 rounded-xl border px-4 py-3 text-sm ${notice.ok ? 'border-emerald-200/90 bg-emerald-50/95 text-emerald-900' : 'border-red-200/90 bg-red-50/95 text-red-900'}`}
            role="status"
          >
            {notice.text}
          </p>
        ) : null}
      </section>
    </div>
  );
}
