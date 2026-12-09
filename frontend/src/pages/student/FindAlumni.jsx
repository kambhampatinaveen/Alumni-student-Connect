import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  LayoutGrid,
  MapPin,
  Search,
  Send,
  Star,
  X,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import Interactive3DNetwork from '../../components/visualizations/Interactive3DNetwork';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getAlumni } from '../../api/managementApi';
import { requestMentorship } from '../../api/mentorshipApi';

export default function FindAlumni({ onBack, onToggleSidebar, onNavigateToChat }) {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedCollege, setSelectedCollege] = useState('all');
  const [mentorshipOnly, setMentorshipOnly] = useState(false);

  const [detailsAlumni, setDetailsAlumni] = useState(null);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [requestModal, setRequestModal] = useState(null);
  const [requestNote, setRequestNote] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadAlumni = async () => {
      try {
        setLoading(true);
        const res = await getAlumni();
        const list = res.data?.data || res.data || [];
        setAlumni(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Failed to load alumni directory:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAlumni();
  }, []);

  const filtered = useMemo(() => {
    return alumni.filter((alm) => {
      const sTerm = search.toLowerCase();
      const skills = Array.isArray(alm.skills) ? alm.skills.join(' ') : '';
      const matchesSearch =
        !search ||
        [alm.name, alm.company, alm.role, alm.designation, alm.rollNumber, skills].some((v) =>
          String(v || '').toLowerCase().includes(sTerm)
        );
      const matchesBranch =
        selectedBranch === 'all' ||
        alm.branch === selectedBranch ||
        alm.department === selectedBranch;
      const matchesCollege = selectedCollege === 'all' || alm.college === selectedCollege;
      const matchesMentorship =
        !mentorshipOnly ||
        (alm.availableForMentorship !== false &&
          (alm.availability || '').toLowerCase() !== 'unavailable');

      return matchesSearch && matchesBranch && matchesCollege && matchesMentorship;
    });
  }, [alumni, search, selectedBranch, selectedCollege, mentorshipOnly]);

  const constellationData = useMemo(() => {
    const nodes = [
      {
        id: 'mentor-hub',
        label: 'Fellowship Network',
        type: 'hub',
        isCenter: true,
        badge: `${filtered.length} MATCHES`,
        meta: 'Click any alumni node to open profile & send request',
      },
    ];
    const edges = [];

    filtered.slice(0, 14).forEach((alm, idx) => {
      const id = `alm-${alm._id || idx}`;
      nodes.push({
        id,
        label: alm.name || 'Alumnus',
        type: 'alumni',
        badge: alm.company || alm.branch || 'FELLOW',
        meta: `${alm.designation || alm.role || 'Engineer'} · ${alm.company || 'Partner'}`,
        rawAlumni: alm,
      });
      edges.push({ source: 'mentor-hub', target: id });
    });
    return { nodes, edges };
  }, [filtered]);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!selectedAlumni) return;
    setSubmitting(true);
    setRequestError('');

    try {
      const alumniId =
        selectedAlumni.userId?._id ||
        selectedAlumni.userId ||
        selectedAlumni.id ||
        selectedAlumni._id;
      await requestMentorship({
        alumniId,
        goal:
          requestNote ||
          (requestModal === 'referral'
            ? 'Job Referral & Career Guidance'
            : '1-on-1 Guidance & Placement Advice'),
        domain:
          requestModal === 'referral'
            ? 'Job Referral Inquiry'
            : selectedAlumni.mentorshipDomain ||
              selectedAlumni.branch ||
              selectedAlumni.role ||
              'Engineering',
      });

      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      setSentSuccess(true);
      setTimeout(() => {
        setSentSuccess(false);
        setRequestModal(null);
        setSelectedAlumni(null);
        setRequestNote('');
      }, 1100);
    } catch (err) {
      setRequestError(
        err.response?.data?.error || err.response?.data?.message || 'Unable to submit request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Find Alumni Fellows"
        subtitle="Filter verified fellows by company, branch, skill, or explore in Three.js 3D mode"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, company, skill, roll number..."
              className="w-full h-10 pl-9 pr-8 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-medium text-[#F5EFE6] cursor-pointer"
            >
              <option value="all">All Branches</option>
              <option value="AID">AID</option>
              <option value="CSD">CSD</option>
              <option value="CAI">CAI</option>
              <option value="CSM">CSM</option>
              <option value="Computer Science">Computer Science</option>
              <option value="CSE">CSE</option>
            </select>

            <select
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-medium text-[#F5EFE6] cursor-pointer"
            >
              <option value="all">All Campuses</option>
              <option value="KIET">KIET</option>
              <option value="KIEW">KIEW</option>
              <option value="KIEK">KIEK</option>
            </select>

            <label className="inline-flex items-center gap-2 h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-medium text-[#F5EFE6] cursor-pointer">
              <input
                type="checkbox"
                checked={mentorshipOnly}
                onChange={(e) => setMentorshipOnly(e.target.checked)}
                className="accent-[#C9A46B]"
              />
              <span>Mentors Only</span>
            </label>

            <div className="inline-flex rounded-xl bg-[#1B1815] p-1 border border-[#C9A46B]/20">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === '3d' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2]'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Map</span>
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading verified alumni directory..." />
        ) : viewMode === '3d' ? (
          <Interactive3DNetwork
            nodes={constellationData.nodes}
            edges={constellationData.edges}
            title="3D Alumni Fellowship Constellation"
            subtitle="Click any alumni node to inspect bio, skills, and request mentorship"
            height={480}
            onSelectNode={(node) => {
              if (node.rawAlumni) setDetailsAlumni(node.rawAlumni);
            }}
          />
        ) : filtered.length === 0 ? (
          <div className="surface-card p-12 text-center text-xs text-[#827A6E]">
            No alumni profiles match the selected filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((alm, idx) => (
              <article
                key={alm._id || idx}
                className="surface-card-interactive p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-lg font-bold flex items-center justify-center shrink-0">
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
                    <span className="font-mono-data text-[10px] font-semibold px-2 py-0.5 rounded bg-[#1D1A16] border border-[#C9A46B]/22 text-[#E2C899] shrink-0">
                      {alm.branch || alm.department || 'CSE'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#B8AFA2] mb-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-[#C9A46B] shrink-0" />
                      <span className="font-medium text-[#F5EFE6]">{alm.company || 'Partner Tech'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-[#4E9F76] shrink-0" />
                      <span>
                        {alm.college || 'KIET'} · Batch {alm.batch || alm.graduationYear || 'Alumni'}
                      </span>
                    </div>
                    {alm.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#827A6E] shrink-0" />
                        <span>{alm.location}</span>
                      </div>
                    )}
                  </div>

                  {Array.isArray(alm.skills) && alm.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {alm.skills.slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1B1815] border border-[#C9A46B]/18 text-[11px] font-medium text-[#E2C899]"
                        >
                          <Star className="w-3 h-3 text-[#C9A46B]" />
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#C9A46B]/12">
                  <button
                    type="button"
                    onClick={() => setDetailsAlumni(alm)}
                    className="py-2 px-3 rounded-xl border border-[#C9A46B]/24 bg-[#181512] hover:border-[#C9A46B]/45 text-xs font-medium text-[#F5EFE6] cursor-pointer"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAlumni(alm);
                      setRequestModal('mentorship');
                      setRequestNote('');
                      setRequestError('');
                    }}
                    className="liquid-glass-btn py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Connect
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {detailsAlumni && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-lg w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif-editorial text-2xl text-[#F5EFE6]">{detailsAlumni.name}</h3>
                <p className="text-xs text-[#C9A46B]">
                  {detailsAlumni.designation || detailsAlumni.role} at{' '}
                  {detailsAlumni.company || 'Organization'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsAlumni(null)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#B8AFA2] leading-relaxed">
              {detailsAlumni.bio ||
                detailsAlumni.about ||
                `Verified ${detailsAlumni.branch || 'engineering'} fellow advising scholars on ${
                  detailsAlumni.mentorshipDomain || 'career growth and placement readiness'
                }.`}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailsAlumni;
                  setDetailsAlumni(null);
                  setSelectedAlumni(target);
                  setRequestModal('mentorship');
                }}
                className="liquid-glass-btn flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Request Mentorship
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailsAlumni;
                  setDetailsAlumni(null);
                  setSelectedAlumni(target);
                  setRequestModal('referral');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-[#C9A46B]/28 bg-[#1B1815] hover:border-[#C9A46B] text-[#E2C899] text-xs font-semibold cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Inquire Referral</span>
              </button>
              {onNavigateToChat && (
                <button
                  type="button"
                  onClick={() => {
                    setDetailsAlumni(null);
                    onNavigateToChat();
                  }}
                  className="py-2.5 px-4 rounded-xl border border-[#C9A46B]/22 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                >
                  Open Chat
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {requestModal && selectedAlumni && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-md w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                {requestModal === 'referral' ? 'Referral Inquiry' : 'Request Mentorship'} —{' '}
                {selectedAlumni.name}
              </h3>
              <button
                type="button"
                onClick={() => setRequestModal(null)}
                className="p-1 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sentSuccess ? (
              <div className="p-4 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-[#9FE2BF] text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Request sent to {selectedAlumni.name}!</span>
              </div>
            ) : (
              <form onSubmit={handleSendRequest} className="space-y-4">
                {requestError && (
                  <p className="text-xs text-[#F4B4B4] bg-[#C85A5A]/12 border border-[#C85A5A]/30 p-2.5 rounded-xl">
                    {requestError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1.5">
                    Your Goal / Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    placeholder="Introduce your background, target role, and what guidance you seek..."
                    className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRequestModal(null)}
                    className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 text-[#E2C899]" />
                    <span>{submitting ? 'Sending...' : 'Send Request'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
