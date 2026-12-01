import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ portalRole }) {
  const { isAuthenticated, user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState(initialMode);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState(
    portalRole === 'admin' ? 'Central Library' : 'Computer Science'
  );
  const [rollOrStaffId, setRollOrStaffId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = portalRole === 'admin';

  useEffect(() => {
    setMode(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
    setError('');
  }, [portalRole, searchParams]);

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student/catalog'} replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSearchParams(nextMode === 'signup' ? { mode: 'signup' } : {});
  }

  function fillDemoCredentials() {
    setError('');
    if (isAdmin) {
      setEmail('librarian@college.edu');
      setPassword('Admin@123');
    } else {
      setEmail('student@college.edu');
      setPassword('Student@123');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let signedInUser;
      if (mode === 'login') {
        signedInUser = await login(portalRole, { email, password });
      } else {
        signedInUser = await signup(portalRole, {
          name,
          email,
          password,
          department,
          roll_or_staff_id: rollOrStaffId,
        });
      }
      navigate(signedInUser.role === 'admin' ? '/admin' : '/student/catalog', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f6f2] flex flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        {/* Back link + portal switch */}
        <div className="mb-5 flex items-center justify-between text-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" />
            All Portals
          </Link>
          <Link
            to={isAdmin ? '/auth/student' : '/auth/admin'}
            className="font-semibold text-[#24425c] hover:underline"
          >
            Switch to {isAdmin ? 'Student' : 'Admin'} Portal →
          </Link>
        </div>

        {/* Auth Card */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          {/* Calm Role Header */}
          <div className="border-b border-stone-200 bg-stone-50/80 px-6 py-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  isAdmin ? 'bg-emerald-100 text-emerald-700' : 'bg-[#eef3f8] text-[#24425c]'
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="h-5 w-5" />
                ) : (
                  <GraduationCap className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Athenaeum Library
                </p>
                <h1 className="text-lg font-bold text-stone-900">
                  {isAdmin ? 'Admin (Librarian) Portal' : 'Student Portal'}
                </h1>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Login / Sign Up Tabs */}
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Sign Up
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isAdmin ? 'Dr. Ananya Rao' : 'Aarav Sharma'}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#24425c] focus:ring-3 focus:ring-[#24425c]/15"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                  {isAdmin ? 'Staff Email *' : 'College Email *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdmin ? 'librarian@college.edu' : 'student@college.edu'}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#24425c] focus:ring-3 focus:ring-[#24425c]/15"
                />
              </div>

              {mode === 'signup' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder={isAdmin ? 'Central Library' : 'Computer Science'}
                      className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#24425c] focus:ring-3 focus:ring-[#24425c]/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      {isAdmin ? 'Staff ID' : 'Roll Number'}
                    </label>
                    <input
                      type="text"
                      value={rollOrStaffId}
                      onChange={(e) => setRollOrStaffId(e.target.value)}
                      placeholder={isAdmin ? 'LIB-2026-04' : 'CS2024-089'}
                      className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 font-mono text-sm outline-none transition focus:border-[#24425c] focus:ring-3 focus:ring-[#24425c]/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#24425c] focus:ring-3 focus:ring-[#24425c]/15"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full rounded-xl py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 cursor-pointer ${
                  isAdmin
                    ? 'bg-emerald-700 hover:bg-emerald-800'
                    : 'bg-[#24425c] hover:bg-[#1c354b]'
                }`}
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? `Sign In as ${isAdmin ? 'Librarian' : 'Student'}`
                    : `Create ${isAdmin ? 'Admin' : 'Student'} Account`}
              </button>
            </form>

            {/* Demo quick-fill helper */}
            {mode === 'login' && (
              <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-stone-600">
                    <BookOpen className="h-3.5 w-3.5 text-stone-500" />
                    <span>
                      Demo:{' '}
                      <code className="font-mono text-[11px] font-semibold text-stone-800">
                        {isAdmin ? 'librarian@college.edu' : 'student@college.edu'}
                      </code>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="shrink-0 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    Fill Demo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
