import { useMemo } from 'react';
import type { Account, StudentSubmission } from '../model/types';

interface StudentDashboardProps {
  currentUser: Account;
  submissions: StudentSubmission[];
}

function StudentDashboard({ currentUser, submissions }: StudentDashboardProps) {
  const stats = useMemo(() => {
    const total = submissions.length;
    const pending = submissions.filter((entry) => entry.status === 'pending').length;
    const approved = submissions.filter((entry) => entry.status === 'approved').length;
    const rejected = submissions.filter((entry) => entry.status === 'rejected').length;
    const reviewed = approved + rejected;
    const completionRate = total > 0 ? Math.round((reviewed / total) * 100) : 0;
    const latestUpdated = submissions
      .map((entry) => entry.updatedAt)
      .filter(Boolean)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];
    return { total, pending, approved, rejected, reviewed, completionRate, latestUpdated };
  }, [submissions]);

  const latestFeedback = useMemo(() => {
    return [...submissions]
      .filter((entry) => entry.reviewComment || (entry.comments?.length ?? 0) > 0)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 3);
  }, [submissions]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50/90 via-white to-red-50/40 p-8 shadow-lg shadow-amber-900/10">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
          Student portal
        </p>
        <h2 className="mt-2 text-2xl font-bold text-red-950">Hi, {currentUser.name}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-red-900/75">
          Track your behavior goals, read feedback from guidance and admin, and see
          your improvement snapshot — designed to feel supportive, not punitive.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold uppercase text-emerald-800">Review completion</p>
            <p className="mt-1 text-3xl font-black text-emerald-900">{stats.completionRate}%</p>
            <p className="text-xs text-emerald-800/80">{stats.reviewed}/{stats.total} submissions reviewed</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold uppercase text-amber-800">Pending review</p>
            <p className="mt-1 text-3xl font-black text-amber-900">{stats.pending}</p>
            <p className="text-xs text-amber-800/80">Awaiting guidance/admin decision</p>
          </div>
          <div className="rounded-2xl border border-sky-200 bg-sky-50/80 px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold uppercase text-sky-800">Approved</p>
            <p className="mt-1 text-3xl font-black text-sky-900">{stats.approved}</p>
            <p className="text-xs text-sky-800/80">Positive outcomes recorded</p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold uppercase text-rose-800">Needs attention</p>
            <p className="mt-1 text-3xl font-black text-rose-900">{stats.rejected}</p>
            <p className="text-xs text-rose-800/80">Items requiring revision/follow-up</p>
          </div>
        </div>
      </section>

      <section className="sbrs-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold tracking-tight text-red-950">Latest feedback</h3>
          <p className="text-xs text-red-800/80">
            Last update: {stats.latestUpdated ? new Date(stats.latestUpdated).toLocaleString() : 'No submission updates yet'}
          </p>
        </div>
        {latestFeedback.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {latestFeedback.map((entry) => (
              <li key={entry.id} className="rounded-xl border border-red-100/90 bg-red-50/35 p-4">
                <p className="text-sm font-semibold text-red-950">{entry.title}</p>
                <p className="mt-1 text-xs capitalize text-red-800">Status: {entry.status}</p>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-red-900/80">
                  {entry.reviewComment ?? entry.comments?.[0]?.text ?? 'No reviewer comment yet.'}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-xl border border-red-100 bg-red-50/50 px-4 py-3 text-sm text-red-800/90">
            No feedback yet. Submit your first entry in the Submissions tab to start tracking real progress data.
          </p>
        )}
      </section>
    </div>
  );
}

export default StudentDashboard;
