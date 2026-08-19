import { useState } from 'react';

const ROLES = [
  {
    id: 'student',
    label: 'Student',
    icon: '🎓',
    idLabel: 'Student ID',
    placeholder: 'e.g. 101001',
    hint: 'Enter your 6-digit Student ID',
    defaultPassword: 'student123',
    regex: /^\d{6}$/,
    color: 'from-emerald-400 to-teal-500',
    borderColor: 'border-emerald-500/30',
    activeGlow: 'shadow-emerald-500/20',
    demoUsers: [
      { name: 'Rahul Sharma', id: '101001', detail: 'Class 1 • Teacher: Ananya', pw: 'student123' },
      { name: 'Arjun Patel', id: '102006', detail: 'Class 2 • Teacher: Vijay', pw: 'student123' },
      { name: 'Priya Singh', id: '103005', detail: 'Class 3 • Teacher: Ananya', pw: 'student123' },
      { name: 'Rohan Gupta', id: '104010', detail: 'Class 4 • Teacher: Vijay', pw: 'student123' },
      { name: 'Aanya Desai', id: '105012', detail: 'Class 5 • Teacher: Ananya', pw: 'student123' },
      { name: 'Kabir Mehta', id: '106014', detail: 'Class 6 • Teacher: Vijay', pw: 'student123' },
    ],
  },
  {
    id: 'parent',
    label: 'Parent',
    icon: '💙',
    idLabel: 'Parent ID',
    placeholder: 'e.g. 101001P',
    hint: "Child's 6-digit Student ID + 'P'",
    defaultPassword: 'parent123',
    regex: /^\d{6}[pP]$/,
    color: 'from-sky-400 to-blue-500',
    borderColor: 'border-sky-500/30',
    activeGlow: 'shadow-sky-500/20',
    demoUsers: [
      { name: 'Neha Sharma', id: '101001P', detail: "Rahul's Parent (Class 1)", pw: 'parent123' },
      { name: 'Ramesh Patel', id: '102006P', detail: "Arjun's Parent (Class 2)", pw: 'parent123' },
      { name: 'Sunita Singh', id: '103005P', detail: "Priya's Parent (Class 3)", pw: 'parent123' },
      { name: 'Pooja Gupta', id: '104010P', detail: "Rohan's Parent (Class 4)", pw: 'parent123' },
      { name: 'Sanjay Desai', id: '105012P', detail: "Aanya's Parent (Class 5)", pw: 'parent123' },
      { name: 'Meera Mehta', id: '106014P', detail: "Kabir's Parent (Class 6)", pw: 'parent123' },
    ],
  },
  {
    id: 'teacher',
    label: 'Teacher',
    icon: '📋',
    idLabel: 'Teacher ID',
    placeholder: 'e.g. 50001',
    hint: 'Enter your 5-digit Teacher ID',
    defaultPassword: 'teacher123',
    regex: /^\d{5}$/,
    color: 'from-amber-400 to-orange-500',
    borderColor: 'border-amber-500/30',
    activeGlow: 'shadow-amber-500/20',
    demoUsers: [
      { name: 'Ananya Verma', id: '50001', detail: 'Teaches Class 1, 3, 5 (1 student each)', pw: 'teacher123' },
      { name: 'Vijay Kumar', id: '50002', detail: 'Teaches Class 2, 4, 6 (1 student each)', pw: 'teacher123' },
    ],
  },
  {
    id: 'principal',
    label: 'Principal',
    icon: '📊',
    idLabel: 'Principal ID',
    placeholder: 'e.g. 1001',
    hint: 'Enter your 4-digit Principal ID',
    defaultPassword: 'admin123',
    regex: /^\d{4}$/,
    color: 'from-purple-400 to-violet-500',
    borderColor: 'border-purple-500/30',
    activeGlow: 'shadow-purple-500/20',
    demoUsers: [
      { name: 'Mr. Rao', id: '1001', detail: 'Principal / Headmaster • All Classes', pw: 'admin123' },
    ],
  },
];

