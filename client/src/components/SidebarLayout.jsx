import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Library,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SidebarLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const navItems = isAdmin
    ? [
        {
          to: '/admin',
          label: 'Book Inventory',
          icon: Library,
          end: true,
        },
      ]
    : [
        {
          to: '/student/catalog',
          label: 'Live OPAC Catalog',
          icon: BookOpen,
          end: true,
        },
        {
          to: '/student/academic-ai',
          label: 'Ask Academic AI - RAG',
          icon: Sparkles,
          badge: 'Soon',
          end: true,
        },
      ];

  function handleLogout() {
    const role = user?.role;
    logout();
    navigate(role === 'admin' ? '/auth/admin' : '/auth/student');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-stone-200 bg-white text-stone-800">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#24425c] text-white">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-stone-900">Athenaeum</h1>
            <p className="text-[11px] font-medium text-stone-500">College Library</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
          {isAdmin ? 'Librarian Menu' : 'Student Menu'}
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#24425c] text-white shadow-2xs'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User profile & logout */}
      <div className="border-t border-stone-200 p-4">
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                isAdmin ? 'bg-emerald-100 text-emerald-700' : 'bg-[#eef3f8] text-[#24425c]'
              }`}
            >
              {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-stone-900">{user?.name}</p>
              <p className="truncate text-xs text-stone-500">{user?.email}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    isAdmin
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#eef3f8] text-[#24425c]'
                  }`}
                >
                  {isAdmin ? 'Librarian' : 'Student'}
                </span>
                {user?.roll_or_staff_id && (
                  <span className="font-mono text-[10px] text-stone-500">
                    {user.roll_or_staff_id}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f6f2] lg:flex">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-68">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex flex-1 flex-col lg:pl-68">
        {/* Top bar for mobile */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-stone-900">Athenaeum</span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isAdmin ? 'bg-emerald-100 text-emerald-800' : 'bg-[#eef3f8] text-[#24425c]'
            }`}
          >
            {isAdmin ? 'Librarian' : 'Student'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
