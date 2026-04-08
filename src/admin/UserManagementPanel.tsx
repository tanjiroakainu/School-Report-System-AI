import { useMemo, useState } from 'react';
import type { Account, Role } from '../model/types';
import type { UserMutationInput, UserMutationResult } from '../controller/useAuthController';

interface UserManagementPanelProps {
  accounts: Account[];
  currentUser: Account;
  onAddUser: (input: UserMutationInput) => UserMutationResult;
  onUpdateUser: (originalEmail: string, input: UserMutationInput) => UserMutationResult;
  onDeleteUser: (email: string) => UserMutationResult;
}

const emptyForm: UserMutationInput = {
  name: '',
  email: '',
  password: '',
  role: 'student',
};

export default function UserManagementPanel({
  accounts,
  currentUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
}: UserManagementPanelProps) {
  const [form, setForm] = useState<UserMutationInput>(emptyForm);
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok?: boolean; text: string } | null>(null);

  const sortedAccounts = useMemo(
    () => [...accounts].sort((a, b) => a.name.localeCompare(b.name)),
    [accounts],
  );
  const [search, setSearch] = useState('');

  const submitLabel = editingEmail ? 'Save changes' : 'Add user';
  const filteredAccounts = sortedAccounts.filter((a) =>
    `${a.name} ${a.email} ${a.role}`.toLowerCase().includes(search.toLowerCase().trim()),
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = editingEmail
      ? onUpdateUser(editingEmail, form)
      : onAddUser(form);
    setNotice({ ok: result.ok, text: result.message });
    if (result.ok) {
      setForm(emptyForm);
      setEditingEmail(null);
    }
  };

  const startEdit = (account: Account) => {
    setEditingEmail(account.email);
    setForm({
      name: account.name,
      email: account.email,
      password: account.password,
      role: account.role,
    });
    setNotice({ text: `Editing ${account.name}` });
  };

  const cancelEdit = () => {
    setEditingEmail(null);
    setForm(emptyForm);
    setNotice(null);
  };

  const handleDelete = (email: string) => {
    const result = onDeleteUser(email);
    setNotice({ ok: result.ok, text: result.message });
    if (editingEmail === email && result.ok) {
      cancelEdit();
    }
  };

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <h2 className="sbrs-section-title">User Management</h2>
        <p className="sbrs-section-desc">
          Admin can add, edit, and delete accounts for all roles.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-3 md:grid-cols-2">
          <input
            type="text"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className="sbrs-field"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            className="sbrs-field"
            required
          />
          <input
            type="text"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            className="sbrs-field"
            required
          />
          <select
            value={form.role}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, role: e.target.value as Role }))
            }
            className="sbrs-field"
          >
            <option value="admin">admin</option>
            <option value="guidance">guidance</option>
            <option value="student">student</option>
          </select>

          <div className="flex flex-wrap gap-2 md:col-span-2">
            <button type="submit" className="sbrs-btn-primary">
              {submitLabel}
            </button>
            {editingEmail ? (
              <button type="button" onClick={cancelEdit} className="sbrs-btn-secondary">
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>

        {notice ? (
          <p
            className={`mt-3 rounded-xl border px-4 py-3 text-sm ${
              notice.ok === true
                ? 'border-emerald-200/90 bg-emerald-50/95 text-emerald-900'
                : notice.ok === false
                  ? 'border-red-200/90 bg-red-50/95 text-red-900'
                  : 'border-red-100/90 bg-red-50/60 text-red-800'
            }`}
            role="status"
          >
            {notice.text}
          </p>
        ) : null}
      </section>

      <section className="sbrs-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold tracking-tight text-red-950">All users</h3>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users…"
            className="sbrs-field w-full py-2 text-xs sm:max-w-xs"
          />
        </div>
        <div className="sbrs-table-wrap mt-4">
          <table className="w-full min-w-[560px] text-left text-xs sm:min-w-[620px] sm:text-sm">
            <thead className="bg-gradient-to-b from-red-50 to-red-50/50 text-xs font-semibold uppercase tracking-wide text-red-800">
              <tr>
                <th className="px-2.5 py-2 sm:px-3">Name</th>
                <th className="px-2.5 py-2 sm:px-3">Email</th>
                <th className="px-2.5 py-2 sm:px-3">Role</th>
                <th className="px-2.5 py-2 sm:px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((account) => (
                <tr key={account.email} className="border-t border-red-100/90 transition-colors hover:bg-red-50/50">
                  <td className="px-2.5 py-2.5 font-medium text-red-950 sm:px-3">{account.name}</td>
                  <td className="px-2.5 py-2.5 text-red-800/85 sm:px-3">{account.email}</td>
                  <td className="px-2.5 py-2.5 capitalize text-red-800 sm:px-3">{account.role}</td>
                  <td className="px-2.5 py-2.5 sm:px-3">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => startEdit(account)} className="sbrs-btn-ghost">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(account.email)}
                        className="rounded-lg border border-red-300/90 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-50"
                        disabled={account.email === currentUser.email}
                        title={account.email === currentUser.email ? 'Cannot delete active account' : 'Delete user'}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
