import { useState } from 'react';
import type {
  ProfileUpdateInput,
  UserMutationResult,
} from '../controller/useAuthController';
import type { Account } from '../model/types';

interface AdminProfilesPanelProps {
  currentUser: Account;
  accounts: Account[];
  onUpdateOwnProfile: (input: ProfileUpdateInput) => UserMutationResult;
  onChangeOwnPassword: (currentPassword: string, nextPassword: string) => UserMutationResult;
}

export default function AdminProfilesPanel({
  currentUser,
  accounts,
  onUpdateOwnProfile,
  onChangeOwnPassword,
}: AdminProfilesPanelProps) {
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
    const result = onUpdateOwnProfile({
      name,
      profilePicture: profilePicture || undefined,
    });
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

  const withCodes = accounts.map((account, index) => ({
    ...account,
    studentCode:
      account.role === 'student'
        ? account.studentCode ?? `STU-${String(index + 1).padStart(4, '0')}`
        : '-',
  }));

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <h2 className="sbrs-section-title">Admin Profile</h2>
        <p className="sbrs-section-desc">Manage admin account details and profile picture attachment.</p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} className="sbrs-field" placeholder="Admin name" />
          <input value={currentUser.email} disabled className="sbrs-field" />
        </div>

        <div className="mt-3 grid gap-3 md:max-w-md">
          <input type="file" accept="image/*" onChange={handleFileUpload} className="sbrs-field py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-red-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-red-800" />
          {profilePicture ? (
            <img src={profilePicture} alt="Profile preview" className="h-28 w-28 rounded-xl border border-red-200/90 object-cover shadow-sm" />
          ) : null}
          <button type="button" onClick={saveProfile} className="sbrs-btn-primary w-fit">
            Save admin profile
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

      <section className="sbrs-card">
        <h3 className="text-lg font-semibold tracking-tight text-red-950">Profiles directory (all roles)</h3>
        <div className="sbrs-table-wrap mt-4">
          <table className="w-full min-w-[680px] text-left text-xs sm:min-w-[760px] sm:text-sm">
            <thead className="bg-gradient-to-b from-red-50 to-red-50/50 text-xs font-semibold uppercase tracking-wide text-red-800">
              <tr>
                <th className="px-2.5 py-2 sm:px-3">Name</th>
                <th className="px-2.5 py-2 sm:px-3">Email</th>
                <th className="px-2.5 py-2 sm:px-3">Role</th>
                <th className="px-2.5 py-2 sm:px-3">Student ID</th>
                <th className="px-2.5 py-2 sm:px-3">Registered At</th>
              </tr>
            </thead>
            <tbody>
              {withCodes.map((account) => (
                <tr key={account.email} className="border-t border-red-100/90 transition-colors hover:bg-red-50/40">
                  <td className="px-2.5 py-2 font-medium text-red-950 sm:px-3">{account.name}</td>
                  <td className="px-2.5 py-2 sm:px-3">{account.email}</td>
                  <td className="px-2.5 py-2 capitalize sm:px-3">{account.role}</td>
                  <td className="px-2.5 py-2 sm:px-3">{account.studentCode}</td>
                  <td className="px-2.5 py-2 sm:px-3">{account.createdAt ? new Date(account.createdAt).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
