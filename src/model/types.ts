export type Role = 'admin' | 'guidance' | 'student';

export interface Account {
  email: string;
  password: string;
  role: Role;
  name: string;
  createdAt?: string;
  studentCode?: string;
  profilePicture?: string;
}

export type SidebarKey =
  | 'dashboard'
  | 'users'
  | 'reviews'
  | 'submissions'
  | 'profiles'
  | 'behavior'
  | 'incidents'
  | 'discipline'
  | 'attendance'
  | 'rewards'
  | 'analytics'
  | 'notifications'
  | 'settings';

export interface RoleNavItem {
  key: SidebarKey;
  label: string;
  shortLabel: string;
}

export type ReviewStatus = 'pending' | 'reviewed' | 'resolved';

export interface ReviewHistoryEntry {
  id: string;
  action: 'created' | 'updated' | 'commented' | 'deleted';
  actor: string;
  timestamp: string;
  summary: string;
}

export interface ReviewRecord {
  id: string;
  studentName: string;
  title: string;
  content: string;
  submittedBy: string;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  history: ReviewHistoryEntry[];
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface SubmissionHistoryEntry {
  id: string;
  action: 'created' | 'updated' | 'status-changed' | 'deleted';
  actor: string;
  timestamp: string;
  summary: string;
}

export interface SubmissionComment {
  id: string;
  actor: string;
  actorEmail?: string;
  text: string;
  timestamp: string;
}

export interface StudentSubmission {
  id: string;
  studentName: string;
  ownerEmail?: string;
  title: string;
  description: string;
  status: SubmissionStatus;
  reviewedBy?: string;
  reviewedByEmail?: string;
  reviewComment?: string;
  comments?: SubmissionComment[];
  createdAt: string;
  updatedAt: string;
  history: SubmissionHistoryEntry[];
}

export type BehaviorType = 'positive' | 'negative';

export interface BehaviorHistoryEntry {
  id: string;
  action: 'created' | 'updated' | 'commented' | 'deleted';
  actor: string;
  timestamp: string;
  summary: string;
}

export interface BehaviorRecord {
  id: string;
  studentId: string;
  studentName: string;
  type: BehaviorType;
  category: string;
  notes: string;
  pointsDelta: number;
  date: string;
  createdAt: string;
  updatedAt: string;
  history: BehaviorHistoryEntry[];
}
