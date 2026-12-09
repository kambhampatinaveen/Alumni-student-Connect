import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  MessageSquare,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import Header from '../../components/admin/Header';
import Interactive3DNetwork from '../../components/visualizations/Interactive3DNetwork';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getMentorships, updateMentorship } from '../../api/mentorshipApi';
import { getReferrals } from '../../api/referralApi';

export default function AlumniDashboard({ onNavigate, onToggleSidebar }) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [mentorships, setMentorships] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFeedback, setActionFeedback] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [mRes, rRes] = await Promise.allSettled([getMentorships(), getReferrals()]);
      if (mRes.status === 'fulfilled') setMentorships(mRes.value.data?.data || []);
      if (rRes.status === 'fulfilled') setReferrals(rRes.value.data?.data || []);
    } catch (e) {
      console.error('Error loading alumni dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (id, newStatus) => {
    try {
      setActionFeedback('');
      await updateMentorship(id, { status: newStatus });
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      await loadData();
      if (newStatus === 'active') onNavigate?.('mentorship');
    } catch (err) {
      setActionFeedback(
        err.response?.data?.error || err.response?.data?.message || 'Failed to update request.'
      );
    }
  };

  const activeMentees = mentorships.filter((m) =>
    ['active', 'accepted'].includes(String(m.status || '').toLowerCase())
  );
  const pendingRequests = mentorships.filter((m) =>
    ['requested', 'pending'].includes(String(m.status || '').toLowerCase())
  );

  const userId = user?.id || user?._id;
  const postedReferrals = referrals.filter((r) => {
    const refAlumniId = r.alumniId?._id || r.alumniId?.id || r.alumniId;
    return String(refAlumniId) === String(userId) || (r.alumniEmail && r.alumniEmail === user?.email);
  });

  const totalSessionsLogged = mentorships.reduce((acc, m) => acc + (m.sessions?.length || 0), 0);

  const filteredRequests = pendingRequests.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (r.studentId?.name || '').toLowerCase().includes(q) ||
      (r.domain || '').toLowerCase().includes(q) ||
      (r.goal || '').toLowerCase().includes(q)
    );
  });

  const impactTopology = useMemo(() => {
    const nodes = [
      {
        id: 'alumni-me',
        label: user?.name || 'Fellow Hub',
        type: 'alumni',
        isCenter: true,
        badge: 'FELLOW',
        meta: `${user?.company || 'Verified Alumnus'} · ${activeMentees.length} active scholars`,
      },
    ];
    const edges = [];

    mentorships.slice(0, 7).forEach((m, idx) => {
      const mId = `m-${m._id || idx}`;
      const status = String(m.status || 'requested').toLowerCase();
      nodes.push({
        id: mId,
        label: m.studentId?.name || `Scholar ${idx + 1}`,
        type: status === 'active' || status === 'accepted' ? 'student' : 'event',
        badge: status.toUpperCase(),
        meta: `${m.domain || 'Career Guidance'} · ${m.sessions?.length || 0} sessions`,
        targetTab: 'mentorship',
      });
      edges.push({ source: 'alumni-me', target: mId });
    });

    postedReferrals.slice(0, 4).forEach((r, idx) => {
      const rId = `ref-${r._id || idx}`;
      nodes.push({
        id: rId,
        label: `${r.company || 'Referral'}`,
        type: 'company',
        badge: r.status || 'OPEN',
        meta: `${r.jobTitle || r.role || 'Software Role'}`,
        targetTab: 'referrals',
      });
      edges.push({ source: 'alumni-me', target: rId });
    });

    return { nodes, edges };
  }, [user, mentorships, activeMentees.length, postedReferrals]);

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Alumni Fellow Workspace"
        subtitle="Review mentorship requests, host guidance classes, and advocate referrals"
        onToggleSidebar={onToggleSidebar}
        onRefresh={loadData}
        isRefreshing={loading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search scholar requests, domains, or goals..."
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Active Scholars',
              value: activeMentees.length,
              icon: Users,
              accent: '#C9A46B',
              action: () => onNavigate?.('mentorship'),
            },
            {
              label: 'Pending Requests',
              value: pendingRequests.length,
              icon: UserCheck,
              accent: '#D48C46',
              action: () => onNavigate?.('mentorship'),
            },
            {
              label: 'Sessions Logged',
              value: totalSessionsLogged,
              icon: BookOpen,
              accent: '#4E9F76',
              action: () => onNavigate?.('mentorship'),
            },
            {
              label: 'Referrals Shared',
              value: postedReferrals.length,
              icon: Briefcase,
              accent: '#E2C899',
              action: () => onNavigate?.('referrals'),
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <button
                key={stat.label}
                type="button"
                onClick={stat.action}
                className="surface-card-interactive p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#827A6E]">
                    {stat.label}
                  </div>
                  <div className="font-mono-data text-2xl sm:text-3xl font-semibold text-[#F5EFE6] mt-1">
                    {stat.value}
                  </div>
                </div>
                <div
                  className="w-10 h-10 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/25 flex items-center justify-center shrink-0"
                  style={{ color: stat.accent }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>

        {actionFeedback && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/30 text-xs font-medium text-[#F4B4B4] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionFeedback}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner message="Loading mentorship & referral workspace..." />
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5">
              <Interactive3DNetwork
                nodes={impactTopology.nodes}
                edges={impactTopology.edges}
                title="3D Mentorship & Referral Orbit"
                subtitle="Click any connected scholar or referral node to inspect"
                height={370}
                onSelectNode={(node) => {
                  if (node.targetTab) onNavigate?.(node.targetTab);
                }}
              />
            </div>

            <div className="xl:col-span-7 space-y-5">
              <div className="surface-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">
                      Pending Mentorship Requests
                    </h2>
                    <p className="text-xs text-[#827A6E]">
                      Accepting creates a direct messaging workspace with the scholar
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate?.('mentorship')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9A46B] hover:underline cursor-pointer"
                  >
                    <span>All mentorships</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#12100E] border border-dashed border-[#C9A46B]/18 text-center text-xs text-[#827A6E]">
                    No pending mentorship requests right now.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredRequests.map((req) => (
                      <div
                        key={req._id}
                        className="p-4 rounded-xl bg-[#191613] border border-[#C9A46B]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-serif-editorial text-lg text-[#F5EFE6]">
                              {req.studentId?.name || 'Scholar Applicant'}
                            </span>
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/25">
                              {req.domain || 'Mentorship'}
                            </span>
                          </div>
                          <p className="text-xs text-[#B8AFA2] line-clamp-2">
                            {req.goal || 'Looking for guidance on placement preparation and skills.'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAction(req._id, 'active')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3C7F5D] hover:bg-[#316B4E] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(req._id, 'rejected')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C85A5A]/35 bg-[#C85A5A]/12 hover:bg-[#C85A5A]/22 text-[#EE8D8D] text-xs font-semibold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate?.('submit-referral')}
                  className="surface-card-interactive p-4 text-left cursor-pointer"
                >
                  <Briefcase className="w-5 h-5 text-[#C9A46B] mb-2" />
                  <div className="font-serif-editorial text-lg text-[#F5EFE6]">Post Referral</div>
                  <div className="text-xs text-[#827A6E] mt-0.5">Refer scholars to open roles</div>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate?.('chat')}
                  className="surface-card-interactive p-4 text-left cursor-pointer"
                >
                  <MessageSquare className="w-5 h-5 text-[#4E9F76] mb-2" />
                  <div className="font-serif-editorial text-lg text-[#F5EFE6]">Scholar Chat</div>
                  <div className="text-xs text-[#827A6E] mt-0.5">Reply to active mentees</div>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate?.('alumni-profile')}
                  className="surface-card-interactive p-4 text-left cursor-pointer"
                >
                  <UserCheck className="w-5 h-5 text-[#E2C899] mb-2" />
                  <div className="font-serif-editorial text-lg text-[#F5EFE6]">Availability</div>
                  <div className="text-xs text-[#827A6E] mt-0.5">Update bio, skills &amp; tracks</div>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
