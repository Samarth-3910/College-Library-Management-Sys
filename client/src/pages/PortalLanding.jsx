import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PortalLanding() {
  const { isAuthenticated, user, loading } = useAuth();

  if (!loading && isAuthenticated && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student/catalog'} replace />;
  }

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-stone-900">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-stone-200 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#24425c] text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-stone-900">Athenaeum</h1>
              <p className="text-xs text-stone-500">College Library Management System</p>
            </div>
          </div>
        </header>

        {/* Main Portal Selector */}
        <main className="my-auto py-12">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              College Library Portal
            </h2>
            <p className="mt-3 text-base text-stone-600">
              Choose your portal to search the textbook catalog or manage library inventory.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Student Portal Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-7 shadow-xs transition hover:border-stone-300 hover:shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef3f8] text-[#24425c]">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#eef3f8] px-3 py-1 text-xs font-medium text-[#24425c]">
                    Student
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold text-stone-900">Student Portal</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Browse library textbooks, check shelf availability, and find rack locations.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/auth/student"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#24425c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1c354b]"
                >
                  Student Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth/student?mode=signup"
                  className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                >
                  Sign Up
                </Link>
              </div>
            </div>

            {/* Admin Portal Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-7 shadow-xs transition hover:border-stone-300 hover:shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                    Librarian
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold text-stone-900">Admin (Librarian) Portal</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Add new textbooks, update copy counts, edit details, and manage inventory.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/auth/admin"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  Admin Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth/admin?mode=signup"
                  className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        </main>

        {/* Simple Footer */}
        <footer className="border-t border-stone-200 pt-5 text-center text-xs text-stone-500">
          Athenaeum College Library
        </footer>
      </div>
    </div>
  );
}
