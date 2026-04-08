import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  Account,
  BehaviorRecord,
  BehaviorType,
  ReviewRecord,
  ReviewStatus,
  Role,
  StudentSubmission,
  SubmissionStatus,
} from '../model/types';
import { SEED_ACCOUNTS } from '../model/seedAccounts';

export interface LoginInput { email: string; password: string }
export interface RegisterStudentInput { name: string; email: string; password: string }
export interface UserMutationInput { name: string; email: string; password: string; role: Role }
export interface UserMutationResult { ok: boolean; message: string }
export interface ReviewMutationInput { studentName: string; title: string; content: string; submittedBy: string; status: ReviewStatus }
export interface BehaviorMutationInput { studentId: string; studentName: string; type: BehaviorType; category: string; notes: string; pointsDelta: number; date: string }
export interface SubmissionMutationInput { studentName: string; studentEmail?: string; title: string; description: string }
export interface ProfileUpdateInput { name: string; profilePicture?: string }

const STORAGE_KEYS = {
  accounts: 'sbms.accounts',
  sessionEmail: 'sbms.sessionEmail',
  reviews: 'sbms.reviews',
  behaviors: 'sbms.behaviors',
  submissions: 'sbms.submissions',
};

const now = () => new Date().toISOString();

const INITIAL_REVIEWS: ReviewRecord[] = [
  {
    id: 'REV-001', studentName: 'Student User', title: 'Weekly conduct check',
    content: 'Improved class participation and respectful communication.', submittedBy: 'Guidance Officer',
    status: 'reviewed', createdAt: now(), updatedAt: now(),
    history: [{ id: 'H-REV-001-1', action: 'created', actor: 'Guidance Officer', timestamp: now(), summary: 'Created initial review record.' }],
  },
];

const INITIAL_BEHAVIORS: BehaviorRecord[] = [
  {
    id: 'B-100', studentId: 'STU-001', studentName: 'Student User', type: 'positive', category: 'Participation', notes: 'Led discussion and helped teammates.', pointsDelta: 8, date: '2026-04-06', createdAt: now(), updatedAt: now(),
    history: [{ id: 'H-B-100-1', action: 'created', actor: 'Guidance Officer', timestamp: now(), summary: 'Created positive participation behavior log.' }],
  },
  {
    id: 'B-101', studentId: 'STU-003', studentName: 'Jordan K.', type: 'negative', category: 'Bullying', notes: 'Reported verbal bullying in hallway.', pointsDelta: -20, date: '2026-04-05', createdAt: now(), updatedAt: now(),
    history: [{ id: 'H-B-101-1', action: 'created', actor: 'Guidance Officer', timestamp: now(), summary: 'Logged severe negative behavior incident.' }],
  },
  {
    id: 'B-102', studentId: 'STU-002', studentName: 'Alex M.', type: 'negative', category: 'Tardiness', notes: 'Late arrival for three consecutive days.', pointsDelta: -6, date: '2026-04-04', createdAt: now(), updatedAt: now(),
    history: [{ id: 'H-B-102-1', action: 'created', actor: 'System Admin', timestamp: now(), summary: 'Logged attendance-linked behavior incident.' }],
  },
];

const INITIAL_SUBMISSIONS: StudentSubmission[] = [
  {
    id: 'SUB-001', studentName: 'Student User', title: 'Reflection on tardiness',
    ownerEmail: 'student@gmail.com', description: 'I commit to preparing school materials earlier every night.', status: 'pending',
    createdAt: now(), updatedAt: now(),
    history: [{ id: 'H-SUB-001-1', action: 'created', actor: 'Student User', timestamp: now(), summary: 'Submitted reflection entry.' }],
  },
  {
    id: 'SUB-002', studentName: 'Student User', title: 'Weekly behavior self-report',
    ownerEmail: 'student@gmail.com', description: 'I improved participation and asked permission before speaking.', status: 'approved', reviewedBy: 'Guidance Officer', reviewedByEmail: 'guidance@gmail.com', reviewComment: 'Good progress this week. Keep consistency next week.',
    createdAt: now(), updatedAt: now(),
    comments: [{
      id: 'C-SUB-002-1',
      actor: 'Guidance Officer',
      actorEmail: 'guidance@gmail.com',
      text: 'Good progress this week. Keep consistency next week.',
      timestamp: now(),
    }],
    history: [{ id: 'H-SUB-002-1', action: 'status-changed', actor: 'Guidance Officer', timestamp: now(), summary: 'Marked submission as approved.' }],
  },
];