export default function LoginPage({ onLoginSuccess }) {
  const [selectedRole, setSelectedRole] = useState('student');
  const [loginId, setLoginId]           = useState('');
  const [password, setPassword]         = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]               = useState('');
  const [isLoading, setIsLoading]       = useState(false);

  const currentRoleConfig = ROLES.find((r) => r.id === selectedRole) || ROLES[0];
  const trimmedId = loginId.trim();
  const isValidFormat = trimmedId ? currentRoleConfig.regex.test(trimmedId) : false;

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setLoginId('');
    setPassword('');
    setError('');
  };

  const handleLogin = async (idToUse, pwToUse) => {
    const targetId = (idToUse ?? loginId).trim();
    const targetPw = (pwToUse ?? password).trim();

    if (!targetId) {
      setError(`Please enter your ${currentRoleConfig.idLabel}.`);
      return;
    }

    if (!currentRoleConfig.regex.test(targetId)) {
      setError(`Invalid format: ${currentRoleConfig.hint}.`);
      return;
    }

    if (!targetPw) {
      setError('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login_id: targetId,
          role: selectedRole,
          password: targetPw,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        onLoginSuccess(data.user);
      } else {
        setError(data.error || 'Authentication failed. Please check your credentials.');
      }
    } catch {
      setError('Unable to connect to the backend server. Please make sure Django is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoClick = (demo) => {
    setLoginId(demo.id);
    setPassword(demo.pw);
    setError('');
    handleLogin(demo.id, demo.pw);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6"
      style={{ background: 'radial-gradient(ellipse at top, #0d1b35 0%, #060b18 70%)' }}
    >
      {/* Background ambient lighting effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-xl relative z-10 space-y-6 animate-slide-up">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              School AI Secure Portal
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white font-display">
            Sign In to <span className="gradient-text">School AI</span>
          </h1>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Choose your role, enter your ID and password to access attendance, timetables, and assistant features.
          </p>
        </div>

        {/* Login Card */}
        <div className="glass p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-2xl space-y-6">
          {/* Role Switcher Tabs */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2.5">
              Select Your Role
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {ROLES.map((role) => {
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleSelect(role.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all duration-200 ${
                      isSelected
                        ? `bg-white/10 ${role.borderColor} text-white shadow-lg ${role.activeGlow}`
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                    }`}
                  >
                    <span className="text-2xl mb-1">{role.icon}</span>
                    <span className="text-xs font-semibold">{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Inputs */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
            className="space-y-4"
          >
            {/* ID Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-300">
                  {currentRoleConfig.idLabel}
                </label>
                <span className="text-[11px] text-slate-400 font-mono">
                  {currentRoleConfig.hint}
                </span>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => {
                    setLoginId(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={currentRoleConfig.placeholder}
                  className={`w-full px-4 py-3.5 rounded-2xl bg-white/5 border text-white placeholder-slate-500 font-mono tracking-wider focus:outline-none transition-all duration-200 ${
                    trimmedId
                      ? isValidFormat
                        ? 'border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/30'
                        : 'border-amber-500/60 focus:ring-2 focus:ring-amber-500/30'
                      : 'border-white/10 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30'
                  }`}
                  disabled={isLoading}
                  autoFocus
                />

                {/* Validation status badge inside input */}
                {trimmedId && (
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                    {isValidFormat ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        ✓ Format Valid
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Checking format…
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-300">
                  Password
                </label>
                <span className="text-[11px] text-slate-400">
                  Demo password: <code className="text-sky-300 font-mono bg-white/5 px-1.5 py-0.5 rounded">{currentRoleConfig.defaultPassword}</code>
                </span>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter password"
                  className="w-full px-4 py-3.5 pr-11 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 transition-all"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1"
                  tabIndex={-1}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-shake">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !trimmedId}
              className={`w-full py-3.5 rounded-2xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                isLoading || !trimmedId
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                  : 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/25 hover:opacity-95 active:scale-[0.99]'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating…</span>
                </>
              ) : (
                <>
                  <span>Sign In as {currentRoleConfig.label}</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          {/* Quick-Fill Demo Accounts */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Quick Demo Logins (Auto-fills ID & Password)
              </span>
              <span className="text-[11px] text-sky-400/80">1-Click Sign In</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentRoleConfig.demoUsers.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleQuickDemoClick(demo)}
                  className="text-left p-3 rounded-2xl bg-white/[0.04] border border-white/5 hover:bg-white/[0.08] hover:border-white/15 transition-all group flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-white group-hover:text-sky-300 transition-colors">
                      {demo.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {demo.detail}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 group-hover:text-white transition-colors">
                    ↳
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ID Rules Summary Helper */}
        <div className="glass p-4 rounded-2xl border border-white/5 text-slate-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm">💡</span>
            <span>ID Formats:</span>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="px-2 py-0.5 rounded-lg bg-white/5">Student: <b>6 digits</b></span>
            <span className="px-2 py-0.5 rounded-lg bg-white/5">Parent: <b>6 digits + P</b></span>
            <span className="px-2 py-0.5 rounded-lg bg-white/5">Teacher: <b>5 digits</b></span>
            <span className="px-2 py-0.5 rounded-lg bg-white/5">Principal: <b>4 digits</b></span>
          </div>
        </div>
      </div>
    </div>
  );
}
