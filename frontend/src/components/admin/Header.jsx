import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  Search,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useNotifications } from '../../context/NotificationContext';
import notificationApi from '../../api/notificationApi';
import { updateMentorship } from '../../api/mentorshipApi';
import EditProfileModal from '../common/EditProfileModal';

export default function Header({
  title,
  subtitle,
  onRefresh,
  isRefreshing,
  onToggleSidebar,
  onBack,
  searchQuery = '',
  onSearchChange,
  searchPlaceholder = 'Search by name, company, role, skills...',
}) {
  const { user, role, logout } = useAuth();
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setNotifications,
    refreshNotifications,
  } = useNotifications();

  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [notifActionLoading, setNotifActionLoading] = useState(false);
  const [notifActionError, setNotifActionError] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const profileMenuRef = useRef(null);
  const notifRef = useRef(null);

  const activeRole = role || 'student';
  const currentNotifs = (notifications && notifications[activeRole]) || [];
  const unreadCount = currentNotifs.filter((n) => n.unread).length;

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectNotif = (notif) => {
    setNotifActionError('');
    setSelectedNotif(notif);
    setShowNotifications(false);
    markNotificationRead(activeRole, notif.id);
  };

  const handleNavigateFromNotif = (notif) => {
    setSelectedNotif(null);
    if (!notif) return;
    const type = (notif.type || '').toLowerCase();
    const notifTitle = (notif.title || '').toLowerCase();

    if (type.includes('chat')) {
      window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'chat' }));
    } else if (
      type.includes('mentorship') ||
      notifTitle.includes('mentorship') ||
      type.includes('session')
    ) {
      window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'mentorship' }));
    } else if (type.includes('referral') || notifTitle.includes('referral')) {
      window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'referrals' }));
    } else if (type.includes('event') || notifTitle.includes('event')) {
      window.dispatchEvent(
        new CustomEvent('navigate-tab', {
          detail: activeRole === 'admin' ? 'manage-events' : 'events',
        })
      );
    } else if (type.includes('registration') || notifTitle.includes('registration')) {
      window.dispatchEvent(
        new CustomEvent('navigate-tab', {
          detail: notifTitle.includes('student') ? 'students' : 'alumni',
        })
      );
    }
  };

  const handleMentorshipNotifDecision = async (notif, decision) => {
    const mentorshipId = notif.relatedId || notif.metadata?.mentorshipId;
    if (!mentorshipId) {
      handleNavigateFromNotif(notif);
      return;
    }
    try {
      setNotifActionLoading(true);
      setNotifActionError('');
      await updateMentorship(mentorshipId, { status: decision });
      if (refreshNotifications) await refreshNotifications();
      setSelectedNotif(null);
      if (decision === 'active') {
        window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'chat' }));
      }
    } catch (err) {
      setNotifActionError(err.response?.data?.error || 'Could not update mentorship status.');
    } finally {
      setNotifActionLoading(false);
    }
  };

  const dismissNotif = async (e, id) => {
    e.stopPropagation();
    setNotifications((prev) => ({
      ...prev,
      admin: (prev.admin || []).filter((n) => n.id !== id && n._id !== id),
      alumni: (prev.alumni || []).filter((n) => n.id !== id && n._id !== id),
      student: (prev.student || []).filter((n) => n.id !== id && n._id !== id),
    }));
    try {
      await notificationApi.deleteNotification(id);
    } catch {
      // ignore offline cleanup
    }
  };

  const isMentorshipPendingNotif =
    selectedNotif &&
    activeRole === 'alumni' &&
    ((selectedNotif.type || '').toLowerCase().includes('mentorship') ||
      (selectedNotif.title || '').toLowerCase().includes('mentorship request')) &&
    (selectedNotif.relatedId || selectedNotif.metadata?.mentorshipId);

  return (
    <>
      <header className="h-16 glass-nav sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onToggleSidebar?.()}
            className="lg:hidden p-2 rounded-xl bg-[#181512] hover:bg-[#221E1A] text-[#F5EFE6] border border-[#C9A46B]/22 cursor-pointer shrink-0"
            aria-label="Open navigation sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181512] hover:bg-[#221E1A] text-[#E2C899] border border-[#C9A46B]/22 text-xs font-medium cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Overview</span>
            </button>
          )}

          <div className="min-w-0">
            <h1 className="font-serif-editorial text-xl sm:text-2xl text-[#F5EFE6] truncate leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] text-[#827A6E] hidden md:block truncate">{subtitle}</p>
            )}
          </div>
        </div>

        {onSearchChange && (
          <div className="relative flex-1 max-w-sm hidden md:block">
            <Search
              className="w-3.5 h-3.5 text-[#827A6E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-9 pl-9 pr-8 bg-[#181512] border border-[#C9A46B]/20 rounded-xl text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#827A6E] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#181512] hover:border-[#C9A46B]/45 text-xs font-medium text-[#E2C899] disabled:opacity-50 cursor-pointer"
              title="Refresh workspace"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#C9A46B]' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          )}

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setShowNotifications((v) => !v);
                setShowProfileMenu(false);
              }}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative w-9 h-9 rounded-xl border border-[#C9A46B]/22 bg-[#181512] hover:border-[#C9A46B]/45 flex items-center justify-center text-[#F5EFE6] cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#C9A46B]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C9A46B] text-[#0D0C0B] font-mono-data text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#151311] rounded-2xl border border-[#C9A46B]/26 shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#C9A46B]/14 flex items-center justify-between bg-[#1B1815]">
                  <div>
                    <h3 className="font-serif-editorial text-base text-[#F5EFE6]">Notifications</h3>
                    <p className="text-[11px] text-[#827A6E]">{unreadCount} unread alerts</p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead(activeRole)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9A46B] hover:underline cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#C9A46B]/10">
                  {currentNotifs.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#827A6E]">
                      You&apos;re all caught up.
                    </div>
                  ) : (
                    currentNotifs.map((n) => (
                      <div
                        key={n.id || n._id}
                        onClick={() => handleSelectNotif(n)}
                        className={`p-3.5 hover:bg-[#1C1916] cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                          n.unread ? 'bg-[#C9A46B]/8' : ''
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            {n.unread && (
                              <span className="w-2 h-2 rounded-full bg-[#C9A46B] shrink-0" />
                            )}
                            <p className="text-xs font-semibold text-[#F5EFE6] truncate">
                              {n.title}
                            </p>
                          </div>
                          <p className="text-[11px] text-[#B8AFA2] line-clamp-2">{n.message}</p>
                          <p className="font-mono-data text-[10px] text-[#827A6E]">
                            {n.time || 'Recent'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => dismissNotif(e, n.id || n._id)}
                          aria-label="Dismiss notification"
                          className="p-1 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] hover:bg-[#24201C] shrink-0 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((v) => !v);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-xl border border-[#C9A46B]/22 bg-[#181512] hover:border-[#C9A46B]/45 cursor-pointer"
            >
              <div className="w-6 h-6 rounded-lg bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-xs font-bold flex items-center justify-center">
                {(user?.name || activeRole).charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-[#F5EFE6] max-w-[110px] truncate">
                {user?.name || activeRole}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#827A6E]" aria-hidden="true" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-[#151311] rounded-2xl border border-[#C9A46B]/26 shadow-2xl z-50 py-1.5">
                <div className="px-3.5 py-2 border-b border-[#C9A46B]/14">
                  <p className="text-xs font-semibold text-[#F5EFE6] truncate">
                    {user?.name || 'Fellow Member'}
                  </p>
                  <p className="text-[10px] text-[#C9A46B] uppercase tracking-widest">
                    {activeRole}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowEditProfile(true);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#D5CCC0] hover:bg-[#1E1B18] flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#C9A46B]" />
                  <span>Edit Profile Settings</span>
                </button>

                {activeRole !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'chat' }));
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#D5CCC0] hover:bg-[#1E1B18] flex items-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#C9A46B]" />
                    <span>Open Messages</span>
                  </button>
                )}

                <div className="my-1 border-t border-[#C9A46B]/12" />

                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout?.();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#EE8D8D] hover:bg-[#C85A5A]/12 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Notification Inspection Modal */}
      {selectedNotif && (
        <div
          className="fixed inset-0 z-50 bg-[#050504]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card max-w-md w-full p-6 border-[#C9A46B]/30 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/25">
                  {selectedNotif.type || 'Notification'}
                </span>
                <h3 className="font-serif-editorial text-xl text-[#F5EFE6] mt-2">
                  {selectedNotif.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotif(null)}
                className="p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] hover:bg-[#1E1B18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#B8AFA2] leading-relaxed">
              {selectedNotif.message}
            </p>

            {notifActionError && (
              <p className="text-xs text-[#F4B4B4] bg-[#C85A5A]/12 border border-[#C85A5A]/30 p-2.5 rounded-xl">
                {notifActionError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#C9A46B]/14">
              {isMentorshipPendingNotif && (
                <>
                  <button
                    type="button"
                    disabled={notifActionLoading}
                    onClick={() => handleMentorshipNotifDecision(selectedNotif, 'rejected')}
                    className="px-3.5 py-2 rounded-xl border border-[#C85A5A]/35 bg-[#C85A5A]/12 text-[#EE8D8D] text-xs font-semibold cursor-pointer"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    disabled={notifActionLoading}
                    onClick={() => handleMentorshipNotifDecision(selectedNotif, 'active')}
                    className="px-3.5 py-2 rounded-xl bg-[#3C7F5D] text-[#F5EFE6] text-xs font-semibold cursor-pointer"
                  >
                    Accept &amp; Chat
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleNavigateFromNotif(selectedNotif)}
                className="liquid-glass-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E2C899]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditProfile && (
        <EditProfileModal isOpen={showEditProfile} onClose={() => setShowEditProfile(false)} />
      )}
    </>
  );
}
