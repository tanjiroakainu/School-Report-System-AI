import type {
  ProfileUpdateInput,
  ReviewMutationInput,
  SubmissionMutationInput,
  UserMutationInput,
  UserMutationResult,
} from '../controller/useAuthController';
import type { Account, ReviewRecord, SidebarKey, StudentSubmission } from '../model/types';
import AdminDashboard from './AdminDashboard';
import AdminAnalyticsPanel from './AdminAnalyticsPanel';
import AdminReviewPanel from './AdminReviewPanel';
import AdminSubmissionPanel from './AdminSubmissionPanel';
import AdminProfilesPanel from './AdminProfilesPanel';
import UserManagementPanel from './UserManagementPanel';

interface AdminWorkspaceProps {
  section: SidebarKey;
  currentUser: Account;
  accounts: Account[];
  reviews: ReviewRecord[];
  submissions: StudentSubmission[];
  onAddUser: (input: UserMutationInput) => UserMutationResult;
  onUpdateUser: (originalEmail: string, input: UserMutationInput) => UserMutationResult;
  onDeleteUser: (email: string) => UserMutationResult;
  onAddReview: (input: ReviewMutationInput, actor: string) => UserMutationResult;
  onUpdateReview: (
    reviewId: string,
    input: ReviewMutationInput,
    actor: string,
  ) => UserMutationResult;
  onDeleteReview: (reviewId: string, actor: string) => UserMutationResult;
  onReviewSubmissionStatus: (
    submissionId: string,
    status: 'pending' | 'approved' | 'rejected',
    actor: string,
    comment?: string,
    actorEmail?: string,
  ) => UserMutationResult;
  onDeleteSubmission: (submissionId: string, actor: string) => UserMutationResult;
  onAddSubmission: (input: SubmissionMutationInput, actor: string) => UserMutationResult;
  onUpdateOwnProfile: (input: ProfileUpdateInput) => UserMutationResult;
  onChangeOwnPassword: (currentPassword: string, nextPassword: string) => UserMutationResult;
}

export default function AdminWorkspace({
  section,
  currentUser,
  accounts,
  reviews,
  submissions,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onAddReview,
  onUpdateReview,
  onDeleteReview,
  onReviewSubmissionStatus,
  onDeleteSubmission,
  onUpdateOwnProfile,
  onChangeOwnPassword,
}: AdminWorkspaceProps) {
  if (section === 'dashboard') return <AdminDashboard currentUser={currentUser} accounts={accounts} />;
  if (section === 'users') return <UserManagementPanel accounts={accounts} currentUser={currentUser} onAddUser={onAddUser} onUpdateUser={onUpdateUser} onDeleteUser={onDeleteUser} />;
  if (section === 'reviews') return <AdminReviewPanel currentUser={currentUser} reviews={reviews} onAddReview={onAddReview} onUpdateReview={onUpdateReview} onDeleteReview={onDeleteReview} />;
  if (section === 'submissions') return <AdminSubmissionPanel currentUser={currentUser} accounts={accounts} submissions={submissions} onReviewSubmissionStatus={onReviewSubmissionStatus} onDeleteSubmission={onDeleteSubmission} />;
  if (section === 'profiles') {
    return (
      <AdminProfilesPanel
        currentUser={currentUser}
        accounts={accounts}
        onUpdateOwnProfile={onUpdateOwnProfile}
        onChangeOwnPassword={onChangeOwnPassword}
      />
    );
  }
  if (section === 'analytics') return <AdminAnalyticsPanel accounts={accounts} reviews={reviews} submissions={submissions} />;
  return <AdminDashboard currentUser={currentUser} accounts={accounts} />;
}
