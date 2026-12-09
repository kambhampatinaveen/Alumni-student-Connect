import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import AlumniConnectLogo from '../../components/common/AlumniConnectLogo';
import Interactive3DNetwork from '../../components/visualizations/Interactive3DNetwork';

const ROLE_CONFIG = {
  student: {
    id: 'student',
    label: 'Student',
    icon: BookOpen,
    subtitle: 'Connect with alumni fellows, join clinics, and track internal job referrals.',
    quickDemo: { email: 'arjun.singh@kiet.edu', credential: '1234', label: 'Arjun Singh (Student)' },
  },
  alumni: {
    id: 'alumni',
    label: 'Alumni',
    icon: GraduationCap,
    subtitle: 'Guide scholars through mentorship tracks, group classes, and career referrals.',
    quickDemo: { email: 'rahul.sharma@kiet.edu', credential: '1234', label: 'Rahul Sharma (Alumni)' },
  },
  admin: {
    id: 'admin',
    label: 'Administrator',
    icon: ShieldCheck,
    subtitle: 'Oversee institutional cohorts, telemetry insights, and campus symposia.',
    quickDemo: { email: 'kietgroup@gmail.com', credential: 'kiet123', label: 'Campus Admin' },
  },
};

export default function SignIn({
  initialRole = 'student',
  onNavigateToSignUp,
  onNavigateHome,
  onLoginSuccess,
}) {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState(
    ROLE_CONFIG[initialRole] ? initialRole : 'student'
  );
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (initialRole && ROLE_CONFIG[initialRole]) {
      setSelectedRole(initialRole);
    }
  }, [initialRole]);

  const authPreviewGraph = useMemo(() => {
    const nodes = [
      {
        id: 'portal',
        label: `${ROLE_CONFIG[selectedRole].label} Access`,
        type: 'hub',
        isCenter: true,
        badge: 'AUTH',
      },
      { id: 'rbac', label: 'Role Security', type: 'department', badge: 'JWT' },
      { id: 'mentors', label: 'Mentorship', type: 'alumni', badge: '1:1' },
      { id: 'referrals', label: 'Referrals', type: 'company', badge: 'CAREER' },
      { id: 'events', label: 'Symposia', type: 'event', badge: 'CAMPUS' },
    ];
    const edges = [
      { source: 'portal', target: 'rbac' },
      { source: 'portal', target: 'mentors' },
      { source: 'portal', target: 'referrals' },
      { source: 'portal', target: 'events' },
      { source: 'mentors', target: 'referrals' },
    ];
    return { nodes, edges };
  }, [selectedRole]);

  const roleInfo = ROLE_CONFIG[selectedRole];
  const RoleIcon = roleInfo.icon;

  const handleRoleSwitch = (roleKey) => {
    setSelectedRole(roleKey);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(form.email.trim(), form.password, selectedRole);
      onLoginSuccess?.();
    } catch (err) {
      setError(err?.message || 'Invalid credentials for the selected portal.');
      setShake(true);
      setTimeout(() => setShake(false), 550);
    } finally {
      setLoading(false);
    }
  };

  const fillQuickDemo = () => {
    setForm({
      email: roleInfo.quickDemo.email,
      password: roleInfo.quickDemo.credential,
    });
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#0D0C0B] text-[#F5EFE6] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Dark Panel */}
      <aside className="lg:col-span-5 bg-[#12100E] p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#C9A46B]/16">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <AlumniConnectLogo showText subtitle="Portal Gateway" />
            {onNavigateHome && (
              <button
                type="button"
                onClick={onNavigateHome}
                className="liquid-glass-secondary inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-full cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#C9A46B]" aria-hidden="true" />
                <span>Home</span>
              </button>
            )}
          </div>

          <div className="pt-2 space-y-2 animate-fade-rise delay-0">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A46B]">
              {roleInfo.label} Fellowship
            </span>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl leading-tight text-[#F5EFE6]">
              Welcome Back to the Network.
            </h1>
            <p className="text-sm text-[#B8AFA2] leading-relaxed max-w-md">{roleInfo.subtitle}</p>
          </div>
        </div>

        <div className="my-6 hidden sm:block animate-fade-rise delay-200">
          <Interactive3DNetwork
            nodes={authPreviewGraph.nodes}
            edges={authPreviewGraph.edges}
            title="Portal Role Constellation"
            subtitle="Three.js live role permissions"
            height={250}
            showTableToggle={false}
          />
        </div>

        <div className="pt-4 border-t border-[#C9A46B]/14 flex items-center justify-between text-xs text-[#827A6E]">
          <span>JWT Role Authentication</span>
          <span>alumni_connect · encrypted</span>
        </div>
      </aside>

      {/* Right Sign-In Form Surface */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#0D0C0B]">
        <div
          className={`animate-fade-rise delay-200 w-full max-w-md surface-card p-6 sm:p-8 ${
            shake ? 'animate-[shake_0.5s_ease-in-out]' : ''
          }`}
        >
          {/* Role Switcher */}
          <div className="mb-6">
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#827A6E] mb-2">
              Select Member Role
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0D0C0B] border border-[#C9A46B]/18">
              {Object.values(ROLE_CONFIG).map((item) => {
                const Icon = item.icon;
                const active = selectedRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleRoleSwitch(item.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C9A46B] text-[#0D0C0B] font-semibold'
                        : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.id === 'admin' ? 'Admin' : item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-11 h-11 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/30 flex items-center justify-center text-[#C9A46B] shrink-0">
              <RoleIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">
                Sign in as {roleInfo.label}
              </h2>
              <p className="text-xs text-[#827A6E]">Enter your institutional credentials</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/35 flex items-start gap-2.5 text-xs text-[#F4B4B4]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="signin-email"
                className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, email: e.target.value }));
                    if (error) setError('');
                  }}
                  placeholder={roleInfo.quickDemo.email}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none focus:ring-2 focus:ring-[#C9A46B]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signin-password"
                className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
              >
                Password / PIN
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, password: e.target.value }));
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none focus:ring-2 focus:ring-[#C9A46B]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#827A6E] hover:text-[#F5EFE6] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="liquid-glass-btn w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : `Enter ${roleInfo.label} Portal`}</span>
              {!loading && <ArrowRight className="w-4 h-4 text-[#E2C899]" aria-hidden="true" />}
            </button>
          </form>

          {/* Seeded Credential Helper */}
          <div className="mt-5 p-3 rounded-xl bg-[#0D0C0B] border border-[#C9A46B]/16 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#827A6E]">
                Verified Demo Access
              </div>
              <div className="text-xs text-[#D5CCC0] truncate font-medium">
                {roleInfo.quickDemo.label}
              </div>
            </div>
            <button
              type="button"
              onClick={fillQuickDemo}
              className="px-3 py-1.5 rounded-lg bg-[#1B1815] border border-[#C9A46B]/30 hover:border-[#C9A46B] text-xs font-semibold text-[#E2C899] shrink-0 cursor-pointer"
            >
              Auto-Fill
            </button>
          </div>

          {selectedRole !== 'admin' && (
            <p className="mt-6 text-center text-xs text-[#827A6E]">
              New to the fellowship?{' '}
              <button
                type="button"
                onClick={() => onNavigateToSignUp?.(selectedRole)}
                className="font-semibold text-[#E2C899] hover:underline cursor-pointer"
              >
                Register as {roleInfo.label}
              </button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
