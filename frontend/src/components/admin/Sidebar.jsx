import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Search,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import AlumniConnectLogo from '../common/AlumniConnectLogo';

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
  collapsed = false,
  onToggleCollapse,
}) {
  const { role, user, logout } = useAuth();
  const activeRole = role || 'student';

  const getNavSections = () => {
    if (activeRole === 'alumni') {
      return [
        {
          title: 'Fellowship',
          items: [
            { id: 'alumni-dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'mentorship', label: 'Mentorships & Classes', icon: BookOpen },
            { id: 'events', label: 'Events & Workshops', icon: CalendarDays },
            { id: 'referrals', label: 'Job Referrals', icon: Briefcase },
            { id: 'alumni-profile', label: 'Profile & Availability', icon: UserCheck },
          ],
        },
        {
          title: 'Correspondence',
          items: [{ id: 'chat', label: 'Messages', icon: MessageSquare, badge: 'Live' }],
        },
      ];
    }

    if (activeRole === 'student') {
      return [
        {
          title: 'Fellowship',
          items: [
            { id: 'student-dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'find-alumni', label: 'Find Alumni Mentors', icon: Search },
            { id: 'mentorship', label: 'Mentorships & Classes', icon: BookOpen },
            { id: 'events', label: 'Events & Workshops', icon: CalendarDays },
            { id: 'referrals', label: 'Job Referrals Board', icon: Briefcase },
          ],
        },
        {
          title: 'Correspondence',
          items: [{ id: 'chat', label: 'Messages', icon: MessageSquare, badge: 'Live' }],
        },
      ];
    }

    return [
      {
        title: 'Administration',
        items: [
          { id: 'dashboard', label: 'Command Analytics', icon: LayoutDashboard },
          { id: 'alumni', label: 'Alumni Directory', icon: Users },
          { id: 'students', label: 'Student Directory', icon: GraduationCap },
          { id: 'manage-events', label: 'Campus Events', icon: CalendarCheck },
        ],
      },
      {
        title: 'Governance',
        items: [
          { id: 'mentorship', label: 'Mentorships & Classes', icon: BookOpen },
          { id: 'referrals', label: 'Referral Ledger', icon: Briefcase },
          { id: 'contributions', label: 'Contributions', icon: DollarSign },
          { id: 'reports', label: 'Reports & Exports', icon: FileText },
          { id: 'settings', label: 'Platform Settings', icon: Settings },
        ],
      },
    ];
  };

  const navSections = getNavSections();

  const handleSelect = (tabId) => {
    setActiveTab?.(tabId);
    onClose?.();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#050504]/75 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Portal sidebar navigation"
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#11100E] text-[#F5EFE6] border-r border-[#C9A46B]/16 flex flex-col justify-between transition-all duration-200 shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-[78px] w-[264px]' : 'w-[264px]'}`}
      >
        {/* Top Brand + Collapse Control */}
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#C9A46B]/14 shrink-0">
            <div className="min-w-0 overflow-hidden">
              <AlumniConnectLogo
                showText={!collapsed}
                subtitle={`${activeRole.toUpperCase()} PORTAL`}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] hover:bg-[#1D1A17] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:inline-flex p-1.5 rounded-lg text-[#827A6E] hover:text-[#F5EFE6] hover:bg-[#1D1A17] border border-transparent hover:border-[#C9A46B]/25 cursor-pointer"
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Navigation Sections */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-1">
                {!collapsed && (
                  <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#827A6E]">
                    {section.title}
                  </div>
                )}
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer relative ${
                        active
                          ? 'bg-[#1D1A16] text-[#F5EFE6] border border-[#C9A46B]/30'
                          : 'text-[#B8AFA2] hover:text-[#F5EFE6] hover:bg-[#171512] border border-transparent'
                      } ${collapsed ? 'justify-center' : ''}`}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#C9A46B]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        className={`w-4 h-4 shrink-0 ${active ? 'text-[#C9A46B]' : 'text-[#827A6E]'}`}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <>
                          <span className="truncate flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#4E9F76]/15 text-[#7FD1A6] border border-[#4E9F76]/30 font-semibold">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer Account Summary & Sign Out */}
        <div className="p-3 border-t border-[#C9A46B]/14 bg-[#0D0C0B] space-y-2 shrink-0">
          {!collapsed && (
            <div className="px-2.5 py-2 rounded-xl bg-[#161412] border border-[#C9A46B]/18 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#C9A46B] text-[#0D0C0B] font-serif-editorial text-sm font-semibold flex items-center justify-center shrink-0">
                {(user?.name || activeRole).charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#F5EFE6] truncate">
                  {user?.name || 'Fellow Member'}
                </div>
                <div className="text-[10px] text-[#827A6E] truncate">
                  {user?.email || `${activeRole}@kiet.edu`}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => logout?.()}
            title="Sign Out"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B8AFA2] hover:text-[#F4B4B4] hover:bg-[#C85A5A]/12 border border-transparent hover:border-[#C85A5A]/30 transition-colors cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
