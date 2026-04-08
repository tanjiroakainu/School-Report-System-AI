import { useState, type ReactNode } from 'react';
import type { Account, RoleNavItem, SidebarKey } from '../../model/types';
import Sidebar from './Sidebar';

interface AppShellProps {
  currentUser: Account;
  activeSection: SidebarKey;
  navItems: RoleNavItem[];
  onNavigate: (key: SidebarKey) => void;
  onLogout: () => void;
  children: ReactNode;
}

export default function AppShell({
  currentUser,
  activeSection,
  navItems,
  onNavigate,
  onLogout,
  children,
}: AppShellProps) {
  const activeLabel = navItems.find((item) => item.key === activeSection)?.label ?? 'Workspace';
  const quickLinks = navItems.filter((item) => item.key !== 'dashboard').slice(0, 6);
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = currentUser.name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

  return (
    <div className="flex min-h-svh bg-gradient-to-br from-rose-50/90 via-white to-red-50/50 text-red-950">
      <Sidebar
        currentUser={currentUser}
        activeSection={activeSection}
        navItems={navItems}
        onNavigate={onNavigate}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-red-200/60 bg-white/90 px-4 py-4 shadow-sm shadow-red-950/5 backdrop-blur-md sm:px-6 sm:py-5 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
            <div>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="mb-2 inline-flex items-center rounded-lg border border-red-200/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-50 lg:hidden"
              >
                Menu
              </button>
              <p className="text-xs font-semibold uppercase tracking-widest text-red-600/80">
                Student Behavior Report System
              </p>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-red-950 sm:text-2xl lg:text-3xl">{activeLabel}</h1>
            </div>
            <div className="flex items-center gap-3 text-left sm:text-right">
              <div
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-xs font-bold text-white shadow-md shadow-red-600/25 sm:flex"
                aria-hidden
              >
                {initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-red-950">{currentUser.name}</p>
                <p className="text-xs capitalize text-red-700/80">{currentUser.role} workspace</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {quickLinks.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                  activeSection === item.key
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'bg-red-100 text-red-800 hover:bg-red-200/90'
                }`}
              >
                Open {item.shortLabel}
              </button>
            ))}
          </div>
        </header>
        <main className="flex-1 overflow-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
