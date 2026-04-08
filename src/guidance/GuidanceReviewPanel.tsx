import { useState } from 'react';
import type { ReviewMutationInput, UserMutationResult } from '../controller/useAuthController';
import type { Account, ReviewRecord, ReviewStatus } from '../model/types';

interface GuidanceReviewPanelProps {
  currentUser: Account;
  reviews: ReviewRecord[];
  onAddReview: (input: ReviewMutationInput, actor: string) => UserMutationResult;
  onUpdateReview: (
    reviewId: string,
    input: ReviewMutationInput,
    actor: string,
  ) => UserMutationResult;
  onCommentReview: (reviewId: string, note: string, actor: string) => UserMutationResult;
}

export default function GuidanceReviewPanel({
  currentUser,
  reviews,
  onAddReview,
  onUpdateReview,
  onCommentReview,
}: GuidanceReviewPanelProps) {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [notesByReview, setNotesByReview] = useState<Record<string, string>>({});

  const setResult = (result: { ok: boolean; message: string }) => {
    setFeedback({ ok: result.ok, text: result.message });
  };

  const noteFor = (id: string) => notesByReview[id] ?? '';

  const addQuickReview = () => {
    const result = onAddReview(
      {
        studentName: 'Student User',
        title: 'Guidance quick review',
        content: 'Guidance follow-up completed and documented.',
        submittedBy: currentUser.name,
        status: 'reviewed',
      },
      currentUser.name,
    );
    setResult(result);
  };

  const markResolved = (review: ReviewRecord) => {
    const result = onUpdateReview(
      review.id,
      {
        studentName: review.studentName,
        title: review.title,
        content: review.content,
        submittedBy: review.submittedBy,
        status: 'resolved' as ReviewStatus,
      },
      currentUser.name,
    );
    setResult(result);
  };

  const addNote = (review: ReviewRecord) => {
    const text = noteFor(review.id);
    const result = onCommentReview(review.id, text, currentUser.name);
    setResult(result);
    if (result.ok) setNotesByReview((prev) => ({ ...prev, [review.id]: '' }));
  };

  return (
    <section className="sbrs-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="sbrs-section-title">Guidance Review Desk</h2>
        <button type="button" onClick={addQuickReview} className="sbrs-btn-primary-sm">
          Add quick review
        </button>
      </div>
      {feedback ? (
        <p
          className={`mt-2 rounded-xl border px-4 py-3 text-sm ${feedback.ok ? 'border-emerald-200/90 bg-emerald-50/95 text-emerald-900' : 'border-red-200/90 bg-red-50/95 text-red-900'}`}
          role="status"
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="mt-4 space-y-3">
        {reviews.map((review) => (
          <article key={review.id} className="sbrs-card-nested p-3">
            <p className="font-semibold text-red-950">{review.title} · {review.studentName}</p>
            <p className="text-sm text-red-800">Status: {review.status}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => markResolved(review)} className="sbrs-btn-ghost">
                Mark resolved
              </button>
              <input
                value={noteFor(review.id)}
                onChange={(e) => setNotesByReview((prev) => ({ ...prev, [review.id]: e.target.value }))}
                placeholder="Add history note"
                className="sbrs-field min-h-0 min-w-[10rem] flex-1 py-2 text-xs sm:max-w-xs"
              />
              <button type="button" onClick={() => addNote(review)} className="sbrs-btn-ghost">
                Add note
              </button>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-red-700">
              {review.history.slice(0, 3).map((entry) => (
                <li key={entry.id}>{entry.action} · {entry.actor} · {entry.summary}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
