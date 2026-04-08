import type { RoleNavItem } from '../model/types';

export const ADMIN_NAV_ITEMS: RoleNavItem[] = [
  { key: 'dashboard', label: 'Admin Dashboard', shortLabel: 'Dashboard' },
  { key: 'users', label: 'User Management', shortLabel: 'Users' },
  { key: 'reviews', label: 'Review Management', shortLabel: 'Reviews' },
  { key: 'submissions', label: 'Student Submissions', shortLabel: 'Submissions' },
  { key: 'profiles', label: 'Student Profiles', shortLabel: 'Profiles' },
  { key: 'analytics', label: 'Analytics & Reports', shortLabel: 'Analytics' },
];
