import AdminWorkspace from '../../admin/AdminWorkspace';
import type {
  ProfileUpdateInput,
  ReviewMutationInput,
  SubmissionMutationInput,
  UserMutationInput,
  UserMutationResult,
} from '../../controller/useAuthController';
import GuidanceWorkspace from '../../guidance/GuidanceWorkspace';
import type { Account, ReviewRecord, SidebarKey, StudentSubmission } from '../../model/types';
import StudentWorkspace from '../../student/StudentWorkspace';

interface MainPanelProps {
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
  onCommentReview: (reviewId: string, note: string, actor: string) => UserMutationResult;
  onAddSubmission: (input: SubmissionMutationInput, actor: string) => UserMutationResult;
  onUpdateSubmission: (
    submissionId: string,
    input: SubmissionMutationInput,
    actor: string,
  ) => UserMutationResult;
  onReviewSubmissionStatus: (
    submissionId: string,
    status: 'pending' | 'approved' | 'rejected',
    actor: string,
    comment?: string,
    actorEmail?: string,
  ) => UserMutationResult;
  onDeleteSubmission: (submissionId: string, actor: string) => UserMutationResult;
  onUpdateOwnProfile: (input: ProfileUpdateInput) => UserMutationResult;
  onChangeOwnPassword: (currentPassword: string, nextPassword: string) => UserMutationResult;
}

export default function MainPanel(props: MainPanelProps) {
  const {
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
    onCommentReview,
    onAddSubmission,
    onUpdateSubmission,
    onReviewSubmissionStatus,
    onDeleteSubmission,
    onUpdateOwnProfile,
    onChangeOwnPassword,
  } = props;

  if (currentUser.role === 'admin') {
    return (
      <AdminWorkspace
        section={section}
        currentUser={currentUser}
        accounts={accounts}
        reviews={reviews}
        submissions={submissions}
        onAddUser={onAddUser}
        onUpdateUser={onUpdateUser}
        onDeleteUser={onDeleteUser}
        onAddReview={onAddReview}
        onUpdateReview={onUpdateReview}
        onDeleteReview={onDeleteReview}
        onReviewSubmissionStatus={onReviewSubmissionStatus}
        onDeleteSubmission={onDeleteSubmission}
        onAddSubmission={onAddSubmission}
        onUpdateOwnProfile={onUpdateOwnProfile}
        onChangeOwnPassword={onChangeOwnPassword}
      />
    );
  }

  if (currentUser.role === 'guidance') {
    return (
      <GuidanceWorkspace
        section={section}
        currentUser={currentUser}
        accounts={accounts}
        reviews={reviews}
        submissions={submissions}
        onAddReview={onAddReview}
        onUpdateReview={onUpdateReview}
        onCommentReview={onCommentReview}
        onReviewSubmissionStatus={onReviewSubmissionStatus}
        onUpdateOwnProfile={onUpdateOwnProfile}
        onChangeOwnPassword={onChangeOwnPassword}
      />
    );
  }

  return (
    <StudentWorkspace
      section={section}
      currentUser={currentUser}
      accounts={accounts}
      submissions={submissions.filter(
        (entry) =>
          entry.ownerEmail === currentUser.email ||
          (!entry.ownerEmail && entry.studentName === currentUser.name),
      )}
      onAddSubmission={onAddSubmission}
      onUpdateSubmission={onUpdateSubmission}
      onDeleteSubmission={onDeleteSubmission}
      onUpdateOwnProfile={onUpdateOwnProfile}
      onChangeOwnPassword={onChangeOwnPassword}
    />
  );
}
