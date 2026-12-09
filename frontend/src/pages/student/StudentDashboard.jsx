import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  MapPin,
  Search,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import Header from '../../components/admin/Header';
import Interactive3DNetwork from '../../components/visualizations/Interactive3DNetwork';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getMentorships } from '../../api/mentorshipApi';
import { getReferrals } from '../../api/referralApi';
import { getEvents } from '../../api/eventApi';
import { getAlumni } from '../../api/alumniApi';

export default function StudentDashboard({ onNavigate, onToggleSidebar }) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMentorNode, setSelectedMentorNode] = useState(null);

  const [mentorships, setMentorships] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [events, setEvents] = useState([]);
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [mRes, rRes, eRes, aRes] = await Promise.allSettled([
        getMentorships(),
        getReferrals(),
        getEvents(),
        getAlumni(),
      ]);
      if (mRes.status === 'fulfilled') setMentorships(mRes.value.data?.data || []);
      if (rRes.status === 'fulfilled') setReferrals(rRes.value.data?.data || []);
      if (eRes.status === 'fulfilled') setEvents(eRes.value.data?.data || []);
      if (aRes.status === 'fulfilled') setAlumniList(aRes.value.data?.data || []);
    } catch (err) {
      console.error('Error loading student dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeMentorships = mentorships.filter((m) =>
    ['active', 'accepted'].includes(String(m.status || '').toLowerCase())
  );
  const requestedMentorships = mentorships.filter((m) =>
    ['requested', 'pending'].includes(String(m.status || '').toLowerCase())
  );

  let nextSession = null;
  for (const m of activeMentorships) {
    if (Array.isArray(m.sessions) && m.sessions.length > 0) {
      const now = new Date();
      const upcoming = m.sessions.filter((s) => new Date(s.date) >= now);
      if (upcoming.length > 0) {
        nextSession = {
          ...upcoming[0],
          mentorName: m.alumniId?.name || m.alumni?.name || 'Alumni Fellow',
        };
        break;
      }
    }
  }

  const formatDate = (val) => {
    if (!val) return 'TBD';
    const d = new Date(val);
    return Number.isNaN(d.getTime())
      ? String(val)
      : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const filteredAlumni = alumniList.filter((alm) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (alm.name || '').toLowerCase().includes(q) ||
      (alm.company || '').toLowerCase().includes(q) ||
      (alm.designation || alm.role || '').toLowerCase().includes(q)
    );
  });

  const pathfinderTopology = useMemo(() => {
    const nodes = [
      {
        id: 'student-me',
        label: user?.name || 'My Career Graph',
        type: 'student',
        isCenter: true,
        badge: 'SCHOLAR',
        meta: `${activeMentorships.length} active mentors · ${referrals.length} referral leads`,
      },
    ];
    const edges = [];

    alumniList.slice(0, 7).forEach((alm, idx) => {
      const id = `alm-${alm._id || idx}`;
      nodes.push({
        id,
        label: alm.name || 'Alumni Fellow',
        type: 'alumni',
        badge: alm.company || 'FELLOW',
        meta: `${alm.designation || alm.role || 'Engineer'} · ${alm.company || 'Industry'} · ${
          alm.branch || alm.department || 'Tech'
        }`,
        rawMentor: alm,
      });
      edges.push({ source: 'student-me', target: id });
    });

    events.slice(0, 3).forEach((evt, idx) => {
      const id = `evt-${evt._id || idx}`;
      nodes.push({
        id,
        label: (evt.title || evt.name || 'Campus Event').slice(0, 18),
        type: 'event',
        badge: 'EVENT',
        meta: `${formatDate(evt.date)} · ${evt.venue || evt.location || 'Campus'}`,
        targetTab: 'events',
      });
      edges.push({ source: 'student-me', target: id });
    });

    return { nodes, edges };
  }, [user, activeMentorships.length, referrals.length, alumniList, events]);

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Scholar Career & Mentorship Hub"
        subtitle="Navigate alumni connections in 3D, attend campus workshops, and track job referrals"
        onToggleSidebar={onToggleSidebar}
        onRefresh={loadData}
        isRefreshing={loading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search alumni fellows by company, skill, or name..."
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Active Mentors',
              value: activeMentorships.length,
              icon: Users,
              accent: '#4E9F76',
              tab: 'mentorship',
            },
            {
              label: 'Pending Requests',
              value: requestedMentorships.length,
              icon: BookOpen,
              accent: '#D48C46',
              tab: 'mentorship',
            },
            {
              label: 'Job Referrals',
              value: referrals.length,
              icon: Briefcase,
              accent: '#C9A46B',
              tab: 'referrals',
            },
            {
              label: 'Campus Events',
              value: events.length,
              icon: Calendar,
              accent: '#E2C899',
              tab: 'events',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate?.(item.tab)}
                className="surface-card-interactive p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#827A6E]">
                    {item.label}
                  </div>
                  <div className="font-mono-data text-2xl sm:text-3xl font-semibold text-[#F5EFE6] mt-1">
                    {item.value}
                  </div>
                </div>
                <div
                  className="w-10 h-10 rounded-xl bg-[#1D1A16] border border-[#C9A46B]/25 flex items-center justify-center shrink-0"
                  style={{ color: item.accent }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>

        {loading ? (
          <LoadingSpinner message="Building personalized Three.js career constellation..." />
        ) : (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 space-y-3">
                <Interactive3DNetwork
                  nodes={pathfinderTopology.nodes}
                  edges={pathfinderTopology.edges}
                  title="3D Career & Mentor Pathfinder"
                  subtitle="Click any alumni fellow node to preview or explore directory"
                  height={370}
                  selectedNodeId={selectedMentorNode?.id}
                  onSelectNode={(node) => {
                    if (node.targetTab) onNavigate?.(node.targetTab);
                    else if (node.rawMentor) setSelectedMentorNode(node);
                  }}
                />

                {selectedMentorNode?.rawMentor && (
                  <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-3 border-[#C9A46B]/28">
                    <div>
                      <div className="font-serif-editorial text-lg text-[#F5EFE6]">
                        {selectedMentorNode.rawMentor.name}
                      </div>
                      <p className="text-xs text-[#B8AFA2]">{selectedMentorNode.meta}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('find-alumni')}
                      className="liquid-glass-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      <span>Open Fellow Profile</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#E2C899]" />
                    </button>
                  </div>
                )}
              </div>

              <div className="xl:col-span-5 space-y-5">
                <div className="surface-card p-5 border-[#C9A46B]/30 bg-[#181512]">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A46B]">
                    NEXT MENTORSHIP SESSION
                  </span>
                  {nextSession ? (
                    <div className="mt-2 space-y-2">
                      <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                        {nextSession.topic}
                      </h3>
                      <p className="text-xs text-[#B8AFA2]">
                        With {nextSession.mentorName} · {formatDate(nextSession.date)} at{' '}
                        {nextSession.time || 'Scheduled'}
                      </p>
                      {nextSession.meetingLink && (
                        <a
                          href={nextSession.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold hover:bg-[#316B4E]"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Session Room</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 space-y-3">
                      <p className="text-xs text-[#B8AFA2]">
                        No upcoming 1-on-1 session scheduled yet. Explore fellows to request a review.
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate?.('find-alumni')}
                        className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5 text-[#E2C899]" />
                        <span>Find Alumni Fellows</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                      Upcoming Campus Gatherings
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('events')}
                      className="text-xs font-semibold text-[#C9A46B] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>

                  {events.length === 0 ? (
                    <p className="text-xs text-[#827A6E] py-3">No upcoming events posted.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {events.slice(0, 3).map((evt) => (
                        <button
                          type="button"
                          key={evt._id}
                          onClick={() => onNavigate?.('events')}
                          className="w-full p-3 rounded-xl border border-[#C9A46B]/16 bg-[#181512] hover:border-[#C9A46B]/38 text-left transition-colors cursor-pointer"
                        >
                          <div className="font-serif-editorial text-base text-[#F5EFE6] truncate">
                            {evt.title || evt.name}
                          </div>
                          <div className="font-mono-data text-[11px] text-[#827A6E] mt-1 flex items-center gap-2">
                            <span>{formatDate(evt.date)}</span>
                            <span>·</span>
                            <span className="truncate">{evt.location || evt.venue || 'Campus'}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">
                  Recommended Alumni Fellows
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate?.('find-alumni')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9A46B] hover:underline cursor-pointer"
                >
                  <span>Full Directory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredAlumni.slice(0, 3).map((alm, idx) => (
                  <div key={alm._id || idx} className="surface-card-interactive p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-base font-bold flex items-center justify-center shrink-0">
                          {(alm.name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-serif-editorial text-lg text-[#F5EFE6] truncate">
                            {alm.name}
                          </h3>
                          <p className="text-xs text-[#827A6E] truncate">
                            {alm.designation || alm.role || 'Alumni Fellow'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-[#B8AFA2] mb-4">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-[#C9A46B]" />
                          <span>{alm.company || 'Partner Company'}</span>
                        </div>
                        {alm.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#827A6E]" />
                            <span>{alm.location}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate?.('find-alumni')}
                      className="w-full py-2 rounded-xl border border-[#C9A46B]/25 bg-[#1B1815] hover:bg-[#C9A46B] hover:text-[#0D0C0B] text-xs font-semibold text-[#E2C899] transition-colors cursor-pointer"
                    >
                      Connect &amp; Request
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
