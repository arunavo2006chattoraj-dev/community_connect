import React from 'react';
import {
  Compass,
  FileText,
  UserCheck,
  Award,
  BookOpen,
  Calendar,
  MessageSquare,
  PlusCircle,
  Users,
  ShieldCheck,
  Map,
  BarChart3,
  FileBadge,
  Sparkles
} from 'lucide-react';

export const Sidebar = ({ role = 'Citizen', currentView = 'dashboard', onViewChange }) => {
  const getCitizenLinks = () => [
    { id: 'dashboard', label: 'Citizen Home', icon: <Compass className="w-4 h-4" /> },
    { id: 'reports', label: 'My Reported Issues', icon: <FileText className="w-4 h-4" /> },
    { id: 'swaps', label: 'My Skill Swaps', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'volunteering', label: 'Applied Opportunities', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'achievements', label: 'Badges & Reputation', icon: <Award className="w-4 h-4" /> }
  ];

  const getVolunteerLinks = () => [
    { id: 'dashboard', label: 'Volunteer Hub', icon: <Compass className="w-4 h-4" /> },
    { id: 'opportunities', label: 'Browse Gigs', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'leaderboard', label: 'Civic Leaderboard', icon: <Users className="w-4 h-4" /> },
    { id: 'certificates', label: 'Certificates Vault', icon: <FileBadge className="w-4 h-4" /> }
  ];

  const getNgoLinks = () => [
    { id: 'dashboard', label: 'NGO Dashboard', icon: <Compass className="w-4 h-4" /> },
    { id: 'create-event', label: 'Publish Opportunity', icon: <PlusCircle className="w-4 h-4" /> },
    { id: 'applicants', label: 'Review Applicants', icon: <UserCheck className="w-4 h-4" /> }
  ];

  const getGovernmentLinks = () => [
    { id: 'dashboard', label: 'Gov Command', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'all-reports', label: 'Review Complaints', icon: <FileText className="w-4 h-4" /> },
    { id: 'heatmap', label: 'GIS Heatmap', icon: <Map className="w-4 h-4" /> },
    { id: 'analytics', label: 'Resolution Stats', icon: <BarChart3 className="w-4 h-4" /> }
  ];

  const getLinks = () => {
    if (role === 'Government') return getGovernmentLinks();
    if (role === 'NGO') return getNgoLinks();
    if (role === 'Volunteer') return getVolunteerLinks();
    return getCitizenLinks();
  };

  const links = getLinks();

  return (
    <aside className="w-64 hidden md:flex flex-col gap-6 p-4 border-r border-slate-100 dark:border-slate-800/80 bg-white/50 dark:bg-black/20 backdrop-blur-md min-h-[calc(100vh-4rem)]">
      {/* Sidebar Header */}
      <div className="px-3 py-2 flex flex-col gap-1 text-left">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Control Panel
        </span>
        <div className="text-sm font-black text-royal-500 dark:text-brand-500 flex items-center gap-1.5 uppercase tracking-wide">
          <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
          {role} Workspace
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const isActive = currentView === link.id;
          return (
            <button
              key={link.id}
              onClick={() => onViewChange(link.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 text-left border-l-4
                ${isActive
                  ? 'bg-royal-500 text-brand-500 border-brand-500 shadow-md pl-3'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-royal-500 dark:hover:text-brand-500 hover:bg-slate-100/50 dark:hover:bg-slate-900/30'
                }
              `}
            >
              <span className={isActive ? 'text-brand-500' : 'text-slate-400 dark:text-slate-500 group-hover:text-brand-500'}>
                {link.icon}
              </span>
              {link.label}
            </button>
          );
        })}
      </nav>

      {/* Dynamic Mini HUD Widget */}
      <div className="mt-auto p-4 rounded-2xl bg-royal-500 text-brand-100 border border-brand-500/20 text-left flex flex-col gap-1.5 shadow-lg">
        <div className="text-[10px] font-black text-brand-500 uppercase tracking-widest">
          SaaS Engine
        </div>
        <div className="text-[11px] leading-relaxed text-slate-300 font-semibold">
          Need role testing? Switch profiles from the Profile dropdown in the navbar instantly.
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
