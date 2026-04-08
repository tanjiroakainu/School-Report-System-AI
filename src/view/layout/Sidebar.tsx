import type { Account, RoleNavItem, SidebarKey } from '../../model/types';

interface SidebarProps {
  currentUser: Account;
  activeSection: SidebarKey;
  navItems: RoleNavItem[];
  onNavigate: (key: SidebarKey) => void;
  onLogout: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  currentUser,
  activeSection,
  navItems,
  onNavigate,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const handleNavigate = (key: SidebarKey) => {
    onNavigate(key);
    onCloseMobile?.();
  };

  const handleLogout = () => {
    onCloseMobile?.();
    onLogout();
  };

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close menu overlay"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
        />
      ) : null}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[86vw] max-w-72 shrink-0 flex-col border-r border-white/10 bg-gradient-to-b from-red-950 via-red-900 to-rose-950 text-white shadow-xl shadow-red-950/40 transition-transform lg:static lg:z-auto lg:w-72 lg:max-w-none lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="border-b border-white/10 px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-400 to-rose-500 text-lg font-black text-white shadow-lg shadow-red-900/50 ring-2 ring-white/15">S</div>
          <div>
            <p className="text-sm font-bold tracking-tight">SBRS</p>
            <p className="text-[11px] font-medium text-red-200/80">Behavior reports</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-auto px-3 py-4" aria-label="Main">
        {navItems.map((item) => {
          const active = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavigate(item.key)}
              className={`flex w-full items-center gap-3 rounded-xl border-l-[3px] py-2.5 pl-2.5 pr-3 text-left text-sm font-medium transition ${
                active
                  ? 'border-l-white bg-white/15 text-white shadow-inner shadow-black/25'
                  : 'border-l-transparent text-red-100/85 hover:border-l-white/30 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-black/25 px-3 py-2.5 text-xs ring-1 ring-white/10">
          <p className="truncate font-semibold text-white">{currentUser.name}</p>
          <p className="mt-0.5 capitalize text-red-200/90">{currentUser.role}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 w-full rounded-xl border border-white/25 bg-white/10 py-2.5 text-sm font-semibold text-red-50 transition hover:bg-white/20"
        >
          Sign out
        </button>
      </div>
      </aside>
    </>
  );
}
