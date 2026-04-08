import type {
  ProfileUpdateInput,
  ReviewMutationInput,
  UserMutationResult,
} from '../controller/useAuthController';
import type { Account, ReviewRecord, SidebarKey, StudentSubmission } from '../model/types';
import GuidanceDashboard from './GuidanceDashboard';
import GuidanceAnalyticsPanel from './GuidanceAnalyticsPanel';
import GuidanceProfilePanel from './GuidanceProfilePanel';
import GuidanceReviewPanel from './GuidanceReviewPanel';
import GuidanceSubmissionPanel from './GuidanceSubmissionPanel';

interface GuidanceWorkspaceProps {
  section: SidebarKey;
  currentUser: Account;
  accounts: Account[];
  reviews: ReviewRecord[];
  submissions: StudentSubmission[];
  onAddReview: (input: ReviewMutationInput, actor: string) => UserMutationResult;
  onUpdateReview: (
    reviewId: string,
    input: ReviewMutationInput,
    actor: string,
  ) => UserMutationResult;
  onCommentReview: (reviewId: string, note: string, actor: string) => UserMutationResult;
  onReviewSubmissionStatus: (
    submissionId: string,
    status: 'pending' | 'approved' | 'rejected',
    actor: string,
    comment?: string,
    actorEmail?: string,
  ) => UserMutationResult;
  onUpdateOwnProfile: (input: ProfileUpdateInput) => UserMutationResult;
  onChangeOwnPassword: (currentPassword: string, nextPassword: string) => UserMutationResult;
}

export default function GuidanceWorkspace({
  section,
  currentUser,
  accounts,
  reviews,
  submissions,
  onAddReview,
  onUpdateReview,
  onCommentReview,
  onReviewSubmissionStatus,
  onUpdateOwnProfile,
  onChangeOwnPassword,
}: GuidanceWorkspaceProps) {
  if (section === 'dashboard') return <GuidanceDashboard currentUser={currentUser} />;
  if (section === 'reviews') {
    return (
      <GuidanceReviewPanel
        currentUser={currentUser}
        reviews={reviews}
        onAddReview={onAddReview}
        onUpdateReview={onUpdateReview}
        onCommentReview={onCommentReview}
      />
    );
  }
  if (section === 'submissions') {
    return (
      <GuidanceSubmissionPanel
        currentUser={currentUser}
        accounts={accounts}
        submissions={submissions}
        onReviewSubmissionStatus={onReviewSubmissionStatus}
      />
    );
  }
  if (section === 'profiles') {
    return (
      <GuidanceProfilePanel
        currentUser={currentUser}
        onUpdateOwnProfile={onUpdateOwnProfile}
        onChangeOwnPassword={onChangeOwnPassword}
      />
    );
  }
  if (section === 'analytics') {
    return <GuidanceAnalyticsPanel reviews={reviews} submissions={submissions} />;
  }
  return <GuidanceDashboard currentUser={currentUser} />;
}
