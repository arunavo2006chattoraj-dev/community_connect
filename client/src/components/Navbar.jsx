import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import { Bell, Sun, Moon, LogOut, User as UserIcon, Shield, Menu, X, Landmark, Compass, Award, Sparkles } from 'lucide-react';

export const Navbar = ({ onToggleMobileSidebar, currentPath = '/' }) => {
  const { user, logout, getAuthHeaders, apiBaseUrl } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { liveNotifications } = useSocket();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [dbNotifications, setDbNotifications] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch db notifications on mount or when user changes
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) return;
      try {
        const res = await fetch(`${apiBaseUrl}/notifications`, {
          headers: getAuthHeaders()
        });
        if (res.ok) {
          const data = await res.json();
          setDbNotifications(data);
        }
      } catch (err) {
        console.error('Failed to load notifications from database:', err);
      }
    };

    fetchNotifications();
  }, [user, liveNotifications]);

  const allNotifications = [...liveNotifications, ...dbNotifications];

  const handleMarkAsRead = async (id, isLive = false) => {
    if (isLive) return; // Live notifications clear when clicked
    try {
      await fetch(`${apiBaseUrl}/notifications/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      // Filter out or update
      setDbNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const getUnreadCount = () => {
    return allNotifications.filter(n => !n.isRead).length;
  };

  const getRoleIcon = (role) => {
    if (role === 'Government') return <Shield className="w-3.5 h-3.5" />;
    if (role === 'NGO') return <Landmark className="w-3.5 h-3.5" />;
    if (role === 'Volunteer') return <Award className="w-3.5 h-3.5" />;
    return <UserIcon className="w-3.5 h-3.5" />;
  };

  const getNavLinks = () => {
    return [
      { path: '/', label: 'Home' },
      { path: '/issues', label: 'Local Issues' },
      { path: '/skills', label: 'Skill Swaps' },
      { path: '/volunteers', label: 'Volunteer Hub' },
      { path: '/about', label: 'About Us' }
    ];
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-black/95 backdrop-blur-md shadow-md border-b border-white/10 dark:border-slate-800/80">
      {/* TheGov Inspired Top Bar */}
      <div className="w-full bg-royal-500 text-brand-100 text-[10px] font-black uppercase tracking-widest py-2 px-4 border-b border-brand-500/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="flex items-center gap-1">
              📍 1010 City Hall Ave, New York, NY
            </span>
            <span className="flex items-center gap-1">
              ✉️ contact@communityconnect.gov
            </span>
            <span className="flex items-center gap-1">
              📞 +1 (555) 234-5678
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span>🕒 Hours: Mon - Fri 9:00 AM - 5:00 PM</span>
          </div>
        </div>
      </div>

      <nav className="w-full bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Mobile Menu Trigger */}
            <div className="flex items-center gap-3">
              {user && (
                <button
                  onClick={onToggleMobileSidebar}
                  className="p-1.5 rounded-xl border border-white/20 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/30 text-slate-600 dark:text-slate-400 md:hidden hover:bg-white/30"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}
              
              <a href="/" className="flex items-center gap-2 group font-sans">
                <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center text-white font-extrabold shadow-sm group-hover:scale-105 transition-transform duration-200">
                  CC
                </div>
                <span className="text-2xl font-black tracking-tight text-royal-500 dark:text-white">
                  growth<span className="text-brand-500">4</span>life
                </span>
              </a>
            </div>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1 h-16">
              {getNavLinks().map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  className={`
                    px-4 h-16 flex items-center text-xs font-black uppercase tracking-wider transition-all duration-200 border-b-2
                    ${currentPath === link.path 
                      ? 'border-brand-500 text-brand-500' 
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-brand-500 hover:border-brand-500'
                    }
                  `}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Global Buttons & Settings */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-white/35 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all duration-200"
                title="Toggle Light/Dark Theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-royal-500" />}
              </button>

              {user ? (
                <>
                  {/* Notifications Center Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setShowNotifications(!showNotifications);
                        setShowProfileMenu(false);
                      }}
                      className="relative p-2.5 rounded-xl border border-white/35 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all duration-200"
                    >
                      <Bell className="w-4 h-4" />
                      {getUnreadCount() > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 shadow-neon-rose animate-pulse"></span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-white/20 dark:border-slate-800/80 bg-white/95 dark:bg-black/95 backdrop-blur-lg shadow-2xl p-4 flex flex-col gap-2 z-50">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-900">
                          <span className="text-xs font-black uppercase tracking-wider text-slate-400">Notifications</span>
                          {getUnreadCount() > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                              {getUnreadCount()} New
                            </span>
                          )}
                        </div>

                        <div className="max-h-60 overflow-y-auto flex flex-col gap-2 py-1">
                          {allNotifications.length === 0 ? (
                            <div className="text-center py-6 text-slate-400 text-xs font-semibold">
                              🎉 No new alerts! You're up to date.
                            </div>
                          ) : (
                            allNotifications.map((notif) => (
                              <div
                                key={notif._id || notif.id}
                                onClick={() => handleMarkAsRead(notif._id, !notif._id)}
                                className={`
                                  p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col gap-0.5
                                  ${notif.isRead 
                                    ? 'bg-transparent border-transparent text-slate-500 dark:text-slate-400' 
                                    : 'bg-brand-500/5 border-brand-500/10 text-slate-800 dark:text-slate-200 hover:bg-brand-500/10'
                                  }
                                `}
                              >
                                <div className="font-bold text-xs truncate flex items-center gap-1">
                                  {!notif.isRead && <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>}
                                  {notif.title}
                                </div>
                                <div className="text-[10px] line-clamp-2 leading-relaxed opacity-90">{notif.message}</div>
                              </div>
                            ))
                          )}
                        </div>

                        <a
                          href="/notifications"
                          className="text-center text-[10px] font-bold uppercase tracking-wider text-brand-500 hover:text-brand-600 pt-1.5 border-t border-slate-100 dark:border-slate-900"
                          onClick={() => setShowNotifications(false)}
                        >
                          Open Notification Log
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Profile Avatar Dropdown Menu */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setShowProfileMenu(!showProfileMenu);
                        setShowNotifications(false);
                      }}
                      className="flex items-center gap-2 p-1.5 rounded-xl border border-white/35 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/30 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all duration-200 text-left"
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        onError={(e) => { e.target.src = '/uploads/default-avatar.png'; }}
                        className="w-7 h-7 rounded-lg object-cover ring-2 ring-brand-500/20"
                      />
                      <div className="hidden lg:flex flex-col pr-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.name}</span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-0.5">
                          {getRoleIcon(user.role)}
                          {user.role}
                        </span>
                      </div>
                    </button>

                    {showProfileMenu && (
                      <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-white/20 dark:border-slate-800/80 bg-white/95 dark:bg-black/95 backdrop-blur-lg shadow-2xl p-2.5 flex flex-col gap-1 z-50">
                        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-900 flex flex-col mb-1">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{user.name}</span>
                          <span className="text-[9px] text-slate-400 truncate">{user.email}</span>
                        </div>

                        <a
                          href="/dashboard"
                          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-900/40"
                          onClick={() => setShowProfileMenu(false)}
                        >
                          <Compass className="w-3.5 h-3.5 text-brand-500" />
                          Role Dashboard
                        </a>
                        <a
                          href="/profile"
                          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-slate-900/40"
                          onClick={() => setShowProfileMenu(false)}
                        >
                          <UserIcon className="w-3.5 h-3.5 text-brand-500" />
                          My Profile
                        </a>

                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            logout();
                            window.location.href = '/';
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold rounded-xl text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 transition-colors pt-2 mt-1 border-t border-slate-100 dark:border-slate-900"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <a
                  href="/login"
                  className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-white bg-brand-500 rounded-none hover:bg-brand-600 transition-all duration-300 shadow-md text-center font-sans"
                >
                  Sign In
                </a>
              )}

              {/* Mobile Hamburger toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl border border-white/35 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50 md:hidden"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer Links */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 dark:border-slate-800/60 bg-white/95 dark:bg-black/95 backdrop-blur-lg px-4 py-3 flex flex-col gap-1.5 shadow-2xl">
            {getNavLinks().map((link) => (
              <a
                key={link.path}
                href={link.path}
                className={`
                  px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200
                  ${currentPath === link.path 
                    ? 'bg-brand-500/10 text-brand-500 dark:text-brand-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }
                `}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