function parseStored<T>(key: string, fallback: T): T { try { const raw = window.localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; } }
function isRole(value: string): value is Role { return value === 'admin' || value === 'guidance' || value === 'student'; }
function normalizeAccounts(value: unknown): Account[] {
  if (!Array.isArray(value)) return [...SEED_ACCOUNTS];
  const normalized = value.map((entry) => {
    if (!entry || typeof entry !== 'object') return null;
    const c = entry as Partial<Account>;
    if (!c.name || !c.email || !c.password || !c.role || !isRole(c.role)) return null;
    const normalizedEmail = c.email.trim().toLowerCase();
    return {
      name: c.name.trim(),
      email: normalizedEmail,
      password: c.password,
      role: c.role,
      createdAt: c.createdAt ?? now(),
      studentCode: c.role === 'student' ? (c.studentCode ?? `STU-${normalizedEmail.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`) : undefined,
      profilePicture: c.profilePicture,
    } as Account;
  }).filter((x): x is Account => Boolean(x));
  return normalized.length ? normalized : [...SEED_ACCOUNTS];
}
function initializeSessionEmail(): string | null { const x = parseStored<string | null>(STORAGE_KEYS.sessionEmail, null); return x && x.trim() ? x.trim().toLowerCase() : null; }

export function useAuthController() {
  const [accounts, setAccounts] = useState<Account[]>(() => normalizeAccounts(parseStored(STORAGE_KEYS.accounts, [...SEED_ACCOUNTS])));
  const [sessionEmail, setSessionEmail] = useState<string | null>(initializeSessionEmail);
  const [authMessage, setAuthMessage] = useState('');
  const [reviews, setReviews] = useState<ReviewRecord[]>(() => parseStored(STORAGE_KEYS.reviews, INITIAL_REVIEWS));
  const [behaviors, setBehaviors] = useState<BehaviorRecord[]>(() => parseStored(STORAGE_KEYS.behaviors, INITIAL_BEHAVIORS));
  const [submissions, setSubmissions] = useState<StudentSubmission[]>(() => parseStored(STORAGE_KEYS.submissions, INITIAL_SUBMISSIONS));

  const currentUser = useMemo(() => (sessionEmail ? accounts.find((a) => a.email === sessionEmail) ?? null : null), [accounts, sessionEmail]);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts)); }, [accounts]);
  useEffect(() => { window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { window.localStorage.setItem(STORAGE_KEYS.behaviors, JSON.stringify(behaviors)); }, [behaviors]);
  useEffect(() => { window.localStorage.setItem(STORAGE_KEYS.submissions, JSON.stringify(submissions)); }, [submissions]);
  useEffect(() => { if (sessionEmail) window.localStorage.setItem(STORAGE_KEYS.sessionEmail, JSON.stringify(sessionEmail)); else window.localStorage.removeItem(STORAGE_KEYS.sessionEmail); }, [sessionEmail]);

  const login = useCallback((input: LoginInput) => {
    const email = input.email.trim().toLowerCase();
    const password = input.password.trim();
    const account = accounts.find((a) => a.email === email && a.password === password);
    if (!account) { setAuthMessage('Invalid credentials. Please try again.'); return false; }
    setSessionEmail(account.email); setAuthMessage(''); return true;
  }, [accounts]);

  const registerStudent = useCallback((input: RegisterStudentInput) => {
    const name = input.name.trim(); const email = input.email.trim().toLowerCase(); const password = input.password.trim();
    if (!name || !email || !password) { setAuthMessage('All registration fields are required.'); return false; }
    if (accounts.some((a) => a.email === email)) { setAuthMessage('Email already exists.'); return false; }
    setAccounts((prev) => [...prev, { name, email, password, role: 'student', createdAt: now(), studentCode: `STU-${Date.now().toString().slice(-6)}` }]);
    setAuthMessage('Student account registered. You can now sign in.');
    return true;
  }, [accounts]);

  const addUser = useCallback((input: UserMutationInput): UserMutationResult => {
    const name = input.name.trim(); const email = input.email.trim().toLowerCase(); const password = input.password.trim();
    if (!name || !email || !password) return { ok: false, message: 'All fields are required.' };
    if (accounts.some((a) => a.email === email)) return { ok: false, message: 'Email already exists.' };
    setAccounts((prev) => [...prev, { name, email, password, role: input.role, createdAt: now(), studentCode: input.role === 'student' ? `STU-${Date.now().toString().slice(-6)}` : undefined }]);
    return { ok: true, message: `${input.role} account added.` };
  }, [accounts]);

  const updateUser = useCallback((originalEmail: string, input: UserMutationInput): UserMutationResult => {
    const name = input.name.trim(); const email = input.email.trim().toLowerCase(); const password = input.password.trim();
    if (!name || !email || !password) return { ok: false, message: 'All fields are required.' };
    if (!accounts.some((a) => a.email === originalEmail)) return { ok: false, message: 'User not found.' };
    if (accounts.some((a) => a.email === email && a.email !== originalEmail)) return { ok: false, message: 'Another account already uses that email.' };
    const existing = accounts.find((a) => a.email === originalEmail);
    const updated: Account = { name, email, password, role: input.role, createdAt: existing?.createdAt ?? now(), studentCode: input.role === 'student' ? (existing?.studentCode ?? `STU-${Date.now().toString().slice(-6)}`) : undefined, profilePicture: existing?.profilePicture };
    setAccounts((prev) => prev.map((a) => (a.email === originalEmail ? updated : a)));
    if (sessionEmail === originalEmail) setSessionEmail(updated.email);
    return { ok: true, message: 'User updated successfully.' };
  }, [accounts, sessionEmail]);

  const deleteUser = useCallback((email: string): UserMutationResult => {
    const target = accounts.find((a) => a.email === email);
    if (!target) return { ok: false, message: 'User not found.' };
    if (sessionEmail === email) return { ok: false, message: 'You cannot delete your active account.' };
    if (target.role === 'admin' && accounts.filter((a) => a.role === 'admin').length <= 1) return { ok: false, message: 'At least one admin must remain.' };
    setAccounts((prev) => prev.filter((a) => a.email !== email));
    return { ok: true, message: 'User deleted successfully.' };
  }, [accounts, sessionEmail]);

  const addReview = useCallback((input: ReviewMutationInput, actor: string): UserMutationResult => {
    const payload = { studentName: input.studentName.trim(), title: input.title.trim(), content: input.content.trim(), submittedBy: input.submittedBy.trim(), status: input.status };
    if (!payload.studentName || !payload.title || !payload.content || !payload.submittedBy) return { ok: false, message: 'All review fields are required.' };
    const id = `REV-${Date.now()}`; const stamp = now();
    setReviews((prev) => [{ ...payload, id, createdAt: stamp, updatedAt: stamp, history: [{ id: `H-${id}-1`, action: 'created', actor, timestamp: stamp, summary: `Created review: ${payload.title}` }] }, ...prev]);
    return { ok: true, message: 'Review added successfully.' };
  }, []);

  const updateReview = useCallback((reviewId: string, input: ReviewMutationInput, actor: string): UserMutationResult => {
    const payload = { studentName: input.studentName.trim(), title: input.title.trim(), content: input.content.trim(), submittedBy: input.submittedBy.trim(), status: input.status };
    if (!payload.studentName || !payload.title || !payload.content || !payload.submittedBy) return { ok: false, message: 'All review fields are required.' };
    if (!reviews.some((r) => r.id === reviewId)) return { ok: false, message: 'Review not found.' };
    const stamp = now();
    setReviews((prev) => prev.map((r) => (r.id !== reviewId ? r : { ...r, ...payload, updatedAt: stamp, history: [{ id: `H-${r.id}-${r.history.length + 1}`, action: 'updated', actor, timestamp: stamp, summary: `Updated review status to ${payload.status}` }, ...r.history] })));
    return { ok: true, message: 'Review updated successfully.' };
  }, [reviews]);

  const commentReview = useCallback((reviewId: string, note: string, actor: string): UserMutationResult => {
    const trimmed = note.trim(); if (!trimmed) return { ok: false, message: 'Comment cannot be empty.' };
    if (!reviews.some((r) => r.id === reviewId)) return { ok: false, message: 'Review not found.' };
    const stamp = now();
    setReviews((prev) => prev.map((r) => (r.id !== reviewId ? r : { ...r, updatedAt: stamp, history: [{ id: `H-${r.id}-${r.history.length + 1}`, action: 'commented', actor, timestamp: stamp, summary: trimmed }, ...r.history] })));
    return { ok: true, message: 'Comment added to review history.' };
  }, [reviews]);

  const deleteReview = useCallback((reviewId: string, actor: string): UserMutationResult => {
    if (!reviews.some((r) => r.id === reviewId)) return { ok: false, message: 'Review not found.' };
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    return { ok: true, message: `Review deleted by ${actor}.` };
  }, [reviews]);

  const addBehavior = useCallback((input: BehaviorMutationInput, actor: string): UserMutationResult => {
    const p = { studentId: input.studentId.trim(), studentName: input.studentName.trim(), type: input.type, category: input.category.trim(), notes: input.notes.trim(), pointsDelta: input.pointsDelta, date: input.date.trim() };
    if (!p.studentId || !p.studentName || !p.category || !p.notes || !p.date) return { ok: false, message: 'All behavior fields are required.' };
    const id = `B-${Date.now()}`; const stamp = now();
    setBehaviors((prev) => [{ ...p, id, createdAt: stamp, updatedAt: stamp, history: [{ id: `H-${id}-1`, action: 'created', actor, timestamp: stamp, summary: `Created ${p.type} behavior log.` }] }, ...prev]);
    return { ok: true, message: 'Behavior log added successfully.' };
  }, []);

  const updateBehavior = useCallback((behaviorId: string, input: BehaviorMutationInput, actor: string): UserMutationResult => {
    const p = { studentId: input.studentId.trim(), studentName: input.studentName.trim(), type: input.type, category: input.category.trim(), notes: input.notes.trim(), pointsDelta: input.pointsDelta, date: input.date.trim() };
    if (!p.studentId || !p.studentName || !p.category || !p.notes || !p.date) return { ok: false, message: 'All behavior fields are required.' };
    if (!behaviors.some((b) => b.id === behaviorId)) return { ok: false, message: 'Behavior log not found.' };
    const stamp = now();
    setBehaviors((prev) => prev.map((b) => (b.id !== behaviorId ? b : { ...b, ...p, updatedAt: stamp, history: [{ id: `H-${b.id}-${b.history.length + 1}`, action: 'updated', actor, timestamp: stamp, summary: `Updated behavior log (${p.type}).` }, ...b.history] })));
    return { ok: true, message: 'Behavior log updated successfully.' };
  }, [behaviors]);

  const deleteBehavior = useCallback((behaviorId: string, actor: string): UserMutationResult => {
    if (!behaviors.some((b) => b.id === behaviorId)) return { ok: false, message: 'Behavior log not found.' };
    setBehaviors((prev) => prev.filter((b) => b.id !== behaviorId));
    return { ok: true, message: `Behavior log deleted by ${actor}.` };
  }, [behaviors]);

  const commentBehavior = useCallback((behaviorId: string, note: string, actor: string): UserMutationResult => {
    const trimmed = note.trim(); if (!trimmed) return { ok: false, message: 'Comment cannot be empty.' };
    if (!behaviors.some((b) => b.id === behaviorId)) return { ok: false, message: 'Behavior log not found.' };
    const stamp = now();
    setBehaviors((prev) => prev.map((b) => (b.id !== behaviorId ? b : { ...b, updatedAt: stamp, history: [{ id: `H-${b.id}-${b.history.length + 1}`, action: 'commented', actor, timestamp: stamp, summary: trimmed }, ...b.history] })));
    return { ok: true, message: 'Behavior history note added.' };
  }, [behaviors]);

  const addSubmission = useCallback((input: SubmissionMutationInput, actor: string): UserMutationResult => {
    const studentName = input.studentName.trim(); const studentEmail = input.studentEmail?.trim().toLowerCase() ?? ''; const title = input.title.trim(); const description = input.description.trim();
    if (!studentName || !title || !description) return { ok: false, message: 'All submission fields are required.' };
    const id = `SUB-${Date.now()}`; const stamp = now();
    setSubmissions((prev) => [{ id, studentName, ownerEmail: studentEmail || undefined, title, description, status: 'pending', createdAt: stamp, updatedAt: stamp, history: [{ id: `H-${id}-1`, action: 'created', actor, timestamp: stamp, summary: `Created submission: ${title}` }] }, ...prev]);
    return { ok: true, message: 'Submission created successfully.' };
  }, []);

  const updateSubmission = useCallback((submissionId: string, input: SubmissionMutationInput, actor: string): UserMutationResult => {
    const studentName = input.studentName.trim(); const studentEmail = input.studentEmail?.trim().toLowerCase() ?? ''; const title = input.title.trim(); const description = input.description.trim();
    if (!studentName || !title || !description) return { ok: false, message: 'All submission fields are required.' };
    if (!submissions.some((s) => s.id === submissionId)) return { ok: false, message: 'Submission not found.' };
    const stamp = now();
    setSubmissions((prev) => prev.map((s) => (s.id !== submissionId ? s : { ...s, studentName, ownerEmail: studentEmail || s.ownerEmail, title, description, updatedAt: stamp, history: [{ id: `H-${s.id}-${s.history.length + 1}`, action: 'updated', actor, timestamp: stamp, summary: 'Updated submission content.' }, ...s.history] })));
    return { ok: true, message: 'Submission updated successfully.' };
  }, [submissions]);

  const reviewSubmissionStatus = useCallback((
    submissionId: string,
    status: SubmissionStatus,
    actor: string,
    comment?: string,
    actorEmail?: string,
  ): UserMutationResult => {
    const note = comment?.trim() ?? '';
    const target = submissions.find((s) => s.id === submissionId);
    if (!target) return { ok: false, message: 'Submission not found.' };
    const stamp = now();
    setSubmissions((prev) => prev.map((s) => (s.id !== submissionId ? s : {
      ...s,
      status,
      reviewedBy: actor,
      reviewedByEmail: actorEmail ?? s.reviewedByEmail,
      reviewComment: note || s.reviewComment,
      comments: note
        ? [
            {
              id: `C-${s.id}-${(s.comments?.length ?? 0) + 1}`,
              actor,
              actorEmail,
              text: note,
              timestamp: stamp,
            },
            ...(s.comments ?? []),
          ]
        : s.comments,
      updatedAt: stamp,
      history: [{
        id: `H-${s.id}-${s.history.length + 1}`,
        action: 'status-changed',
        actor,
        timestamp: stamp,
        summary: note
          ? (s.status === status ? `Updated reviewer comment: ${note}` : `Changed status to ${status}. Comment: ${note}`)
          : `Changed status to ${status}`,
      }, ...s.history],
    })));
    if (note) return { ok: true, message: 'Submission comment saved.' };
    return { ok: true, message: `Submission ${status}.` };
  }, [submissions]);

  const deleteSubmission = useCallback((submissionId: string, actor: string): UserMutationResult => {
    if (!submissions.some((s) => s.id === submissionId)) return { ok: false, message: 'Submission not found.' };
    setSubmissions((prev) => prev.filter((s) => s.id !== submissionId));
    return { ok: true, message: `Submission deleted by ${actor}.` };
  }, [submissions]);

  const updateOwnProfile = useCallback((input: ProfileUpdateInput): UserMutationResult => {
    if (!currentUser) return { ok: false, message: 'No active user.' };
    const name = input.name.trim();
    if (!name) return { ok: false, message: 'Name is required.' };
    setAccounts((prev) =>
      prev.map((a) =>
        a.email === currentUser.email ? { ...a, name, profilePicture: input.profilePicture } : a,
      ),
    );
    return { ok: true, message: 'Profile updated successfully.' };
  }, [currentUser]);

  const changeOwnPassword = useCallback((currentPassword: string, nextPassword: string): UserMutationResult => {
    if (!currentUser) return { ok: false, message: 'No active user.' };
    if (currentUser.password !== currentPassword) return { ok: false, message: 'Current password is incorrect.' };
    const next = nextPassword.trim();
    if (!next) return { ok: false, message: 'New password is required.' };
    setAccounts((prev) => prev.map((a) => (a.email === currentUser.email ? { ...a, password: next } : a)));
    return { ok: true, message: 'Password changed successfully.' };
  }, [currentUser]);

  const logout = useCallback(() => { setSessionEmail(null); setAuthMessage(''); }, []);
  const clearMessage = useCallback(() => setAuthMessage(''), []);

  return {
    accounts, reviews, behaviors, submissions, currentUser, authMessage,
    login, registerStudent,
    addUser, updateUser, deleteUser,
    addReview, updateReview, commentReview, deleteReview,
    addBehavior, updateBehavior, deleteBehavior, commentBehavior,
    addSubmission, updateSubmission, reviewSubmissionStatus, deleteSubmission,
    updateOwnProfile, changeOwnPassword,
    logout, clearMessage,
  };
}
