import type {
  ProfileUpdateInput,
  SubmissionMutationInput,
  UserMutationResult,
} from '../controller/useAuthController';
import type { Account, SidebarKey, StudentSubmission } from '../model/types';
import StudentDashboard from './StudentDashboard';
import StudentProfilePanel from './StudentProfilePanel';
import StudentSubmissionPanel from './StudentSubmissionPanel';

interface StudentWorkspaceProps {
  section: SidebarKey;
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
  onUpdateOwnProfile: (input: ProfileUpdateInput) => UserMutationResult;
  onChangeOwnPassword: (
    currentPassword: string,
    nextPassword: string,
  ) => UserMutationResult;
}

function Panel({ title, body }: { title: string; body: string }) {
  return (
    <section className="sbrs-card">
      <h2 className="sbrs-section-title">{title}</h2>
      <p className="sbrs-section-desc mt-2">{body}</p>
    </section>
  );
}

export default function StudentWorkspace({
  section,
  currentUser,
  accounts,
  submissions,
  onAddSubmission,
  onUpdateSubmission,
  onDeleteSubmission,
  onUpdateOwnProfile,
  onChangeOwnPassword,
}: StudentWorkspaceProps) {
  if (section === 'dashboard') return <StudentDashboard currentUser={currentUser} submissions={submissions} />;
  if (section === 'submissions') {
    return (
      <StudentSubmissionPanel
        currentUser={currentUser}
        accounts={accounts}
        submissions={submissions}
        onAddSubmission={onAddSubmission}
        onUpdateSubmission={onUpdateSubmission}
        onDeleteSubmission={onDeleteSubmission}
      />
    );
  }
  if (section === 'profiles') {
    return (
      <StudentProfilePanel
        currentUser={currentUser}
        onUpdateOwnProfile={onUpdateOwnProfile}
        onChangeOwnPassword={onChangeOwnPassword}
      />
    );
  }
  return <Panel title="Student Profile" body="Use the Profile tab to manage your account." />;
}
