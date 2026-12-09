import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { deleteEvent, getEventById, participate } from '../../api/eventApi';
import { getEventStatus, isUserEventCreator, isUserRegistered } from '../../lib/eventUtils';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const res = await getEventById(id);
      setEvent(res.data?.data);
    } catch {
      setError('Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 max-w-4xl mx-auto w-full">
        <LoadingSpinner message="Loading event brief..." />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="p-8 max-w-4xl mx-auto w-full">
        <div className="surface-card p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#F5EFE6]">{error || 'Event not found.'}</p>
          <Link to="/events" className="text-xs font-semibold text-[#C9A46B] hover:underline">
            Return to Events Calendar
          </Link>
        </div>
      </div>
    );
  }

  const userRegistered = isUserRegistered(event, user);
  const isCreatorOrAdmin = (role || user?.role) === 'admin' || isUserEventCreator(event, user);
  const status = getEventStatus(event);

  const handleConfirmRegister = async () => {
    try {
      setActionLoading(true);
      setError('');
      await participate(id);
      setConfirmModalOpen(false);
      setMessage('Registration confirmed!');
      await fetchEvent();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setActionLoading(true);
      await deleteEvent(id);
      navigate('/events');
    } catch {
      setError('Failed to delete event.');
      setActionLoading(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 bg-[#0D0C0B] p-4 sm:p-8 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8AFA2] hover:text-[#E2C899]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Events Calendar</span>
        </Link>

        {message && (
          <div className="p-3.5 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 text-xs font-medium text-[#9FE2BF]">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-xl bg-[#C85A5A]/12 border border-[#C85A5A]/30 text-xs font-medium text-[#F4B4B4]">
            {error}
          </div>
        )}

        <div className="surface-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/25">
              {event.type || 'Workshop'} · {status}
            </span>
            <span className="font-mono-data text-xs text-[#B8AFA2] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#C9A46B]" />
              {event.participantCount ?? (event.participants?.length || 0)} Participants
            </span>
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-4xl text-[#F5EFE6]">
            {event.title || event.name}
          </h1>

          <p className="text-sm text-[#B8AFA2] leading-relaxed">
            {event.description || 'Institutional alumni session and technical clinic.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#11100E] p-4 rounded-xl border border-[#C9A46B]/16 text-xs text-[#F5EFE6]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#C9A46B]" />
              <span className="font-mono-data">
                {event.date ? new Date(event.date).toLocaleDateString() : 'TBD'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C9A46B]" />
              <span className="font-mono-data">{event.time || 'Scheduled'}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#4E9F76]" />
              <span>{event.location || event.mode || 'Campus'}</span>
            </div>
          </div>

          {event.meetingLink && (userRegistered || isCreatorOrAdmin) && (
            <div className="p-4 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/35 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#9FE2BF]">
                <Video className="w-4 h-4" />
                <span>Live Session Room Active</span>
              </div>
              <a
                href={event.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold"
              >
                Join Meeting
              </a>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C9A46B]/14">
            <div>
              {userRegistered ? (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4E9F76]/14 border border-[#4E9F76]/30 text-xs font-semibold text-[#7FD1A6]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>You are registered</span>
                </span>
              ) : status !== 'COMPLETED' ? (
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(true)}
                  className="liquid-glass-btn px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Register for Event
                </button>
              ) : null}
            </div>

            {isCreatorOrAdmin && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#C85A5A]/30 bg-[#C85A5A]/12 hover:bg-[#C85A5A]/22 text-[#EE8D8D] text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Event</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {confirmModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-sm w-full p-6 border-[#C9A46B]/30 space-y-4">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Confirm RSVP</h3>
            <p className="text-xs text-[#B8AFA2]">
              Confirm seat registration for <strong>{event.title || event.name}</strong>?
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
                className="px-4 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
              >
                {actionLoading ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
