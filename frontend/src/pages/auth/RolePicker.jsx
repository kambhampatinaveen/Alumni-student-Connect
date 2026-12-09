import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react';
import AlumniConnectLogo from '../../components/common/AlumniConnectLogo';

export default function RolePicker({ onSelectRole, onNavigateToSignUp }) {
  const roles = [
    {
      id: 'student',
      title: 'Student Portal',
      subtitle: 'Scholar growth & mentor discovery',
      icon: BookOpen,
      features: [
        'Explore alumni fellows via interactive Three.js 3D graph',
        'Request 1-on-1 guidance and placement reviews',
        'Track internal career referral outcomes',
      ],
    },
    {
      id: 'alumni',
      title: 'Alumni Portal',
      subtitle: 'Mentorship & talent advocacy',
      icon: GraduationCap,
      features: [
        'Accept mentorship requests & host group classes',
        'Publish verified employee referrals',
        'Direct encrypted messaging with scholars',
      ],
    },
    {
      id: 'admin',
      title: 'Administrator Portal',
      subtitle: 'Institutional governance & telemetry',
      icon: ShieldCheck,
      features: [
        '3D cohort analytics & engagement metrics',
        'Full alumni and student directory management',
        'Campus event creation and accreditation exports',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0D0C0B] text-[#F5EFE6] flex flex-col justify-between p-6 sm:p-10">
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between">
        <AlumniConnectLogo showText subtitle="Institutional Role Gateway" />
      </header>

      <main className="max-w-6xl mx-auto w-full py-12">
        <div className="max-w-2xl mb-10">
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A46B]">
            SELECT WORKSPACE
          </span>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl text-[#F5EFE6] mt-2">
            Choose Your Institutional Portal
          </h1>
          <p className="text-sm sm:text-base text-[#B8AFA2] mt-2">
            Every workspace enforces role-based permissions synced with local MongoDB.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div key={role.id} className="surface-card-interactive p-6 flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/30 flex items-center justify-center text-[#C9A46B] mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">{role.title}</h2>
                  <p className="text-xs text-[#827A6E] mt-0.5 mb-5">{role.subtitle}</p>
                  <ul className="space-y-2.5 mb-6">
                    {role.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-[#D5CCC0]">
                        <CheckCircle2 className="w-4 h-4 text-[#C9A46B] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-4 border-t border-[#C9A46B]/14">
                  <button
                    type="button"
                    onClick={() => onSelectRole?.(role.id)}
                    className="liquid-glass-btn w-full py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Sign In</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E2C899]" aria-hidden="true" />
                  </button>
                  {role.id !== 'admin' && onNavigateToSignUp && (
                    <button
                      type="button"
                      onClick={() => onNavigateToSignUp(role.id)}
                      className="w-full py-2 px-4 rounded-xl border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] text-xs font-medium cursor-pointer"
                    >
                      Register as {role.id}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="max-w-6xl mx-auto w-full text-xs text-[#827A6E]">
        Alumni Connect · Institutional Fellowship
      </footer>
    </div>
  );
}
