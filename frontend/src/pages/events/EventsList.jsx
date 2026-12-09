import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  PlusCircle,
  Search,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import Header from '../../components/admin/Header';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { DatePicker } from '../../components/ui/calendar';
import { useAuth } from '../../lib/auth';
import { createEvent, deleteEvent, getEvents, participate } from '../../api/eventApi';
import { getEventStatus, isUserEventCreator, isUserRegistered } from '../../lib/eventUtils';

const STATUS_BADGE = {
  UPCOMING: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
  ONGOING: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
  COMPLETED: 'bg-[#24201C] text-[#827A6E] border-[#C9A46B]/18',
};

export default function EventsList({ onBack, onToggleSidebar }) {
  const { user, role } = useAuth();
  const activeRole = role || user?.role || 'student';

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [eventToRegister, setEventToRegister] = useState(null);
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState(null);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState('10:00');
  const [form, setForm] = useState({
    name: '',
    type: 'Technical Workshop',
    mode: 'Online',
    location: '',
    meetingLink: '',
    description: '',
  });

  async function fetchEvents() {
    try {
      setLoading(true);
      const res = await getEvents();
      setEvents(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  const upcomingCount = events.filter((ev) => getEventStatus(ev) === 'UPCOMING').length;
  const ongoingCount = events.filter((ev) => getEventStatus(ev) === 'ONGOING').length;
  const completedCount = events.filter((ev) => getEventStatus(ev) === 'COMPLETED').length;
  const registeredCount = events.filter((ev) => isUserRegistered(ev, user)).length;

  const filterOptions = [
    { key: 'all', label: `All (${events.length})` },
    { key: 'upcoming', label: `Upcoming (${upcomingCount})` },
    { key: 'ongoing', label: `Ongoing (${ongoingCount})` },
    { key: 'completed', label: `Completed (${completedCount})` },
    { key: 'registered', label: `Registered (${registeredCount})` },
  ];

  const filteredEvents = events.filter((ev) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      [ev.title, ev.name, ev.description, ev.location, ev.type].some((v) =>
        String(v || '').toLowerCase().includes(q)
      );
    const status = getEventStatus(ev);
    const reg = isUserRegistered(ev, user);
    let matchesFilter = true;
    if (selectedType === 'upcoming') matchesFilter = status === 'UPCOMING';
    else if (selectedType === 'ongoing') matchesFilter = status === 'ONGOING';
    else if (selectedType === 'completed') matchesFilter = status === 'COMPLETED';
    else if (selectedType === 'registered') matchesFilter = reg;
    return matchesSearch && matchesFilter;
  });

  const handleOpenCreateModal = () => {
    setForm({
      name: '',
      type: 'Technical Workshop',
      mode: 'Online',
      location: '',
      meetingLink: '',
      description: '',
    });
    setEventDate(new Date().toISOString().split('T')[0]);
    setEventTime('10:00');
    setCreateError('');
    setCreateModalOpen(true);
  };

  async function handleCreateEvent(e) {
    e.preventDefault();
    setCreateError('');
    if (!form.name.trim() || !eventDate || !eventTime) {
      return setCreateError('Event title, date, and time are required.');
    }

    const eventMode = form.mode || 'Online';
    if (eventMode === 'Online') {
      if (!form.meetingLink?.trim()) {
        return setCreateError('Meeting Link is required for Online events.');
      }
      try {
        const parsed = new URL(form.meetingLink.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
      } catch {
        return setCreateError('Meeting link must be a valid HTTP/HTTPS URL.');
      }
    } else if (!form.location?.trim()) {
      return setCreateError('Venue location is required for Offline events.');
    }

    const combinedDateTime = `${eventDate}T${eventTime}`;
    const dtObj = new Date(combinedDateTime);
    if (Number.isNaN(dtObj.getTime())) return setCreateError('Invalid date/time.');
    if (dtObj < new Date()) return setCreateError('Event date and time cannot be in the past.');

    try {
      setCreating(true);
      await createEvent({
        name: form.name.trim(),
        title: form.name.trim(),
        type: form.type,
        mode: eventMode,
        location: eventMode === 'Offline' ? form.location.trim() : 'Online',
        meetingLink: eventMode === 'Online' ? form.meetingLink.trim() : '',
        description: form.description.trim(),
        date: combinedDateTime,
        time: eventTime,
      });
      setCreateModalOpen(false);
      await fetchEvents();
    } catch (err) {
      setCreateError(
        err.response?.data?.message || err.response?.data?.error || 'Could not create event.'
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleConfirmRegister() {
    if (!eventToRegister) return;
    try {
      setActionLoading(true);
      setActionError('');
      await participate(eventToRegister._id);
      window.dispatchEvent(new CustomEvent('refresh-notifications'));
      setConfirmModalOpen(false);
      setActionMessage('Registration confirmed! Event link unlocked.');
      await fetchEvents();
      if (selectedEvent && selectedEvent._id === eventToRegister._id) {
        const refreshed = await getEvents();
        const found = (refreshed.data?.data || []).find((x) => x._id === eventToRegister._id);
        if (found) setSelectedEvent(found);
      }
    } catch (err) {
      setActionError(err.response?.data?.message || err.response?.data?.error || 'RSVP failed.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDeleteEvent) return;
    try {
      setActionLoading(true);
      await deleteEvent(confirmDeleteEvent._id);
      setConfirmDeleteEvent(null);
      setDetailModalOpen(false);
      await fetchEvents();
    } catch (err) {
      setActionError(err.response?.data?.error || 'Could not delete event.');
    } finally {
      setActionLoading(false);
    }
  }

  const canHost = activeRole === 'admin' || activeRole === 'alumni';

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] pb-16 min-h-screen">
      <Header
        title="Campus Events & Symposia"
        subtitle="Discover alumni gatherings, register for technical sessions, and host workshops"
        onBack={onBack}
        onToggleSidebar={onToggleSidebar}
        onRefresh={fetchEvents}
        isRefreshing={loading}
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSelectedType(opt.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  selectedType === opt.key
                    ? 'bg-[#C9A46B] text-[#0D0C0B]'
                    : 'bg-[#1B1815] text-[#B8AFA2] hover:text-[#F5EFE6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none"
              />
            </div>

            {canHost && (
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="liquid-glass-btn inline-flex items-center gap-1.5 h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#E2C899]" />
                <span>Host Event</span>
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading campus event calendar..." />
        ) : filteredEvents.length === 0 ? (
          <div className="surface-card p-12 text-center text-xs text-[#827A6E]">
            No events match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEvents.map((ev) => {
              const status = getEventStatus(ev);
              const registered = isUserRegistered(ev, user);
              const isCreator = isUserEventCreator(ev, user);
              const canDelete = activeRole === 'admin' || isCreator;

              return (
                <article
                  key={ev._id}
                  className="surface-card-interactive p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1D1A16] border border-[#C9A46B]/22 text-[#E2C899]">
                        {ev.type || 'Event'}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                          STATUS_BADGE[status] || STATUS_BADGE.UPCOMING
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <h3 className="font-serif-editorial text-xl text-[#F5EFE6] mb-2">
                      {ev.title || ev.name}
                    </h3>

                    <p className="text-xs text-[#B8AFA2] line-clamp-2 mb-4">
                      {ev.description || 'Institutional knowledge session and networking event.'}
                    </p>

                    <div className="space-y-1.5 text-xs text-[#827A6E]">
                      <div className="flex items-center gap-2 font-mono-data text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-[#C9A46B]" />
                        <span>
                          {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBD'} ·{' '}
                          {ev.time || 'Scheduled'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#B8AFA2]">
                        {ev.mode === 'Online' ? (
                          <Video className="w-3.5 h-3.5 text-[#4E9F76]" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-[#D48C46]" />
                        )}
                        <span className="truncate">{ev.location || ev.mode || 'Campus'}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono-data text-[11px]">
                        <Users className="w-3.5 h-3.5" />
                        <span>
                          {ev.participantCount ?? (ev.participants?.length || 0)} registered
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#C9A46B]/12">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEvent(ev);
                        setActionMessage('');
                        setActionError('');
                        setDetailModalOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#C9A46B]/22 bg-[#181512] hover:border-[#C9A46B]/45 text-xs font-medium text-[#F5EFE6] cursor-pointer"
                    >
                      Details
                    </button>

                    <div className="flex items-center gap-2">
                      {registered ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#4E9F76]/15 border border-[#4E9F76]/30 text-[#7FD1A6] text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Registered</span>
                        </span>
                      ) : status !== 'COMPLETED' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEventToRegister(ev);
                            setConfirmModalOpen(true);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#3C7F5D] hover:bg-[#316B4E] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
                        >
                          RSVP
                        </button>
                      ) : null}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEvent(ev)}
                          aria-label={`Delete ${ev.title || ev.name}`}
                          className="p-2 rounded-xl border border-[#C85A5A]/30 bg-[#C85A5A]/12 hover:bg-[#C85A5A]/22 text-[#EE8D8D] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {detailModalOpen && selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-lg w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#C9A46B]/15 text-[#E2C899]">
                  {selectedEvent.type || 'Workshop'} · {selectedEvent.mode || 'Online'}
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#F5EFE6] mt-1.5">
                  {selectedEvent.title || selectedEvent.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionMessage && (
              <div className="p-3 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF]">
                {actionMessage}
              </div>
            )}
            {actionError && (
              <div className="p-3 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/30 text-xs font-medium text-[#F4B4B4]">
                {actionError}
              </div>
            )}

            <p className="text-xs sm:text-sm text-[#B8AFA2] leading-relaxed">
              {selectedEvent.description || 'No description provided.'}
            </p>

            <div className="grid grid-cols-2 gap-3 bg-[#11100E] p-3.5 rounded-xl border border-[#C9A46B]/16 text-xs text-[#F5EFE6]">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#C9A46B]" />
                <span className="font-mono-data">
                  {selectedEvent.date ? new Date(selectedEvent.date).toLocaleDateString() : 'TBD'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C9A46B]" />
                <span className="font-mono-data">{selectedEvent.time || 'Scheduled'}</span>
              </div>
            </div>

            {selectedEvent.meetingLink &&
              (isUserRegistered(selectedEvent, user) ||
                isUserEventCreator(selectedEvent, user) ||
                activeRole === 'admin') && (
                <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 flex items-center justify-between gap-3">
                  <div className="text-xs text-[#9FE2BF] font-medium truncate">
                    Live Stream Room Unlocked
                  </div>
                  <a
                    href={selectedEvent.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-lg bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold shrink-0"
                  >
                    Join Meeting
                  </a>
                </div>
              )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#C9A46B]/14">
              {!isUserRegistered(selectedEvent, user) &&
                getEventStatus(selectedEvent) !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEventToRegister(selectedEvent);
                      setConfirmModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
                  >
                    Confirm Registration
                  </button>
                )}
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmModalOpen && eventToRegister && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-sm w-full p-6 border-[#C9A46B]/30 space-y-4">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Confirm Event RSVP</h3>
            <p className="text-xs text-[#B8AFA2]">
              Register for <strong>{eventToRegister.title || eventToRegister.name}</strong>? Meeting
              links unlock immediately upon confirmation.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmRegister}
                className="px-4 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? 'Registering...' : 'Confirm RSVP'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteEvent && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-sm w-full p-6 border-[#C85A5A]/35 space-y-4">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Delete Campus Event?</h3>
            <p className="text-xs text-[#B8AFA2]">
              Permanently remove{' '}
              <strong>{confirmDeleteEvent.title || confirmDeleteEvent.name}</strong> and all
              attendance entries?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteEvent(null)}
                className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 rounded-xl bg-[#C85A5A] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
              >
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}

      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-lg w-full p-6 border-[#C9A46B]/30 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9A46B]/14 pb-3">
              <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Host New Event</h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createError && (
              <p className="text-xs font-medium text-[#F4B4B4] bg-[#C85A5A]/12 border border-[#C85A5A]/30 p-3 rounded-xl">
                {createError}
              </p>
            )}

            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Event Title *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Cloud Architecture Symposium"
                  className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  >
                    <option value="Technical Workshop">Technical Workshop</option>
                    <option value="Career Guidance">Career Guidance</option>
                    <option value="Webinar">Webinar</option>
                    <option value="Networking">Networking</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Mode</label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Date *</label>
                  <DatePicker value={eventDate} onChange={setEventDate} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">Time *</label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs font-mono-data text-[#F5EFE6]"
                  />
                </div>
              </div>

              {form.mode === 'Online' ? (
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                    Meeting Link *
                  </label>
                  <input
                    type="url"
                    required
                    value={form.meetingLink}
                    onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                    placeholder="https://meet.google.com/..."
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                    Campus Venue *
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Auditorium / Seminar Hall B"
                    className="w-full h-10 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#B8AFA2] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] text-xs text-[#F5EFE6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#C9A46B]/14">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C9A46B]/24 text-xs font-medium text-[#B8AFA2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="liquid-glass-btn px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {creating ? 'Publishing...' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
