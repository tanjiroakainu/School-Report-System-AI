import { useState } from 'react';
import type { ReviewMutationInput, UserMutationResult } from '../controller/useAuthController';
import type { Account, ReviewRecord, ReviewStatus } from '../model/types';

interface AdminReviewPanelProps {
  currentUser: Account;
  reviews: ReviewRecord[];
  onAddReview: (input: ReviewMutationInput, actor: string) => UserMutationResult;
  onUpdateReview: (
    reviewId: string,
    input: ReviewMutationInput,
    actor: string,
  ) => UserMutationResult;
  onDeleteReview: (reviewId: string, actor: string) => UserMutationResult;
}

const blankForm: ReviewMutationInput = {
  studentName: '',
  title: '',
  content: '',
  submittedBy: '',
  status: 'pending',
};

export default function AdminReviewPanel({
  currentUser,
  reviews,
  onAddReview,
  onUpdateReview,
  onDeleteReview,
}: AdminReviewPanelProps) {
  const [form, setForm] = useState<ReviewMutationInput>(blankForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = editingId
      ? onUpdateReview(editingId, form, currentUser.name)
      : onAddReview(form, currentUser.name);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setEditingId(null);
      setForm(blankForm);
    }
  };

  const loadEdit = (review: ReviewRecord) => {
    setEditingId(review.id);
    setForm({
      studentName: review.studentName,
      title: review.title,
      content: review.content,
      submittedBy: review.submittedBy,
      status: review.status,
    });
  };

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <h2 className="sbrs-section-title">Student Review Management</h2>
        <p className="sbrs-section-desc">
          Add, edit, delete review records and keep full history tracking.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            value={form.studentName}
            onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
            placeholder="Student name"
            className="sbrs-field"
            required
          />
          <input
            value={form.submittedBy}
            onChange={(e) => setForm((p) => ({ ...p, submittedBy: e.target.value }))}
            placeholder="Submitted by"
            className="sbrs-field"
            required
          />
          <input
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Review title"
            className="sbrs-field md:col-span-2"
            required
          />
          <textarea
            value={form.content}
            onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
            placeholder="Review details"
            className="sbrs-textarea md:col-span-2"
            rows={3}
            required
          />
          <select
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ReviewStatus }))}
            className="sbrs-field"
          >
            <option value="pending">pending</option>
            <option value="reviewed">reviewed</option>
            <option value="resolved">resolved</option>
          </select>

          <div className="flex flex-wrap gap-2">
            <button className="sbrs-btn-primary" type="submit">
              {editingId ? 'Save review' : 'Add review'}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(blankForm);
                }}
                className="sbrs-btn-secondary"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        {feedback ? (
          <p
            className={`mt-3 rounded-xl border px-4 py-3 text-sm ${feedback.ok ? 'border-emerald-200/90 bg-emerald-50/95 text-emerald-900' : 'border-red-200/90 bg-red-50/95 text-red-900'}`}
            role="status"
          >
            {feedback.text}
          </p>
        ) : null}
      </section>

      <section className="sbrs-card">
        <h3 className="text-lg font-semibold tracking-tight text-red-950">Submitted Reviews</h3>
        <div className="mt-4 space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="sbrs-card-nested">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-red-950">{review.title}</p>
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-red-800">{review.status}</span>
              </div>
              <p className="text-sm text-red-800">Student: {review.studentName} · Submitted by: {review.submittedBy}</p>
              <p className="mt-1 text-sm text-red-900/80">{review.content}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => loadEdit(review)} className="sbrs-btn-ghost">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const result = onDeleteReview(review.id, currentUser.name);
                    setFeedback({ ok: result.ok, text: result.message });
                  }}
                  className="rounded-lg border border-red-300/90 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 transition hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
              <div className="mt-3 rounded-xl border border-red-100/80 bg-red-50/60 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-800">History</p>
                <ul className="mt-1 space-y-1 text-xs text-red-700">
                  {review.history.map((h) => (
                    <li key={h.id}>{h.action} · {h.actor} · {h.summary}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
