import { useState } from 'react';
import type { UserMutationResult } from '../controller/useAuthController';
import type { Account } from '../model/types';

interface StudentProfilePanelProps {
  currentUser: Account;
  onUpdateOwnProfile: (input: { name: string; profilePicture?: string }) => UserMutationResult;
  onChangeOwnPassword: (currentPassword: string, nextPassword: string) => UserMutationResult;
}

export default function StudentProfilePanel({
  currentUser,
  onUpdateOwnProfile,
  onChangeOwnPassword,
}: StudentProfilePanelProps) {
  const [name, setName] = useState(currentUser.name);
  const [profilePicture, setProfilePicture] = useState(currentUser.profilePicture ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const handleProfileSave = () => {
    const result = onUpdateOwnProfile({ name, profilePicture: profilePicture || undefined });
    setNotice({ ok: result.ok, text: result.message });
  };

  const handlePasswordChange = () => {
    const result = onChangeOwnPassword(currentPassword, newPassword);
    setNotice({ ok: result.ok, text: result.message });
    if (result.ok) {
      setCurrentPassword('');
      setNewPassword('');
    }
  };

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

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <h2 className="sbrs-section-title">Student Profile</h2>
        <p className="sbrs-section-desc">Registration details and personal profile settings.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-red-100/80 bg-gradient-to-br from-red-50 to-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Student ID</p>
            <p className="text-lg font-semibold text-red-950">{currentUser.studentCode ?? 'Auto-generated'}</p>
          </div>
          <div className="rounded-xl border border-red-100/80 bg-gradient-to-br from-red-50 to-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Registered at</p>
            <p className="text-sm font-semibold text-red-950">{currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleString() : 'N/A'}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} className="sbrs-field" placeholder="Full name" />
          <input value={currentUser.email} disabled className="sbrs-field" />
          <input type="file" accept="image/*" onChange={handleFileUpload} className="sbrs-field py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-red-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-red-800" />
          {profilePicture ? (
            <img src={profilePicture} alt="Profile preview" className="h-24 w-24 rounded-xl border border-red-200/90 object-cover shadow-sm" />
          ) : null}
          <button type="button" onClick={handleProfileSave} className="sbrs-btn-primary w-fit">
            Save profile
          </button>
        </div>
      </section>

      <section className="sbrs-card">
        <h3 className="text-lg font-semibold tracking-tight text-red-950">Change password</h3>
        <div className="mt-3 grid gap-3 md:max-w-md">
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="sbrs-field" placeholder="Current password" />
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="sbrs-field" placeholder="New password" />
          <button type="button" onClick={handlePasswordChange} className="sbrs-btn-secondary w-fit">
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
