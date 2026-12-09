import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  Plus,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import Header from '../../components/admin/Header';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorAlert from '../../components/ui/ErrorAlert';
import Telemetry3DPrism from '../../components/visualizations/Telemetry3DPrism';
import { getReferrals, updateReferral } from '../../api/referralApi';

const PIPELINE_STATUSES = ['Posted', 'Applied', 'Interviewing', 'Hired', 'Rejected'];

const STATUS_STYLE = {
  posted: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
  applied: 'bg-[#1D1A16] text-[#F5EFE6] border-[#C9A46B]/25',
  interviewing: 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30',
  hired: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
  rejected: 'bg-[#C85A5A]/15 text-[#EE8D8D] border-[#C85A5A]/30',
};

export default function MyReferrals({ onBack, onToggleSidebar, onNavigate }) {
  const { user, role } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedReferral, setSelectedReferral] = useState(null);
  const [copiedMessage, setCopiedMessage] = useState('');

  async function load() {
    try {
      setLoading(true);
      setError('');
      const r = await getReferrals();
      setItems(r.data?.data || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load referrals.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleStatusUpdate(id, newStatus) {
    try {
      setUpdatingId(id);
      await updateReferral(id, { status: newStatus });
      setItems((prev) =>
        prev.map((r) => (r._id === id || r.id === id ? { ...r, status: newStatus } : r))
      );
      if (selectedReferral && (selectedReferral._id === id || selectedReferral.id === id)) {
        setSelectedReferral((prev) => ({ ...prev, status: newStatus }));
      }
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  }

  const handleCopyLink = async (link) => {
    if (!link) return;
    try {
      await navigator.clipboard?.writeText(link);
    } catch {
      // ignore
    }
    setCopiedMessage('Application link copied to clipboard.');
    setTimeout(() => setCopiedMessage(''), 2500);
  };

  const filteredItems = items.filter((r) => {
    if (activeTab === 'all') return true;
    return String(r.status || 'Posted').toLowerCase() === activeTab.toLowerCase();
  });

  const pipelinePrism = useMemo(() => {
    return PIPELINE_STATUSES.map((st) => ({
      key: st.toLowerCase(),
      label: st,
      value: items.filter((r) => String(r.status || 'Posted').toLowerCase() === st.toLowerCase())
        .length,
    }));
  }, [items]);

  const activeRole = role || user?.role || 'student';

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Job Referrals Pipeline"
        subtitle="Track open alumni job referrals, interview stages, and placement outcomes"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
        onRefresh={load}
        isRefreshing={loading}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {copiedMessage && (
          <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{copiedMessage}</span>
          </div>
        )}

        <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', ...PIPELINE_STATUSES].map((tab) => {
              const key = tab.toLowerCase();
              const active = activeTab === key;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C9A46B] text-[#0D0C0B]'
                      : 'bg-[#1B1815] text-[#B8AFA2] hover:text-[#F5EFE6]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {activeRole === 'alumni' &&
            (onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate('submit-referral')}
                className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#E2C899]" />
                <span>Post Referral</span>
              </button>
            ) : (
              <Link
                to="/referrals/submit"
                className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
              >
                <Plus className="w-4 h-4 text-[#E2C899]" />
                <span>Post Referral</span>
              </Link>
            ))}
        </div>

        {loading ? (
          <LoadingSpinner message="Loading live referrals board..." />
        ) : error ? (
          <ErrorAlert message={error} onRetry={load} />
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-4">
              <Telemetry3DPrism
                data={pipelinePrism}
                title="3D Referral Funnel"
                subtitle="Click a stage prism to filter referrals"
                valueLabel="Referrals"
                selectedKey={activeTab !== 'all' ? activeTab : null}
                onSelectBar={(bar) => setActiveTab(String(bar.key).toLowerCase())}
                height={310}
              />
            </div>

            <div className="xl:col-span-8">
              {filteredItems.length === 0 ? (
                <div className="surface-card p-10 text-center text-xs text-[#827A6E]">
                  No referrals match the selected status filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredItems.map((ref) => {
                    const id = ref._id || ref.id;
                    const statusStr = String(ref.status || 'Posted');
                    const statusStyle =
                      STATUS_STYLE[statusStr.toLowerCase()] || STATUS_STYLE.posted;

                    return (
                      <div
                        key={id}
                        className="surface-card-interactive p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="min-w-0">
                              <h3 className="font-serif-editorial text-xl text-[#F5EFE6] truncate">
                                {ref.jobTitle || ref.role}
                              </h3>
                              <div className="flex items-center gap-1.5 text-xs font-medium text-[#C9A46B] mt-0.5">
                                <Building2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{ref.company}</span>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border shrink-0 ${statusStyle}`}
                            >
                              {statusStr}
                            </span>
                          </div>

                          <div className="space-y-1 text-xs text-[#B8AFA2]">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-[#827A6E] shrink-0" />
                              <span>
                                Referred by {ref.alumniId?.name || ref.alumniName || 'Alumni Fellow'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 font-mono-data text-[11px] text-[#827A6E]">
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {ref.createdAt ? new Date(ref.createdAt).toLocaleDateString() : 'Active'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#C9A46B]/12">
                          <button
                            type="button"
                            onClick={() => setSelectedReferral(ref)}
                            className="px-3 py-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] hover:border-[#C9A46B]/45 text-xs font-medium text-[#F5EFE6] cursor-pointer"
                          >
                            Details
                          </button>

                          <div className="flex items-center gap-1.5">
                            {ref.applicationLink && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleCopyLink(ref.applicationLink)}
                                  title="Copy Link"
                                  className="p-1.5 rounded-lg border border-[#C9A46B]/22 hover:border-[#C9A46B]/45 text-[#B8AFA2] cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <a
                                  href={ref.applicationLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3C7F5D] hover:bg-[#316B4E] text-[#F5EFE6] text-xs font-semibold"
                                >
                                  <span>Apply</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {selectedReferral && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-md w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif-editorial text-2xl text-[#F5EFE6]">
                  {selectedReferral.jobTitle || selectedReferral.role}
                </h3>
                <p className="text-xs text-[#C9A46B] font-semibold">{selectedReferral.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReferral(null)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedReferral.notes && (
              <p className="text-xs text-[#B8AFA2] bg-[#11100E] p-3 rounded-xl border border-[#C9A46B]/16">
                {selectedReferral.notes}
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-[#B8AFA2] mb-1.5">
                Update Application Status
              </label>
              <select
                disabled={updatingId === (selectedReferral._id || selectedReferral.id)}
                value={selectedReferral.status || 'Posted'}
                onChange={(e) =>
                  handleStatusUpdate(selectedReferral._id || selectedReferral.id, e.target.value)
                }
                className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-semibold text-[#F5EFE6]"
              >
                {PIPELINE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#C9A46B]/14">
              {selectedReferral.applicationLink && (
                <a
                  href={selectedReferral.applicationLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Open Career Portal</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedReferral(null)}
                className="liquid-glass-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
