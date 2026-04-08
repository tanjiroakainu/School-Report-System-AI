import { useState } from 'react';
import type { UserMutationResult } from '../controller/useAuthController';
import type { Account, StudentSubmission, SubmissionStatus } from '../model/types';

interface AdminSubmissionPanelProps {
  currentUser: Account;
  accounts: Account[];
  submissions: StudentSubmission[];
  onReviewSubmissionStatus: (
    submissionId: string,
    status: SubmissionStatus,
    actor: string,
    comment?: string,
    actorEmail?: string,
  ) => UserMutationResult;
  onDeleteSubmission: (submissionId: string, actor: string) => UserMutationResult;
}

export default function AdminSubmissionPanel({
  currentUser,
  accounts,
  submissions,
  onReviewSubmissionStatus,
  onDeleteSubmission,
}: AdminSubmissionPanelProps) {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [focusSubmissionId, setFocusSubmissionId] = useState<string | null>(null);

  const reviewerPicture = (submission: StudentSubmission) => {
    const email = submission.reviewedByEmail;
    const byEmail = email ? accounts.find((a) => a.email === email) : undefined;
    const byName = submission.reviewedBy ? accounts.find((a) => a.name === submission.reviewedBy) : undefined;
    return byEmail?.profilePicture ?? byName?.profilePicture ?? '';
  };

  const reviewWithStatus = (id: string, status: SubmissionStatus) => {
    const result = onReviewSubmissionStatus(id, status, currentUser.name, comments[id], currentUser.email);
    setFeedback({ ok: result.ok, text: result.message });
    setComments((prev) => ({ ...prev, [id]: '' }));
  };

  const submitComment = (id: string, status: SubmissionStatus) => {
    const text = comments[id]?.trim() ?? '';
    if (!text) {
      setFeedback({ ok: false, text: 'Please enter a comment first.' });
      return;
    }
    const result = onReviewSubmissionStatus(id, status, currentUser.name, text, currentUser.email);
    setFeedback({ ok: result.ok, text: result.message });
    setComments((prev) => ({ ...prev, [id]: '' }));
  };

  const focusedSubmission =
    submissions.find((submission) => submission.id === focusSubmissionId) ?? null;

  return (
    <section className="sbrs-card">
      <h2 className="sbrs-section-title">Submission monitoring (admin)</h2>
      {feedback ? (
        <p
          className={`mt-2 rounded-xl border px-4 py-3 text-sm ${feedback.ok ? 'border-emerald-200/90 bg-emerald-50/95 text-emerald-900' : 'border-red-200/90 bg-red-50/95 text-red-900'}`}
          role="status"
        >
          {feedback.text}
        </p>
      ) : null}
      <div className="mt-4 space-y-3">
        {submissions.map((item) => (
          <article key={item.id} className="sbrs-card-nested">
            <p className="font-semibold text-red-950">{item.title} · {item.studentName}</p>
            <p className="mt-1 text-sm text-red-900/80">{item.description}</p>
            <div className="mt-2 flex items-center gap-2 text-xs text-red-700">
              {reviewerPicture(item) ? <img src={reviewerPicture(item)} alt="reviewer" className="h-7 w-7 rounded-full border border-red-200 object-cover" /> : null}
              <span>Status: {item.status} · Reviewed by: {item.reviewedBy ?? '-'}</span>
            </div>
            <p className="mt-1 text-xs text-red-700">Comment: {item.reviewComment ?? '-'}</p>
            <textarea
              value={comments[item.id] ?? ''}
              onChange={(e) => setComments((prev) => ({ ...prev, [item.id]: e.target.value }))}
              placeholder="Add review comment/description for student..."
              className="mt-2 w-full rounded-lg border border-red-200 px-3 py-2 text-xs"
              rows={2}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => setFocusSubmissionId(item.id)} className="rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">View details</button>
              <button type="button" onClick={() => submitComment(item.id, item.status)} className="rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">Submit comment</button>
              <button type="button" onClick={() => reviewWithStatus(item.id, 'approved')} className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Approve</button>
              <button type="button" onClick={() => reviewWithStatus(item.id, 'rejected')} className="rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">Reject</button>
              <button type="button" onClick={() => reviewWithStatus(item.id, 'pending')} className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Mark pending</button>
              <button
                type="button"
                onClick={() => {
                  const r = onDeleteSubmission(item.id, currentUser.name);
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="rounded-lg border border-red-300/90 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 transition hover:bg-red-100"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
      {focusedSubmission ? (
        <div className="sbrs-modal-shell">
          <section className="sbrs-modal-content max-w-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold tracking-tight text-red-950">Submitted discussion details</h3>
              <button type="button" onClick={() => setFocusSubmissionId(null)} className="sbrs-btn-ghost px-3 py-1.5">
                Close
              </button>
            </div>
            <p className="mt-2 text-sm text-red-900"><span className="font-semibold">Title:</span> {focusedSubmission.title}</p>
            <p className="mt-1 text-sm text-red-900"><span className="font-semibold">Student:</span> {focusedSubmission.studentName}</p>
            <p className="mt-1 text-sm text-red-900"><span className="font-semibold">Status:</span> {focusedSubmission.status}</p>
            <div className="mt-2 flex items-center gap-2">
              {reviewerPicture(focusedSubmission) ? (
                <img src={reviewerPicture(focusedSubmission)} alt="reviewer" className="h-8 w-8 rounded-full border border-red-200 object-cover" />
              ) : null}
              <p className="text-sm text-red-900"><span className="font-semibold">Reviewer:</span> {focusedSubmission.reviewedBy ?? '-'}</p>
            </div>
            <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900">
              <span className="font-semibold">Comment:</span> {focusedSubmission.reviewComment ?? 'No comment yet.'}
            </p>
            <div className="mt-2 max-h-36 overflow-auto rounded-lg border border-red-100 bg-white p-2">
              {(focusedSubmission.comments ?? []).length ? (
                (focusedSubmission.comments ?? []).map((entry) => (
                  <p key={entry.id} className="mb-1 text-xs text-red-900">
                    <span className="font-semibold">{entry.actor}:</span> {entry.text}
                  </p>
                ))
              ) : (
                <p className="text-xs text-red-700">No discussion comments yet.</p>
              )}
            </div>
            <textarea
              value={comments[focusedSubmission.id] ?? ''}
              onChange={(e) => setComments((prev) => ({ ...prev, [focusedSubmission.id]: e.target.value }))}
              placeholder="Add comment in details panel..."
              className="mt-2 w-full rounded-lg border border-red-200 px-3 py-2 text-xs"
              rows={3}
            />
            <button
              type="button"
              onClick={() => submitComment(focusedSubmission.id, focusedSubmission.status)}
              className="mt-2 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
            >
              Submit comment
            </button>
          </section>
        </div>
      ) : null}
    </section>
  );
}
