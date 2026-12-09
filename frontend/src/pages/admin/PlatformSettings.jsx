import React, { useState } from 'react';
import { CheckCircle2, Globe, Save, ShieldCheck } from 'lucide-react';
import Header from '../../components/admin/Header';

export default function PlatformSettings({ onBack, onToggleSidebar }) {
  const [saved, setSaved] = useState(false);
  const [config, setConfig] = useState(() => {
    try {
      const stored = localStorage.getItem('alumniconnect_platform_settings');
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore storage errors
    }
    return {
      academicYear: '2025-2026',
      portalName: 'Alumni Connect Institutional Network',
      allowStudentDirectMessaging: true,
      requireApprovalForReferrals: true,
      autoVerifyInstitutionalEmails: true,
      emailNotificationDigest: 'daily',
      enableEndowmentDrives: true,
    };
  });

  const handleToggle = (key) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleSave = () => {
    try {
      localStorage.setItem('alumniconnect_platform_settings', JSON.stringify(config));
    } catch {
      // ignore
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Platform & Governance Settings"
        subtitle="Configure institutional rules, communication policies, and portal preferences"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">Governance Controls</h2>
          <button
            type="button"
            onClick={handleSave}
            className="liquid-glass-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#E2C899]" />
            <span>Save Changes</span>
          </button>
        </div>

        {saved && (
          <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-[#9FE2BF] text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Platform configuration saved.</span>
          </div>
        )}

        <div className="surface-card p-6 space-y-5">
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6] flex items-center gap-2 border-b border-[#C9A46B]/14 pb-3">
            <Globe className="w-4 h-4 text-[#C9A46B]" />
            <span>Institution &amp; Academic Calendar</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                Active Academic Year
              </label>
              <input
                type="text"
                value={config.academicYear}
                onChange={(e) => setConfig({ ...config, academicYear: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-mono-data text-[#F5EFE6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Portal Title</label>
              <input
                type="text"
                value={config.portalName}
                onChange={(e) => setConfig({ ...config, portalName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
              />
            </div>
          </div>
        </div>

        <div className="surface-card p-6 space-y-3">
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6] flex items-center gap-2 border-b border-[#C9A46B]/14 pb-3">
            <ShieldCheck className="w-4 h-4 text-[#4E9F76]" />
            <span>Access &amp; Communication Policies</span>
          </h3>

          {[
            {
              key: 'allowStudentDirectMessaging',
              label: 'Enable Real-Time Direct Messaging inside Active Mentorships',
            },
            {
              key: 'requireApprovalForReferrals',
              label: 'Require Verified Alumni Attribution on Job Referrals',
            },
            {
              key: 'autoVerifyInstitutionalEmails',
              label: 'Auto-Verify Institutional Campus Email Domains',
            },
            {
              key: 'enableEndowmentDrives',
              label: 'Display Alumni Contributions & Endowment Tracking',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#C9A46B]/16 bg-[#181512] hover:border-[#C9A46B]/35 cursor-pointer"
            >
              <span className="text-xs font-medium text-[#D5CCC0]">{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(config[item.key])}
                onChange={() => handleToggle(item.key)}
                className="w-4 h-4 accent-[#C9A46B] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </main>
    </div>
  );
}
