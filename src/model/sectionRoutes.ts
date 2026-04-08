import type { Role, SidebarKey } from './types';

const sectionSegment: Record<SidebarKey, string> = {
  dashboard: 'Dashboard',
  users: 'Users',
  reviews: 'Reviews',
  submissions: 'Submissions',
  profiles: 'Profiles',
  behavior: 'Behavior',
  incidents: 'Incidents',
  discipline: 'Discipline',
  attendance: 'Attendance',
  rewards: 'Rewards',
  analytics: 'Analytics',
  notifications: 'Notifications',
  settings: 'Settings',
};

export function pathFromRoleSection(role: Role, section: SidebarKey): string {
  return `/${role}/${sectionSegment[section]}`;
}

export function roleSectionFromPath(pathname: string): { role: Role; section: SidebarKey } | null {
  const normalized = pathname.trim().replace(/^\/+|\/+$/g, '');
  if (!normalized) return null;
  const parts = normalized.split('/');
  if (parts.length < 2) return null;

  const roleRaw = parts[0].toLowerCase();
  if (roleRaw !== 'admin' && roleRaw !== 'guidance' && roleRaw !== 'student') {
    return null;
  }

  const sectionRaw = parts[1].toLowerCase();
  const section = (Object.entries(sectionSegment).find(([, value]) => value.toLowerCase() === sectionRaw)?.[0] ?? null) as SidebarKey | null;
  if (!section) return null;

  return { role: roleRaw, section };
}
