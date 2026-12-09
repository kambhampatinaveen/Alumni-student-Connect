import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  PlusCircle,
  Search,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorAlert from '../../components/ui/ErrorAlert';
import { DatePicker, formatYYYYMMDD } from '../../components/ui/calendar';
import RequestMentorshipButton from '../../components/mentorship/RequestMentorshipButton';
import { useAuth } from '../../lib/auth';
import { addMentorshipSession, getMentorships, updateMentorship } from '../../api/mentorshipApi';
import { createMentorClass, getMentorClasses } from '../../api/mentorClassApi';

const STATUS_STYLE = {
  requested: 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30',
  pending: 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30',
  active: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
  accepted: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
  completed: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
  rejected: 'bg-[#C85A5A]/15 text-[#EE8D8D] border-[#C85A5A]/30',
};

function formatDisplayDate(val) {
  if (!val) return '';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleDateString();
}

export default function MyMentorships({ onBack, onToggleSidebar }) {
  const { user, role } = useAuth();
  const activeRole = role || user?.role || 'student';

  const [mainTab, setMainTab] = useState('1on1');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);

  const [mentorClasses, setMentorClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classSaving, setClassSaving] = useState(false);
  const [classModalError, setClassModalError] = useState('');
  const [classForm, setClassForm] = useState({
    title: '',
    description: '',
    date: formatYYYYMMDD(),
    time: '10:00 AM',
    meetingLink: '',
    targetType: 'all',
    selectedStudents: [],
  });

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionSaving, setSessionSaving] = useState(false);
  const [sessionError, setSessionError] = useState('');
  const [sessionForm, setSessionForm] = useState({
    date: formatYYYYMMDD(),
    time: '10:00 AM',
    topic: '',
    notes: '',
    meetingLink: '',
  });

  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [completeSaving, setCompleteSaving] = useState(false);

  async function loadMentorships() {
    try {
      setLoading(true);
      setError('');
      const r = await getMentorships();
      const fetched = r.data?.data || [];
      setItems(fetched);
      setSelectedCard((prev) => {
        if (!prev) return null;
        const prevId = prev.id || prev._id;
        return fetched.find((m) => (m.id || m._id) === prevId) || null;
      });
    } catch (e) {
      setError(e.response?.data?.error || 'Could not load mentorships.');
    } finally {
      setLoading(false);
    }
  }

  async function loadMentorClasses() {
    try {
      setClassesLoading(true);
      const r = await getMentorClasses();
      setMentorClasses(r.data?.data || []);
    } catch {
      // ignore empty classes
    } finally {
      setClassesLoading(false);
    }
  }

  useEffect(() => {
    loadMentorships();
    loadMentorClasses();
  }, []);

  async function changeStatus(id, status) {
    try {
      await updateMentorship(id, { status });
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      await loadMentorships();
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to update mentorship status.');
    }
  }

  const handleSaveSession = async (e) => {
    e.preventDefault();
    setSessionError('');
    if (!sessionForm.topic.trim()) return setSessionError('Session topic is required.');
    if (sessionForm.date < formatYYYYMMDD()) {
      return setSessionError('Meeting date cannot be in the past.');
    }
    try {
      const u = new URL(sessionForm.meetingLink.trim());
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error();
    } catch {
      return setSessionError('Please enter a valid HTTP or HTTPS meeting URL.');
    }

    try {
      setSessionSaving(true);
      await addMentorshipSession(selectedCard.id || selectedCard._id, sessionForm);
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      setSessionModalOpen(false);
      await loadMentorships();
    } catch (err) {
      setSessionError(err.response?.data?.error || 'Failed to log session.');
    } finally {
      setSessionSaving(false);
    }
  };

  const handleCompleteMentorship = async (e) => {
    e.preventDefault();
    try {
      setCompleteSaving(true);
      await updateMentorship(selectedCard.id || selectedCard._id, {
        status: 'completed',
        feedback: feedbackText,
      });
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      setCompleteModalOpen(false);
      await loadMentorships();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete mentorship.');
    } finally {
      setCompleteSaving(false);
    }
  };

  const acceptedMentees = items
    .filter((m) => ['active', 'accepted'].includes(String(m.status || '').toLowerCase()))
    .map((m) => ({
      id: m.studentId?._id || m.studentId?.id || m.studentId,
      name: m.studentId?.name || 'Scholar',
      department: m.studentId?.department || '',
    }))
    .filter((v, i, a) => v.id && a.findIndex((t) => t.id === v.id) === i);

  const handleSaveMentorClass = async (e) => {
    e.preventDefault();
    setClassModalError('');
    if (!classForm.title.trim()) return setClassModalError('Class title is required.');
    try {
      const u = new URL(classForm.meetingLink.trim());
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error();
    } catch {
      return setClassModalError('Enter a valid HTTP/HTTPS meeting link.');
    }

    const targetStudentIds =
      classForm.targetType === 'all'
        ? acceptedMentees.map((s) => s.id)
        : classForm.selectedStudents;
    const targetStudentNames = acceptedMentees
      .filter((s) => targetStudentIds.includes(s.id))
      .map((s) => s.name);

    if (classForm.targetType === 'select' && targetStudentIds.length === 0) {
      return setClassModalError('Select at least one scholar.');
    }

    try {
      setClassSaving(true);
      await createMentorClass({
        title: classForm.title.trim(),
        description: classForm.description.trim(),
        date: classForm.date,
        time: classForm.time,
        meetingLink: classForm.meetingLink.trim(),
        targetType: classForm.targetType,
        studentIds: targetStudentIds,
        studentNames: targetStudentNames,
      });
      setClassModalOpen(false);
      await loadMentorClasses();
    } catch (err) {
      setClassModalError(err.response?.data?.error || 'Could not schedule mentor class.');
    } finally {
      setClassSaving(false);
    }
  };

  const filteredItems = items.filter((m) => {
    const st = String(m.status || 'requested').toLowerCase();
    const tabMatch =
      activeTab === 'all' ||
      st === activeTab ||
      (activeTab === 'active' && st === 'accepted') ||
      (activeTab === 'requested' && st === 'pending');

    const q = searchTerm.toLowerCase();
    const searchMatch =
      !q ||
      [m.domain, m.goal, m.studentId?.name, m.alumniId?.name, m.alumni?.name].some((v) =>
        String(v || '').toLowerCase().includes(q)
      );
    return tabMatch && searchMatch;
  });

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Mentorships & Group Classes"
        subtitle="Manage 1-on-1 guidance tracks, log session notes, and host group clinics"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
        onRefresh={() => {
          loadMentorships();
          loadMentorClasses();
        }}
        isRefreshing={loading || classesLoading}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-[#151311] p-1 border border-[#C9A46B]/18">
            <button
              type="button"
              onClick={() => {
                setMainTab('1on1');
                setSelectedCard(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                mainTab === '1on1'
                  ? 'bg-[#C9A46B] text-[#0D0C0B]'
                  : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>1-on-1 Mentorships ({items.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMainTab('classes')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                mainTab === 'classes'
                  ? 'bg-[#C9A46B] text-[#0D0C0B]'
                  : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Mentor Classes ({mentorClasses.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeRole === 'student' && (
              <RequestMentorshipButton onSuccess={() => loadMentorships()} />
            )}
            {activeRole === 'alumni' && (
              <button
                type="button"
                onClick={() => {
                  setClassForm({
                    title: '',
                    description: '',
                    date: formatYYYYMMDD(),
                    time: '10:00 AM',
                    meetingLink: '',
                    targetType: 'all',
                    selectedStudents: [],
                  });
                  setClassModalError('');
                  setClassModalOpen(true);
                }}
                className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#E2C899]" />
                <span>Schedule Class</span>
              </button>
            )}
          </div>
        </div>

        {mainTab === '1on1' ? (
          selectedCard ? (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8AFA2] hover:text-[#E2C899] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to all mentorships</span>
              </button>

              <div className="surface-card p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C9A46B]/14 pb-4">
                  <div>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                        STATUS_STYLE[String(selectedCard.status).toLowerCase()] ||
                        STATUS_STYLE.requested
                      }`}
                    >
                      {selectedCard.status}
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[#F5EFE6] mt-2">
                      {activeRole === 'alumni'
                        ? selectedCard.studentId?.name || 'Scholar Mentee'
                        : selectedCard.alumniId?.name || selectedCard.alumni?.name || 'Alumni Fellow'}
                    </h2>
                    <p className="text-xs text-[#827A6E] mt-0.5">
                      Track: <strong className="text-[#E2C899]">{selectedCard.domain || 'Engineering'}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activeRole !== 'admin' &&
                      ['active', 'accepted'].includes(String(selectedCard.status).toLowerCase()) && (
                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'chat' }))
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C9A46B]/24 bg-[#181512] hover:border-[#C9A46B]/45 text-xs font-semibold text-[#F5EFE6] cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#C9A46B]" />
                          <span>Open Chat</span>
                        </button>
                      )}

                    {activeRole === 'alumni' &&
                      ['active', 'accepted'].includes(String(selectedCard.status).toLowerCase()) && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setSessionForm({
                                date: formatYYYYMMDD(),
                                time: '10:00 AM',
                                topic: '',
                                notes: '',
                                meetingLink: '',
                              });
                              setSessionError('');
                              setSessionModalOpen(true);
                            }}
                            className="liquid-glass-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                          >
                            <PlusCircle className="w-3.5 h-3.5 text-[#E2C899]" />
                            <span>Log Session</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackText(selectedCard.feedback || '');
                              setCompleteModalOpen(true);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
                          >
                            Mark Completed
                          </button>
                        </>
                      )}
                  </div>
                </div>

                <div className="bg-[#11100E] p-4 rounded-xl border border-[#C9A46B]/16 text-xs text-[#D5CCC0]">
                  <strong className="text-[10px] uppercase tracking-widest text-[#C9A46B] block mb-1">
                    Mentorship Objective
                  </strong>
                  {selectedCard.goal || 'Career mentoring and placement readiness.'}
                </div>

                <div className="space-y-3">
                  <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                    Scheduled &amp; Completed Sessions ({selectedCard.sessions?.length || 0})
                  </h3>

                  {!selectedCard.sessions || selectedCard.sessions.length === 0 ? (
                    <p className="text-xs text-[#827A6E] p-4 rounded-xl border border-dashed border-[#C9A46B]/18 text-center">
                      No mentorship sessions logged yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedCard.sessions.map((s, idx) => (
                        <div
                          key={s._id || idx}
                          className="p-4 rounded-xl border border-[#C9A46B]/18 bg-[#181512] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="font-serif-editorial text-lg text-[#F5EFE6]">
                              {s.topic}
                            </div>
                            <div className="font-mono-data text-[11px] text-[#827A6E] flex items-center gap-3">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-[#C9A46B]" /> {formatDisplayDate(s.date)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#C9A46B]" /> {s.time || 'Scheduled'}
                              </span>
                            </div>
                            {s.notes && <p className="text-xs text-[#B8AFA2] pt-1">{s.notes}</p>}
                          </div>

                          {s.meetingLink && (
                            <a
                              href={s.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold shrink-0"
                            >
                              <Video className="w-3.5 h-3.5" />
                              <span>Join Meeting</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'requested', 'active', 'completed', 'rejected'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setActiveTab(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        activeTab === st
                          ? 'bg-[#C9A46B] text-[#0D0C0B]'
                          : 'bg-[#1B1815] text-[#B8AFA2] hover:text-[#F5EFE6]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter by name or domain..."
                    className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:outline-none"
                  />
                </div>
              </div>

              {loading ? (
                <LoadingSpinner message="Loading mentorship tracks..." />
              ) : error ? (
                <ErrorAlert message={error} onRetry={loadMentorships} />
              ) : filteredItems.length === 0 ? (
                <div className="surface-card p-12 text-center text-xs text-[#827A6E]">
                  No mentorship records match this view.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredItems.map((m) => {
                    const id = m._id || m.id;
                    const st = String(m.status || 'requested').toLowerCase();
                    const isPending = ['requested', 'pending'].includes(st);
                    const peerName =
                      activeRole === 'alumni'
                        ? m.studentId?.name || 'Scholar'
                        : m.alumniId?.name || m.alumni?.name || 'Alumni Fellow';

                    return (
                      <div
                        key={id}
                        className="surface-card-interactive p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div>
                              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                                {peerName}
                              </h3>
                              <span className="text-xs font-medium text-[#C9A46B]">
                                {m.domain || 'Mentorship'}
                              </span>
                            </div>
                            <span
                              className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                                STATUS_STYLE[st] || STATUS_STYLE.requested
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>

                          <p className="text-xs text-[#B8AFA2] line-clamp-2 mb-3">
                            {m.goal || 'Career mentoring session track.'}
                          </p>

                          <div className="font-mono-data text-[11px] text-[#827A6E]">
                            {m.sessions?.length || 0} sessions logged
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#C9A46B]/12">
                          <button
                            type="button"
                            onClick={() => setSelectedCard(m)}
                            className="px-3.5 py-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] hover:border-[#C9A46B]/45 text-xs font-medium text-[#F5EFE6] cursor-pointer"
                          >
                            Open Workspace
                          </button>

                          {activeRole === 'alumni' && isPending && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => changeStatus(id, 'active')}
                                className="p-1.5 rounded-lg bg-[#3C7F5D] text-[#F5EFE6] cursor-pointer"
                                title="Accept"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => changeStatus(id, 'rejected')}
                                className="p-1.5 rounded-lg bg-[#C85A5A]/15 border border-[#C85A5A]/30 text-[#EE8D8D] cursor-pointer"
                                title="Decline"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {classesLoading ? (
              <div className="col-span-full">
                <LoadingSpinner message="Loading group mentor classes..." />
              </div>
            ) : mentorClasses.length === 0 ? (
              <div className="col-span-full surface-card p-12 text-center text-xs text-[#827A6E]">
                No mentor classes scheduled yet.
              </div>
            ) : (
              mentorClasses.map((mc) => (
                <div key={mc._id} className="surface-card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/25">
                      Mentor Class · {mc.alumniName || mc.createdBy?.name || 'Fellow'}
                    </span>
                    <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">{mc.title}</h3>
                    {mc.description && (
                      <p className="text-xs text-[#B8AFA2] line-clamp-2">{mc.description}</p>
                    )}
                    <div className="font-mono-data text-[11px] text-[#827A6E] pt-1">
                      {formatDisplayDate(mc.date)} · {mc.time}
                    </div>
                  </div>

                  {mc.meetingLink && (
                    <a
                      href={mc.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Class Room</span>
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {sessionModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-md w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9A46B]/14 pb-3">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Log Mentorship Session</h3>
              <button
                type="button"
                onClick={() => setSessionModalOpen(false)}
                className="p-1 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sessionError && (
              <p className="text-xs font-medium text-[#F4B4B4] bg-[#C85A5A]/12 border border-[#C85A5A]/30 p-2.5 rounded-xl">
                {sessionError}
              </p>
            )}

            <form onSubmit={handleSaveSession} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Topic *</label>
                <input
                  required
                  value={sessionForm.topic}
                  onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })}
                  placeholder="Resume Audit & DSA Strategy"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Date *</label>
                  <DatePicker
                    value={sessionForm.date}
                    onChange={(d) => setSessionForm({ ...sessionForm, date: d })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Time *</label>
                  <input
                    value={sessionForm.time}
                    onChange={(e) => setSessionForm({ ...sessionForm, time: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Meeting Link *
                </label>
                <input
                  type="url"
                  required
                  value={sessionForm.meetingLink}
                  onChange={(e) => setSessionForm({ ...sessionForm, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={sessionForm.notes}
                  onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })}
                  className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSessionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sessionSaving}
                  className="liquid-glass-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {sessionSaving ? 'Saving...' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {completeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-md w-full p-6 border-[#C9A46B]/30 space-y-4">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
              Complete Mentorship Track
            </h3>
            <form onSubmit={handleCompleteMentorship} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Closing Feedback
                </label>
                <textarea
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share constructive guidance notes for the scholar..."
                  className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={completeSaving}
                  className="px-4 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
                >
                  {completeSaving ? 'Completing...' : 'Complete Track'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {classModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-lg w-full p-6 border-[#C9A46B]/30 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9A46B]/14 pb-3">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">
                Schedule Group Mentor Class
              </h3>
              <button
                type="button"
                onClick={() => setClassModalOpen(false)}
                className="p-1 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {classModalError && (
              <p className="text-xs font-medium text-[#F4B4B4] bg-[#C85A5A]/12 border border-[#C85A5A]/30 p-2.5 rounded-xl">
                {classModalError}
              </p>
            )}

            <form onSubmit={handleSaveMentorClass} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Class Title *
                </label>
                <input
                  required
                  value={classForm.title}
                  onChange={(e) => setClassForm({ ...classForm, title: e.target.value })}
                  placeholder="Mock Technical Interview Workshop"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Date</label>
                  <DatePicker
                    value={classForm.date}
                    onChange={(d) => setClassForm({ ...classForm, date: d })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Time</label>
                  <input
                    value={classForm.time}
                    onChange={(e) => setClassForm({ ...classForm, time: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Meeting Link *
                </label>
                <input
                  type="url"
                  required
                  value={classForm.meetingLink}
                  onChange={(e) => setClassForm({ ...classForm, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Target Audience
                </label>
                <select
                  value={classForm.targetType}
                  onChange={(e) => setClassForm({ ...classForm, targetType: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                >
                  <option value="all">All Accepted Mentees ({acceptedMentees.length})</option>
                  <option value="select">Choose Specific Scholars</option>
                </select>
              </div>

              {classForm.targetType === 'select' && (
                <div className="max-h-36 overflow-y-auto border border-[#C9A46B]/18 bg-[#12100E] rounded-xl p-2 space-y-1">
                  {acceptedMentees.map((st) => {
                    const checked = classForm.selectedStudents.includes(st.id);
                    return (
                      <label
                        key={st.id}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#1B1815] text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setClassForm((prev) => ({
                              ...prev,
                              selectedStudents: checked
                                ? prev.selectedStudents.filter((x) => x !== st.id)
                                : [...prev.selectedStudents, st.id],
                            }))
                          }
                          className="accent-[#C9A46B]"
                        />
                        <span className="font-medium text-[#F5EFE6]">{st.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={classForm.description}
                  onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
                  className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClassModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={classSaving}
                  className="liquid-glass-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {classSaving ? 'Scheduling...' : 'Publish Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
