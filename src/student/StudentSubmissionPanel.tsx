import { useMemo, useState } from 'react';
import type { SubmissionMutationInput, UserMutationResult } from '../controller/useAuthController';
import type { Account, StudentSubmission } from '../model/types';

interface StudentSubmissionPanelProps {
  currentUser: Account;
  accounts: Account[];
  submissions: StudentSubmission[];
  onAddSubmission: (input: SubmissionMutationInput, actor: string) => UserMutationResult;
  onUpdateSubmission: (
    submissionId: string,
    input: SubmissionMutationInput,
    actor: string,
  ) => UserMutationResult;
  onDeleteSubmission: (submissionId: string, actor: string) => UserMutationResult;
}

export default function StudentSubmissionPanel({
  currentUser,
  accounts,
  submissions,
  onAddSubmission,
  onUpdateSubmission,
  onDeleteSubmission,
}: StudentSubmissionPanelProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusSubmissionId, setFocusSubmissionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const mySubmissions = useMemo(
    () =>
      submissions.filter(
        (entry) =>
          entry.ownerEmail === currentUser.email ||
          (!entry.ownerEmail && entry.studentName === currentUser.name),
      ),
    [submissions, currentUser.email, currentUser.name],
  );

  const focusedSubmission = useMemo(
    () => mySubmissions.find((entry) => entry.id === focusSubmissionId) ?? null,
    [mySubmissions, focusSubmissionId],
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SubmissionMutationInput = {
      studentName: currentUser.name,
      studentEmail: currentUser.email,
      title,
      description,
    };
    const result = editingId
      ? onUpdateSubmission(editingId, payload, currentUser.name)
      : onAddSubmission(payload, currentUser.name);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setTitle('');
      setDescription('');
      setEditingId(null);
    }
  };

  const startEdit = (item: StudentSubmission) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
  };

  const reviewerPicture = (submission: StudentSubmission) => {
    const byEmail = submission.reviewedByEmail
      ? accounts.find((a) => a.email === submission.reviewedByEmail)
      : undefined;
    const byName = submission.reviewedBy
      ? accounts.find((a) => a.name === submission.reviewedBy)
      : undefined;
    return byEmail?.profilePicture ?? byName?.profilePicture ?? '';
  };

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <h2 className="sbrs-section-title">Student Submissions</h2>
        <p className="sbrs-section-desc">
          Submit your title and description. Guidance/Admin can approve or reject.
        </p>

        <form onSubmit={submit} className="mt-4 space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="sbrs-field" required />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="sbrs-textarea"
            rows={3}
            required
          />
          <div className="flex flex-wrap gap-2">
            <button className="sbrs-btn-primary" type="submit">
              {editingId ? 'Update submission' : 'Create submission'}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setDescription('');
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
        <h3 className="text-lg font-semibold tracking-tight text-red-950">My submission records</h3>
        <div className="sbrs-table-wrap mt-3">
          <table className="w-full min-w-[680px] text-left text-xs sm:min-w-[760px] sm:text-sm">
            <thead className="bg-gradient-to-b from-red-50 to-red-50/50 text-xs font-semibold uppercase tracking-wide text-red-800">
              <tr>
                <th className="px-2.5 py-2 sm:px-3">Title</th>
                <th className="px-2.5 py-2 sm:px-3">Student</th>
                <th className="px-2.5 py-2 sm:px-3">Description</th>
                <th className="px-2.5 py-2 sm:px-3">Status</th>
                <th className="px-2.5 py-2 sm:px-3">Reviewed By</th>
                <th className="px-2.5 py-2 sm:px-3">Comment</th>
                <th className="px-2.5 py-2 sm:px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mySubmissions.map((item) => (
                <tr key={item.id} className="border-t border-red-100/90 transition-colors hover:bg-red-50/40">
                  <td className="px-2.5 py-2 font-medium text-red-950 sm:px-3">{item.title}</td>
                  <td className="px-2.5 py-2 text-red-900/80 sm:px-3">{item.studentName}</td>
                  <td className="px-2.5 py-2 text-red-900/80 sm:px-3">{item.description}</td>
                  <td className="px-2.5 py-2 capitalize sm:px-3">{item.status}</td>
                  <td className="px-2.5 py-2 sm:px-3">{item.reviewedBy ?? '-'}</td>
                  <td className="px-2.5 py-2 text-red-900/80 sm:px-3">{item.reviewComment ?? '-'}</td>
                  <td className="px-2.5 py-2 sm:px-3">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setFocusSubmissionId(item.id)} className="sbrs-btn-ghost border-blue-200/80 bg-blue-50/80 text-blue-800 hover:bg-blue-100">
                        View details
                      </button>
                      <button type="button" onClick={() => startEdit(item)} className="sbrs-btn-ghost">
                        Edit
                      </button>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {focusedSubmission ? (
        <div className="sbrs-modal-shell">
          <section className="sbrs-modal-content max-w-2xl">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-tight text-red-950">Comment details</h3>
              <button type="button" onClick={() => setFocusSubmissionId(null)} className="sbrs-btn-ghost px-3 py-1.5">
                Close
              </button>
            </div>
            <p className="mt-2 text-sm text-red-900/80">Submission: {focusedSubmission.title}</p>
            <div className="mt-3 flex items-center gap-3">
              {reviewerPicture(focusedSubmission) ? <img src={reviewerPicture(focusedSubmission)} alt="reviewer" className="h-10 w-10 rounded-full border border-red-200 object-cover" /> : null}
              <div>
                <p className="text-sm font-semibold text-red-950">{focusedSubmission.reviewedBy ?? 'Not reviewed yet'}</p>
                <p className="text-xs text-red-700">Status: {focusedSubmission.status}</p>
              </div>
            </div>
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-900/90">{focusedSubmission.reviewComment ?? 'No comment yet.'}</p>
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
          </section>
        </div>
      ) : null}
    </div>
  );
}
