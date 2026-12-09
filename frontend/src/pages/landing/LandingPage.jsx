import React from 'react';
import { ArrowRight } from 'lucide-react';
import AlumniConnectLogo from '../../components/common/AlumniConnectLogo';

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4';

export default function LandingPage({ onNavigateToSignIn, onNavigateToSignUp }) {
  return (
    <div className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#0D0C0B] text-[#F5EFE6] flex flex-col justify-between">
      {/* Fullscreen Looping Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden="true"
      >
        <source src={VIDEO_SRC} type="video/mp4" />
      </video>

      {/* Subtle Uniform Charcoal Scrim for Legibility */}
      <div className="absolute inset-0 bg-[#0D0C0B]/62 pointer-events-none" aria-hidden="true" />

      {/* Minimal Glassmorphic Navigation */}
      <header className="relative z-10 glass-nav">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="focus:outline-none">
            <AlumniConnectLogo showText subtitle="Institutional Network" />
          </a>

          <nav
            aria-label="Primary landing navigation"
            className="hidden md:flex items-center gap-8 text-xs font-medium tracking-[0.14em] uppercase text-[#B8AFA2]"
          >
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('student')}
              className="hover:text-[#E2C899] transition-colors cursor-pointer"
            >
              Scholars
            </button>
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('alumni')}
              className="hover:text-[#E2C899] transition-colors cursor-pointer"
            >
              Alumni Fellows
            </button>
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('admin')}
              className="hover:text-[#E2C899] transition-colors cursor-pointer"
            >
              Governance
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('student')}
              className="liquid-glass-secondary px-4 py-2 rounded-full text-xs font-medium tracking-wide cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigateToSignUp?.('student')}
              className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold tracking-wide cursor-pointer"
            >
              <span>Join Network</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Centered Editorial Hero */}
      <main
        id="top"
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="max-w-4xl mx-auto">
          <div className="animate-fade-rise delay-0 inline-flex items-center px-4 py-1.5 rounded-full border border-[#C9A46B]/30 bg-[#151311]/55 backdrop-blur-md text-[11px] font-medium uppercase tracking-[0.24em] text-[#E2C899]">
            Mentorship · Referrals · Campus Symposia
          </div>

          <h1 className="animate-fade-rise delay-200 font-serif-editorial text-5xl sm:text-7xl lg:text-[84px] leading-[0.98] text-[#F5EFE6] mt-6">
            Where Legacy <span className="italic text-[#C9A46B]">Illuminates</span> Ambition.
          </h1>

          <p className="animate-fade-rise delay-200 text-sm sm:text-base lg:text-lg text-[#D5CCC0] max-w-2xl mx-auto mt-6 leading-relaxed font-normal">
            A dedicated institutional fellowship uniting graduates, current scholars, and academic
            leadership in structured 1-on-1 mentorship, verified career referrals, and shared
            campus dialogue.
          </p>

          <div className="animate-fade-rise delay-400 mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('student')}
              className="liquid-glass-btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              <span>Enter Member Portal</span>
              <ArrowRight className="w-4 h-4 text-[#E2C899]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateToSignUp?.('student')}
              className="liquid-glass-secondary px-7 py-3.5 rounded-full text-sm font-medium cursor-pointer"
            >
              Request Membership
            </button>
          </div>
        </div>
      </main>

      {/* Minimal Architectural Footer Bar */}
      <footer className="relative z-10 border-t border-[#C9A46B]/14 bg-[#0D0C0B]/55 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] tracking-[0.12em] uppercase text-[#B8AFA2]">
          <span>Alumni Connect · Institutional Fellowship</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('student')}
              className="hover:text-[#E2C899] transition-colors cursor-pointer"
            >
              Student Access
            </button>
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('alumni')}
              className="hover:text-[#E2C899] transition-colors cursor-pointer"
            >
              Alumni Access
            </button>
            <button
              type="button"
              onClick={() => onNavigateToSignIn?.('admin')}
              className="hover:text-[#E2C899] transition-colors cursor-pointer"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
