import { useState, type FormEvent } from 'react';
import type { RegisterStudentInput } from '../../controller/useAuthController';

type AuthMode = 'login' | 'register';
type QuickRole = 'guidance' | 'student' | 'admin';

interface AuthPageProps {
  authMessage: string;
  onClearMessage: () => void;
  onLogin: (email: string, password: string) => boolean;
  onRegisterStudent: (input: RegisterStudentInput) => boolean;
}

export default function AuthPage({ authMessage, onClearMessage, onLogin, onRegisterStudent }: AuthPageProps) {
  const campusHeroImage = new URL('../../../image/home_picture.jpg', import.meta.url).href;
  const [mode, setMode] = useState<AuthMode>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const switchMode = (next: AuthMode) => {
    onClearMessage();
    setMode(next);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    onClearMessage();
    if (onLogin(loginEmail, loginPassword)) setLoginPassword('');
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    onClearMessage();
    if (onRegisterStudent({ name: regName, email: regEmail, password: regPassword })) {
      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setMode('login');
    }
  };

  const quickCredentials: Record<QuickRole, { email: string; password: string; label: string }> = {
    guidance: { email: 'guidance@gmail.com', password: 'guidance123', label: 'Guidance' },
    student: { email: 'student@gmail.com', password: 'student', label: 'Student' },
    admin: { email: 'admin@gmail.com', password: 'admin123', label: 'Admin' },
  };

  const quickLogin = (role: QuickRole) => {
    const creds = quickCredentials[role];
    setMode('login');
    setLoginEmail(creds.email);
    setLoginPassword(creds.password);
    onClearMessage();
    onLogin(creds.email, creds.password);
  };

  return (
    <div className="relative min-h-svh overflow-hidden bg-red-950">
      <img
        src={campusHeroImage}
        alt="School campus"
        className="absolute inset-0 h-full w-full object-cover"
        loading="eager"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-red-950/68 via-red-900/62 to-rose-900/58" aria-hidden />
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-red-300/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-rose-300/20 blur-3xl" aria-hidden />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-6xl flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-red-100/90">SBRS</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl">
            Student Behavior Report System
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-red-50/90">
            One secure sign-in for every role. New accounts: <span className="font-semibold text-white">student registration only</span>.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-stretch">
          <aside className="flex flex-col justify-between rounded-3xl border border-white/20 bg-white/20 p-8 shadow-2xl shadow-black/20 ring-1 ring-white/20 backdrop-blur-xl">
            <div>
              <h2 className="text-lg font-semibold text-white">Role access</h2>
              <ul className="mt-6 space-y-3 text-left text-sm text-red-50/90">
                <li><strong className="text-white">Admin</strong> — full control and governance</li>
                <li><strong className="text-white">Guidance</strong> — case management and interventions</li>
                <li><strong className="text-white">Student</strong> — own submissions, profile, and feedback view</li>
              </ul>
            </div>
            <div className="mt-8 rounded-2xl border border-white/25 bg-black/15 p-4 text-left text-xs text-red-50/85">
              <p className="font-semibold text-white">Demo credentials</p>
              <p className="mt-2 font-mono text-[11px] leading-relaxed">
                guidance@gmail.com · guidance123
                <br />
                admin@gmail.com · admin123
                <br />
                student@gmail.com · student
              </p>
            </div>
          </aside>

          <div className="rounded-3xl border border-white/20 bg-white/24 p-1.5 shadow-2xl shadow-black/20 ring-1 ring-white/20 backdrop-blur-xl">
            <div className="flex rounded-[1.25rem] bg-black/10 p-1">
              <button type="button" onClick={() => switchMode('login')} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${mode === 'login' ? 'bg-white text-red-900 shadow-md shadow-red-900/10' : 'text-white/75 hover:text-white'}`}>Sign in</button>
              <button type="button" onClick={() => switchMode('register')} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${mode === 'register' ? 'bg-white text-red-900 shadow-md shadow-red-900/10' : 'text-white/75 hover:text-white'}`}>Student register</button>
            </div>

            <div className="p-6 sm:p-8">
              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label htmlFor="login-email" className="block text-sm font-medium text-white">Email</label>
                    <input id="login-email" type="email" autoComplete="username" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/35 bg-white/90 px-4 py-3 text-red-950 shadow-inner shadow-black/5 outline-none ring-red-400/40 transition placeholder:text-red-900/35 focus:border-red-300 focus:ring-2" placeholder="you@school.edu" required />
                  </div>
                  <div>
                    <label htmlFor="login-password" className="block text-sm font-medium text-white">Password</label>
                    <input id="login-password" type="password" autoComplete="current-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/35 bg-white/90 px-4 py-3 text-red-950 shadow-inner shadow-black/5 outline-none ring-red-400/40 transition placeholder:text-red-900/35 focus:border-red-300 focus:ring-2" placeholder="••••••••" required />
                  </div>
                  <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition hover:from-red-500 hover:to-rose-500">Enter dashboard</button>
                  <div className="rounded-xl border border-white/20 bg-white/25 p-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white">Quick role redirect</p>
                    <div className="flex flex-wrap gap-2">
                      {(['guidance', 'student', 'admin'] as QuickRole[]).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => quickLogin(role)}
                          className="rounded-lg border border-white/35 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-white"
                        >
                          {quickCredentials[role].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-5">
                  <p className="text-sm text-red-50/90">Creates a <strong className="text-white">student</strong> account only.</p>
                  <div>
                    <label htmlFor="reg-name" className="block text-sm font-medium text-white">Full name</label>
                    <input id="reg-name" type="text" value={regName} onChange={(e) => setRegName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/35 bg-white/90 px-4 py-3 text-red-950 shadow-inner shadow-black/5 outline-none ring-red-400/40 transition focus:border-red-300 focus:ring-2" required />
                  </div>
                  <div>
                    <label htmlFor="reg-email" className="block text-sm font-medium text-white">Email</label>
                    <input id="reg-email" type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/35 bg-white/90 px-4 py-3 text-red-950 shadow-inner shadow-black/5 outline-none ring-red-400/40 transition focus:border-red-300 focus:ring-2" required />
                  </div>
                  <div>
                    <label htmlFor="reg-password" className="block text-sm font-medium text-white">Password</label>
                    <input id="reg-password" type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/35 bg-white/90 px-4 py-3 text-red-950 shadow-inner shadow-black/5 outline-none ring-red-400/40 transition focus:border-red-300 focus:ring-2" required />
                  </div>
                  <button type="submit" className="w-full rounded-xl border border-white/40 bg-white/90 py-3.5 text-sm font-semibold text-red-800 shadow-sm transition hover:bg-white">Register student</button>
                </form>
              )}

              {authMessage ? (
                <p className={`mt-5 rounded-xl border px-4 py-3 text-center text-sm ${authMessage.includes('registered') || authMessage.includes('sign in') ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}`} role="status">
                  {authMessage}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
