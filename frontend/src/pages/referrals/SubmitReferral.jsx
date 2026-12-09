import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Link as LinkIcon,
  XCircle,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import { submitReferral } from '../../api/referralApi';

export default function SubmitReferral({ onBack, onToggleSidebar }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    company: '',
    role: '',
    applicationLink: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleGoBack = () => {
    if (onBack) onBack();
    else navigate('/referrals');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.company.trim()) return setError('Please enter the hiring company or organization.');
    if (!form.role.trim()) return setError('Please enter the job title or position.');
    if (!form.applicationLink.trim()) return setError('Please enter an application URL.');

    try {
      const url = new URL(form.applicationLink.trim());
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      return setError('Please enter a valid HTTP or HTTPS career link.');
    }

    try {
      setSubmitting(true);
      await submitReferral({
        company: form.company.trim(),
        role: form.role.trim(),
        jobTitle: form.role.trim(),
        applicationLink: form.applicationLink.trim(),
      });

      setMessage('Job referral published to the scholar board.');
      setForm({ company: '', role: '', applicationLink: '' });
      setTimeout(() => handleGoBack(), 1000);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Could not submit referral. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Submit Job Referral"
        subtitle="Share open engineering, product, or internship roles with campus candidates"
        onBack={handleGoBack}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
        <button
          type="button"
          onClick={handleGoBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8AFA2] hover:text-[#E2C899] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Referrals Board</span>
        </button>

        <div className="surface-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 border-b border-[#C9A46B]/14 pb-4">
            <div className="w-10 h-10 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/28 text-[#C9A46B] flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">New Opportunity</h2>
              <p className="text-xs text-[#827A6E]">
                Verified alumni attribution helps scholars apply with confidence
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/30 text-xs font-medium text-[#F4B4B4] flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="ref-company"
                className="block text-xs font-medium text-[#B8AFA2] mb-1.5"
              >
                Hiring Company *
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="ref-company"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Google, Microsoft, Atlassian"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ref-role" className="block text-xs font-medium text-[#B8AFA2] mb-1.5">
                Role / Position Title *
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="ref-role"
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. Software Engineer I (2026 Grad)"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ref-link" className="block text-xs font-medium text-[#B8AFA2] mb-1.5">
                Direct Application URL *
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-[#827A6E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="ref-link"
                  required
                  type="url"
                  value={form.applicationLink}
                  onChange={(e) => setForm({ ...form, applicationLink: e.target.value })}
                  placeholder="https://careers.company.com/jobs/12345"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleGoBack}
                className="px-4 py-2.5 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="liquid-glass-btn px-6 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Publishing...' : 'Publish Referral'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
