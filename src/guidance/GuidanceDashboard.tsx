import type { Account } from '../model/types';

interface GuidanceDashboardProps {
  currentUser: Account;
}

function GuidanceDashboard({ currentUser }: GuidanceDashboardProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-rose-200/80 bg-gradient-to-br from-rose-50 via-white to-red-50/50 p-8 shadow-lg shadow-rose-900/10">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
          Guidance counselor
        </p>
        <h2 className="mt-2 text-2xl font-bold text-red-950">
          Hello, {currentUser.name}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-red-900/75">
          Review student behavior records, schedule interventions, and keep communication
          workflows in one focused workspace built for clarity under pressure.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'Case reviews',
            desc: 'Triage open incidents and attach intervention notes.',
            accent: 'from-rose-500 to-red-600',
          },
          {
            title: 'Follow-up',
            desc: 'Queue of callbacks and communication templates (MVP).',
            accent: 'from-red-500 to-rose-600',
          },
          {
            title: 'Session calendar',
            desc: 'Book 1:1s and small-group check-ins.',
            accent: 'from-amber-500 to-red-500',
          },
        ].map((card) => (
          <article
            key={card.title}
            className="group relative overflow-hidden rounded-2xl border border-red-200/70 bg-white p-6 shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-900/10"
          >
            <div
              className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${card.accent} opacity-20 blur-2xl transition group-hover:opacity-30`}
            />
            <h3 className="text-lg font-semibold text-red-950">{card.title}</h3>
            <p className="mt-2 text-sm text-red-900/70">{card.desc}</p>
            <button
              type="button"
              className="mt-4 text-sm font-semibold text-red-700 underline-offset-2 hover:underline"
            >
              Open module
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

export default GuidanceDashboard;
