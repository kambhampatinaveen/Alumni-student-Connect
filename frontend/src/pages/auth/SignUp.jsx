import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { sanitizePhoneInput, validatePhoneNumber } from '../../lib/validation';
import AlumniConnectLogo from '../../components/common/AlumniConnectLogo';

const SIGNUP_ROLES = {
  student: {
    id: 'student',
    title: 'Scholar Account',
    icon: BookOpen,
    description: 'Discover alumni mentors, attend workshops, and track career referrals.',
  },
  alumni: {
    id: 'alumni',
    title: 'Alumni Fellow',
    icon: GraduationCap,
    description: 'Mentor emerging talent, lead classes, and publish verified referrals.',
  },
};

export default function SignUp({
  initialRole = 'student',
  onNavigateToSignIn,
  onNavigateHome,
  onSignUpSuccess,
}) {
  const { register } = useAuth();
  const [selectedRole, setSelectedRole] = useState(
    initialRole === 'alumni' ? 'alumni' : 'student'
  );
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (initialRole === 'alumni' || initialRole === 'student') {
      setSelectedRole(initialRole);
    }
  }, [initialRole]);

  const roleMeta = SIGNUP_ROLES[selectedRole];
  const RoleIcon = roleMeta.icon;

  const validate = () => {
    if (!form.name.trim()) return 'Full name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please provide a valid email address.';
    }
    const phoneErr = validatePhoneNumber(form.phone);
    if (phoneErr) return phoneErr;
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);
    setError('');
    try {
      await register(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
        {
          phone: form.phone.trim(),
          role: selectedRole,
        },
        false
      );
      setSuccess(true);
      setTimeout(() => {
        if (onNavigateToSignIn) onNavigateToSignIn(selectedRole);
        else onSignUpSuccess?.();
      }, 950);
    } catch (errObj) {
      setError(errObj?.message || 'Registration failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0C0B] text-[#F5EFE6] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Obsidian Panel */}
      <aside className="lg:col-span-5 bg-[#12100E] p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#C9A46B]/16">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <AlumniConnectLogo showText subtitle="Membership Request" />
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

          <div className="pt-4 space-y-2 animate-fade-rise delay-0">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A46B]">
              {roleMeta.title}
            </span>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl leading-tight text-[#F5EFE6]">
              Begin Your Institutional Fellowship.
            </h1>
            <p className="text-sm text-[#B8AFA2] leading-relaxed max-w-md">
              {roleMeta.description}
            </p>
          </div>
        </div>

        <div className="my-6 space-y-3 animate-fade-rise delay-200">
          {[
            'Unified directory linked across campus departments & cohorts',
            'Role-scoped mentorship tracks, direct messaging, and workshops',
            'Verified JWT authentication persisted to local MongoDB',
          ].map((bullet) => (
            <div
              key={bullet}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-[#181512] border border-[#C9A46B]/16 text-xs text-[#D5CCC0]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#C9A46B] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{bullet}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#C9A46B]/14 flex items-center justify-between text-xs text-[#827A6E]">
          <span>Encrypted Onboarding</span>
          <span>Student &amp; Alumni Portal</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="animate-fade-rise delay-200 w-full max-w-lg surface-card p-6 sm:p-8">
          <div className="mb-6">
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#827A6E] mb-2">
              Register Membership As
            </span>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(SIGNUP_ROLES).map((item) => {
                const Icon = item.icon;
                const active = selectedRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedRole(item.id);
                      setError('');
                    }}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1D1A16] border-[#C9A46B] text-[#F5EFE6]'
                        : 'bg-[#12100E] border-[#C9A46B]/18 text-[#B8AFA2] hover:border-[#C9A46B]/40'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#C9A46B] text-[#0D0C0B]'
                          : 'bg-[#1D1A17] text-[#C9A46B]'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold">{item.title}</div>
                      <div className="text-[11px] text-[#827A6E] capitalize">{item.id} portal</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/30 flex items-center justify-center text-[#C9A46B] shrink-0">
              <RoleIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">
                Create {roleMeta.title}
              </h2>
              <p className="text-xs text-[#827A6E]">Credentials are synced directly to MongoDB</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/35 flex items-start gap-2.5 text-xs text-[#F4B4B4]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-4 p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 flex items-start gap-2.5 text-xs text-[#9FE2BF]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Account created! Redirecting to Sign In...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, name: e.target.value }));
                    if (error) setError('');
                  }}
                  placeholder="Enter your full name"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="signup-email"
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
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, email: e.target.value }));
                      if (error) setError('');
                    }}
                    placeholder="name@kiet.edu"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-phone"
                  className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, phone: sanitizePhoneInput(e.target.value) }));
                      if (error) setError('');
                    }}
                    placeholder="10-digit mobile"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, password: e.target.value }));
                      if (error) setError('');
                    }}
                    placeholder="Min. 6 characters"
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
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

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-confirm"
                    name="confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, confirm: e.target.value }));
                      if (error) setError('');
                    }}
                    placeholder="Repeat password"
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#827A6E] hover:text-[#F5EFE6] p-1 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="liquid-glass-btn w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <span>{loading ? 'Creating Membership...' : 'Create Institutional Account'}</span>
              {!loading && <ArrowRight className="w-4 h-4 text-[#E2C899]" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#827A6E]">
            Already registered?{' '}
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.(selectedRole)}
              className="font-semibold text-[#E2C899] hover:underline cursor-pointer"
            >
              Sign In instead
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
