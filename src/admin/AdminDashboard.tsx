import type { Account } from '../model/types';

interface AdminDashboardProps {
  currentUser: Account;
  accounts: Account[];
}

const roleBadge: Record<Account['role'], string> = {
  admin: 'bg-red-700 text-white',
  guidance: 'bg-rose-500 text-white',
  student: 'bg-amber-500 text-amber-950',
};

function AdminDashboard({ currentUser, accounts }: AdminDashboardProps) {
  const stats = {
    total: accounts.length,
    admins: accounts.filter((a) => a.role === 'admin').length,
    guidance: accounts.filter((a) => a.role === 'guidance').length,
    students: accounts.filter((a) => a.role === 'student').length,
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-red-200/70 bg-gradient-to-br from-white via-red-50/30 to-rose-50/40 p-5 shadow-lg shadow-red-900/5 sm:rounded-3xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-red-600">Admin overview</p>
        <h2 className="mt-2 text-2xl font-bold text-red-950">Welcome back, {currentUser.name}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-red-900/75">
          You have full visibility into registered roles. Only administrators can be added
          through the public registration form; guidance and student accounts are seeded
          for this MVP demo.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total accounts', value: stats.total },
            { label: 'Admins', value: stats.admins },
            { label: 'Guidance', value: stats.guidance },
            { label: 'Students', value: stats.students },
          ].map((card) => (
            <div key={card.label} className="sbrs-stat-tile">
              <p className="text-xs font-medium uppercase tracking-wide text-red-700/70">{card.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-red-950">{card.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-red-200/70 bg-white/95 p-6 shadow-lg shadow-red-900/5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-red-950">Directory</h3>
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">Live in-session list</span>
        </div>
        <div className="sbrs-table-wrap mt-4">
          <table className="w-full min-w-[420px] text-left text-xs sm:min-w-[480px] sm:text-sm">
            <thead className="bg-gradient-to-b from-red-950/[0.07] to-red-950/[0.04] text-xs font-semibold uppercase tracking-wide text-red-800">
              <tr>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Name</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Email</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-100">
              {accounts.map((account) => (
                <tr key={account.email} className="hover:bg-red-50/40">
                  <td className="px-3 py-2.5 font-medium text-red-950 sm:px-4 sm:py-3">{account.name}</td>
                  <td className="px-3 py-2.5 text-red-800/80 sm:px-4 sm:py-3">{account.email}</td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${roleBadge[account.role]}`}>
                      {account.role}
                    </span>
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

export default AdminDashboard;
