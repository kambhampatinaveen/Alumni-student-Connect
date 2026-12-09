import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { NotificationProvider } from './context/NotificationContext';

import Sidebar from './components/admin/Sidebar';
import AlumniConnectLogo from './components/common/AlumniConnectLogo';

import LandingPage from './pages/landing/LandingPage';
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageAlumni from './pages/admin/ManageAlumni';
import ManageStudents from './pages/admin/ManageStudents';
import PlatformSettings from './pages/admin/PlatformSettings';
import Contributions from './pages/admin/Contributions';
import ReportsAnalytics from './pages/admin/ReportsAnalytics';

import AlumniDashboard from './pages/alumni/AlumniDashboard';
import AlumniProfileView from './pages/alumni/AlumniProfileView';

import StudentDashboard from './pages/student/StudentDashboard';
import FindAlumni from './pages/student/FindAlumni';

import EventsList from './pages/events/EventsList';
import EventDetail from './pages/events/EventDetail';
import MyMentorships from './pages/mentorship/MyMentorships';
import MyReferrals from './pages/referrals/MyReferrals';
import SubmitReferral from './pages/referrals/SubmitReferral';
import ChatPlatform from './pages/chat/ChatPlatform';

const TAB_TO_PATH = {
  dashboard: '/dashboard',
  'alumni-dashboard': '/dashboard',
  'student-dashboard': '/dashboard',
  alumni: '/alumni',
  students: '/students',
  'manage-events': '/events',
  events: '/events',
  contributions: '/contributions',
  reports: '/reports',
  settings: '/settings',
  'alumni-profile': '/profile',
  'find-alumni': '/find-alumni',
  mentorship: '/mentorship',
  referrals: '/referrals',
  'submit-referral': '/referrals/submit',
  chat: '/chat',
};

function getDefaultTab(role) {
  if (role === 'alumni') return 'alumni-dashboard';
  if (role === 'student') return 'student-dashboard';
  return 'dashboard';
}

function resolveTabFromPath(pathname, role) {
  const clean = pathname.toLowerCase();
  if (clean.startsWith('/events/') && clean.length > '/events/'.length) return 'event-detail';
  if (clean === '/events') return role === 'admin' ? 'manage-events' : 'events';
  if (clean === '/alumni') return 'alumni';
  if (clean === '/students') return 'students';
  if (clean === '/contributions') return 'contributions';
  if (clean === '/reports') return 'reports';
  if (clean === '/settings') return 'settings';
  if (clean === '/profile') return 'alumni-profile';
  if (clean === '/find-alumni') return 'find-alumni';
  if (clean === '/mentorship') return 'mentorship';
  if (clean === '/referrals/submit') return 'submit-referral';
  if (clean === '/referrals') return 'referrals';
  if (clean === '/chat') return 'chat';
  return getDefaultTab(role);
}

