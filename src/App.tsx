import { useEffect, useMemo, useState } from 'react';
import { ADMIN_NAV_ITEMS } from './admin/nav';
import { useAuthController } from './controller/useAuthController';
import { GUIDANCE_NAV_ITEMS } from './guidance/nav';
import { pathFromRoleSection, roleSectionFromPath } from './model/sectionRoutes';
import type { Role, RoleNavItem, SidebarKey } from './model/types';
import { STUDENT_NAV_ITEMS } from './student/nav';
import AuthPage from './view/auth/AuthPage';
import AppShell from './view/layout/AppShell';
import FloatingAIChat from './view/layout/FloatingAIChat';
import FloatingHearts from './view/layout/FloatingHearts';
import MainPanel from './view/pages/MainPanel';

const SECTION_STORAGE_KEY = 'sbms.activeSection';

function getRoleNavItems(role: Role): RoleNavItem[] {
  if (role === 'admin') return ADMIN_NAV_ITEMS;
  if (role === 'guidance') return GUIDANCE_NAV_ITEMS;
  return STUDENT_NAV_ITEMS;
}

function App() {
  const {
    accounts,
    reviews,
    submissions,
    currentUser,
    authMessage,
    login,
    registerStudent,
    addUser,
    updateUser,
    deleteUser,
    addReview,
    updateReview,
    commentReview,
    deleteReview,
    addSubmission,
    updateSubmission,
    reviewSubmissionStatus,
    deleteSubmission,
    updateOwnProfile,
    changeOwnPassword,
    logout,
    clearMessage,
  } = useAuthController();

  const [activeSection, setActiveSection] = useState<SidebarKey>(() => {
    const parsed = roleSectionFromPath(window.location.pathname);
    if (parsed) return parsed.section;
    const stored = window.localStorage.getItem(SECTION_STORAGE_KEY);
    return (stored as SidebarKey) || 'dashboard';
  });

  const navItems = useMemo(() => {
    if (!currentUser) return [];
    return getRoleNavItems(currentUser.role);
  }, [currentUser]);

  const safeSection = navItems.some((item) => item.key === activeSection)
    ? activeSection
    : 'dashboard';

  useEffect(() => {
    const onPopState = () => {
      const parsed = roleSectionFromPath(window.location.pathname);
      setActiveSection(parsed?.section ?? 'dashboard');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const targetPath = pathFromRoleSection(currentUser.role, safeSection);
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
    window.localStorage.setItem(SECTION_STORAGE_KEY, safeSection);
  }, [currentUser, safeSection]);

  const handleNavigate = (section: SidebarKey) => {
    setActiveSection(section);
    if (!currentUser) return;
    const targetPath = pathFromRoleSection(currentUser.role, section);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const handleLogout = () => {
    logout();
    setActiveSection('dashboard');
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  };

  if (!currentUser) {
    return (
      <>
        <FloatingHearts />
        <AuthPage
          authMessage={authMessage}
          onClearMessage={clearMessage}
          onLogin={(email, password) => login({ email, password })}
          onRegisterStudent={registerStudent}
        />
      </>
    );
  }

  return (
    <>
      <FloatingHearts />
      <FloatingAIChat currentUser={currentUser} />
      <AppShell
        currentUser={currentUser}
        activeSection={safeSection}
        navItems={navItems}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      >
        <MainPanel
          section={safeSection}
          currentUser={currentUser}
          accounts={accounts}
          reviews={reviews}
          submissions={submissions}
          onAddUser={addUser}
          onUpdateUser={updateUser}
          onDeleteUser={deleteUser}
          onAddReview={addReview}
          onUpdateReview={updateReview}
          onDeleteReview={deleteReview}
          onCommentReview={commentReview}
          onAddSubmission={addSubmission}
          onUpdateSubmission={updateSubmission}
          onReviewSubmissionStatus={reviewSubmissionStatus}
          onDeleteSubmission={deleteSubmission}
          onUpdateOwnProfile={updateOwnProfile}
          onChangeOwnPassword={changeOwnPassword}
        />
      </AppShell>
    </>
  );
}

export default App;
