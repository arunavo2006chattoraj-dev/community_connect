import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { Loader } from '../../components/ui/Loader';

// Dashboards
import { CitizenDashboard } from './CitizenDashboard';
import { VolunteerDashboard } from './VolunteerDashboard';
import { NgoDashboard } from './NgoDashboard';
import { GovDashboard } from './GovDashboard';

// Subviews
import { IssueReportingPage } from '../IssueReporter/IssueList';
import { SkillExchangePage } from '../SkillExchange/SkillExchangeList';
import { VolunteerOpportunitiesPage } from '../VolunteerMatch/VolunteerList';
import { VolunteerCertificate } from '../VolunteerMatch/VolunteerCertificate';
import { NotificationsPage } from '../NotificationsPage';
import { ProfilePage } from '../ProfilePage';

export const DashboardIndex = () => {
  const { user, loading, getAuthHeaders, apiBaseUrl } = useAuth();
  
  const getInitialView = (pathname, role) => {
    switch (pathname) {
      case '/issues':
        return role === 'Government' ? 'all-reports' : 'reports';
      case '/skills':
        return 'swaps';
      case '/volunteers':
        if (role === 'Government') return 'dashboard';
        if (role === 'NGO') return 'create-event';
        return 'opportunities';
      case '/notifications':
        return 'notifications';
      case '/profile':
        return 'profile';
      case '/dashboard':
      default:
        return 'dashboard';
    }
  };

  const getPathForView = (viewId) => {
    switch (viewId) {
      case 'reports':
      case 'all-reports':
      case 'heatmap':
        return '/issues';
      case 'swaps':
        return '/skills';
      case 'opportunities':
      case 'volunteering':
      case 'create-event':
      case 'applicants':
      case 'certificates':
        return '/volunteers';
      case 'notifications':
        return '/notifications';
      case 'profile':
        return '/profile';
      case 'dashboard':
      default:
        return '/dashboard';
    }
  };

  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCertificateId, setSelectedCertificateId] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Sync state with URL pathname on load or change
  useEffect(() => {
    if (!user) return;
    const view = getInitialView(window.location.pathname, user.role);
    setCurrentView(view);
  }, [user]);

  useEffect(() => {
    const handleLocationChange = () => {
      if (!user) return;
      const view = getInitialView(window.location.pathname, user.role);
      setCurrentView(view);
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, [user]);

  // Sync title with active workspace view
  useEffect(() => {
    document.title = `CC Workspace - ${currentView.toUpperCase()}`;
  }, [currentView]);

  if (loading) {
    return <Loader fullPage={true} />;
  }

  // Auth gate: redirect to login if no session active
  if (!user) {
    window.location.href = '/login';
    return null;
  }

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const handleViewChange = (viewId, param = null) => {
    if (viewId === 'certificate' && param) {
      setSelectedCertificateId(param);
    }
    setCurrentView(viewId);
    setMobileSidebarOpen(false); // Close mobile drawer
    
    // Push history state to sync URL
    const targetPath = getPathForView(viewId);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  // Render workspace content based on active view state
  const renderWorkspaceContent = () => {
    switch (currentView) {
      case 'dashboard':
        if (user.role === 'Government') {
          return <GovDashboard apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;
        }
        if (user.role === 'NGO') {
          return <NgoDashboard apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;
        }
        if (user.role === 'Volunteer') {
          return <VolunteerDashboard apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} onViewChange={handleViewChange} />;
        }
        return <CitizenDashboard apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;

      // Issue Reporter Views
      case 'reports':
        return <IssueReportingPage focusMode={currentView} />;

      case 'all-reports':
      case 'heatmap':
        if (user.role === 'Government') {
          return <GovDashboard focusMode={currentView} apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;
        }
        return <IssueReportingPage focusMode={currentView} />;

      // Skill Exchange Views
      case 'swaps':
        return <SkillExchangePage />;

      // Volunteer Views
      case 'opportunities':
      case 'leaderboard':
        return <VolunteerOpportunitiesPage focusMode={currentView} />;

      case 'create-event':
      case 'applicants':
        if (user.role === 'NGO') {
          return <NgoDashboard focusMode={currentView} apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;
        }
        return <VolunteerOpportunitiesPage focusMode={currentView} />;

      case 'volunteering':
      case 'certificates':
        return <VolunteerDashboard apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} onViewChange={handleViewChange} />;

      case 'certificate':
        return (
          <div className="flex flex-col gap-4 text-left">
            <button
              onClick={() => handleViewChange('dashboard')}
              className="text-xs font-extrabold uppercase text-slate-400 hover:text-brand-500 flex items-center gap-1 focus:outline-none"
            >
              ← Back to Certificates Vault
            </button>
            <VolunteerCertificate applicationId={selectedCertificateId} />
          </div>
        );

      case 'analytics':
        if (user.role === 'Government') {
          return <GovDashboard focusMode="analytics" apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;
        }
        return <div className="py-12 text-slate-400 font-semibold">Under Construction: {currentView}</div>;

      case 'achievements':
        return <CitizenDashboard apiBaseUrl={apiBaseUrl} getAuthHeaders={getAuthHeaders} />;

      case 'notifications':
        return <NotificationsPage />;

      case 'profile':
        return <ProfilePage />;

      default:
        return <div className="py-12 text-slate-400 font-semibold">Under Construction: {currentView}</div>;
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col transition-colors duration-300">
      {/* Top Navbar */}
      <Navbar onToggleMobileSidebar={toggleMobileSidebar} currentPath={window.location.pathname} />

      {/* Main Layout Container */}
      <div className="flex flex-1 relative">
        {/* Responsive Desktop Sidebar */}
        <Sidebar role={user.role} currentView={currentView} onViewChange={handleViewChange} />

        {/* Mobile Sidebar Overlay Drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={toggleMobileSidebar}></div>
            {/* Drawer */}
            <div className="relative w-64 max-w-xs bg-white dark:bg-black border-r border-slate-200 dark:border-slate-800 flex flex-col p-4 z-10 animate-float shadow-2xl">
              <Sidebar role={user.role} currentView={currentView} onViewChange={handleViewChange} />
            </div>
          </div>
        )}

        {/* Central Scrollable Workspace Screen */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto min-h-[calc(100vh-4rem)]">
          {renderWorkspaceContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardIndex;