function MainLayout() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeTab = resolveTabFromPath(location.pathname, role);

  const navigateToTab = useCallback(
    (tabId) => {
      const targetPath = TAB_TO_PATH[tabId] || '/dashboard';
      if (location.pathname !== targetPath) {
        navigate(targetPath);
      }
    },
    [location.pathname, navigate]
  );

  useEffect(() => {
    const clean = location.pathname.toLowerCase();
    if (
      clean === '/' ||
      clean === '/login' ||
      clean === '/signin' ||
      clean === '/register' ||
      clean === '/signup'
    ) {
      navigate('/dashboard', { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    const handleNavEvent = (e) => {
      if (e.detail) navigateToTab(e.detail);
    };
    window.addEventListener('navigate-tab', handleNavEvent);
    return () => window.removeEventListener('navigate-tab', handleNavEvent);
  }, [navigateToTab]);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebar = () => setSidebarOpen(false);
  const handleBackToOverview = () => navigateToTab(getDefaultTab(role));

  const renderContent = () => {
    const adminOnlyViews = [
      'dashboard',
      'alumni',
      'students',
      'manage-events',
      'settings',
      'contributions',
      'reports',
    ];

    if (adminOnlyViews.includes(activeTab) && role !== 'admin') {
      return role === 'alumni' ? (
        <AlumniDashboard onNavigate={navigateToTab} onToggleSidebar={toggleSidebar} />
      ) : (
        <StudentDashboard onNavigate={navigateToTab} onToggleSidebar={toggleSidebar} />
      );
    }

    if (activeTab === 'chat' && role === 'admin') {
      return <AdminDashboard onToggleSidebar={toggleSidebar} onNavigate={navigateToTab} />;
    }

    if (activeTab === 'event-detail') {
      return (
        <Routes>
          <Route path="/events/:id" element={<EventDetail />} />
        </Routes>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard onToggleSidebar={toggleSidebar} onNavigate={navigateToTab} />;
      case 'alumni':
        return <ManageAlumni onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;
      case 'students':
        return <ManageStudents onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;
      case 'manage-events':
        return (
          <EventsList
            onBack={handleBackToOverview}
            onToggleSidebar={toggleSidebar}
            onNavigate={navigateToTab}
          />
        );
      case 'contributions':
        return <Contributions onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;
      case 'reports':
        return <ReportsAnalytics onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;
      case 'settings':
        return <PlatformSettings onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;

      case 'alumni-dashboard':
        return <AlumniDashboard onNavigate={navigateToTab} onToggleSidebar={toggleSidebar} />;
      case 'alumni-profile':
        return <AlumniProfileView onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;

      case 'student-dashboard':
        return <StudentDashboard onNavigate={navigateToTab} onToggleSidebar={toggleSidebar} />;
      case 'find-alumni':
        return (
          <FindAlumni
            onBack={handleBackToOverview}
            onToggleSidebar={toggleSidebar}
            onNavigateToChat={() => navigateToTab('chat')}
          />
        );

      case 'events':
        return (
          <EventsList
            onBack={handleBackToOverview}
            onToggleSidebar={toggleSidebar}
            onNavigate={navigateToTab}
          />
        );
      case 'mentorship':
        return <MyMentorships onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;
      case 'referrals':
        return (
          <MyReferrals
            onBack={handleBackToOverview}
            onToggleSidebar={toggleSidebar}
            onNavigate={navigateToTab}
          />
        );
      case 'submit-referral':
        return (
          <SubmitReferral
            onBack={() => navigateToTab('referrals')}
            onToggleSidebar={toggleSidebar}
          />
        );
      case 'chat':
        return <ChatPlatform onBack={handleBackToOverview} onToggleSidebar={toggleSidebar} />;

      default:
        if (role === 'alumni') {
          return <AlumniDashboard onNavigate={navigateToTab} onToggleSidebar={toggleSidebar} />;
        }
        if (role === 'student') {
          return <StudentDashboard onNavigate={navigateToTab} onToggleSidebar={toggleSidebar} />;
        }
        return <AdminDashboard onToggleSidebar={toggleSidebar} onNavigate={navigateToTab} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0D0C0B] text-[#F5EFE6] antialiased">
      <Sidebar
        activeTab={
          activeTab === 'event-detail'
            ? role === 'admin'
              ? 'manage-events'
              : 'events'
            : activeTab
        }
        setActiveTab={navigateToTab}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />
      <div className="flex-1 flex flex-col min-w-0 w-full animate-page-reveal">
        {renderContent()}
      </div>
    </div>
  );
}

function AuthGate() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [targetRole, setTargetRole] = useState('student');

  const path = location.pathname.toLowerCase();
  const authView =
    path === '/register' || path === '/signup'
      ? 'signup'
      : path === '/login' || path === '/signin'
      ? 'signin'
      : 'landing';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D0C0B] text-[#F5EFE6]">
        <div className="flex flex-col items-center gap-4">
          <AlumniConnectLogo className="w-12 h-12" />
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B8AFA2]">
            Preparing Fellowship Portal...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const goToSignIn = (role) => {
      if (role) setTargetRole(role);
      navigate('/login');
    };
    const goToSignUp = (role) => {
      setTargetRole(role === 'alumni' ? 'alumni' : 'student');
      navigate('/register');
    };
    const goToLanding = () => navigate('/');

    if (authView === 'signup') {
      return (
        <SignUp
          initialRole={targetRole}
          onNavigateToSignIn={(role) => goToSignIn(role || targetRole)}
          onNavigateHome={goToLanding}
          onSignUpSuccess={() => navigate('/login')}
        />
      );
    }

    if (authView === 'signin') {
      return (
        <SignIn
          initialRole={targetRole}
          onNavigateToSignUp={(role) => goToSignUp(role || 'student')}
          onNavigateHome={goToLanding}
          onLoginSuccess={() => navigate('/dashboard')}
        />
      );
    }

    return <LandingPage onNavigateToSignIn={goToSignIn} onNavigateToSignUp={goToSignUp} />;
  }

  return <MainLayout />;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('AlumniConnect UI Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('alumniconnect_token');
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0D0C0B] text-[#F5EFE6] p-6">
          <div className="surface-card p-8 max-w-md w-full text-center space-y-4 border-[#C9A46B]/30">
            <div className="w-12 h-12 rounded-xl bg-[#D48C46]/15 border border-[#D48C46]/35 text-[#F0B475] flex items-center justify-center mx-auto font-serif-editorial text-2xl">
              !
            </div>
            <h2 className="font-serif-editorial text-2xl text-[#F5EFE6]">Workspace Recovery</h2>
            <p className="text-xs text-[#B8AFA2] leading-relaxed">
              An unexpected render issue occurred:
              <code className="text-[11px] bg-[#1B1815] p-2 rounded-lg text-[#EE8D8D] block mt-2 break-words border border-[#C85A5A]/25">
                {this.state.error?.message || 'Unknown render error'}
              </code>
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="liquid-glass-btn w-full py-2.5 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Reload Workspace
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full py-2.5 bg-[#1B1815] hover:bg-[#24201C] text-[#B8AFA2] border border-[#C9A46B]/20 text-xs font-medium rounded-xl cursor-pointer"
              >
                Reset Session &amp; Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/*" element={<AuthGate />} />
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
