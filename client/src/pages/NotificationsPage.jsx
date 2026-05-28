import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Bell, Check, Landmark, MessageSquare, AlertCircle, Compass } from 'lucide-react';

export const NotificationsPage = () => {
  const { getAuthHeaders, apiBaseUrl } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${apiBaseUrl}/notifications`, {
        headers: getAuthHeaders()
      });

      if (res.ok) {
        setNotifications(await res.json());
      }
    } catch (err) {
      console.warn('Backend offline. Loading mock alert log list...', err.message);
      setNotifications([
        { _id: 'n1', title: 'Issue Resolved!', message: 'Your report regarding "Deep pothole on Birch Ave" has been marked as Resolved. Crews finished cold patch paving!', type: 'issue', isRead: false, createdAt: new Date() },
        { _id: 'n2', title: 'Skill Request Accepted', message: 'Aisha Rahman accepted your guitar swap. Tap to open chat!', type: 'skill', isRead: true, createdAt: new Date() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [apiBaseUrl]);

  const handleMarkRead = async (id) => {
    try {
      const res = await fetch(`${apiBaseUrl}/notifications/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, isRead: true } : n))
      );
    }
  };

  const getTypeIcon = (type) => {
    if (type === 'issue') return <AlertCircle className="w-5 h-5 text-rose-500" />;
    if (type === 'skill') return <MessageSquare className="w-5 h-5 text-indigo-500" />;
    if (type === 'volunteer') return <Landmark className="w-5 h-5 text-emerald-500" />;
    return <Bell className="w-5 h-5 text-slate-500" />;
  };

  return (
    <div className="flex flex-col gap-6 text-left w-full max-w-4xl mx-auto py-4">
      {/* HUD Header */}
      <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-slate-900 pb-3">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          District Alerts Log
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          Audits real-time civic reports, matched skills, and volunteer completions logs.
        </p>
      </div>

      {/* Notifications list */}
      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-400 font-bold animate-pulse">Syncing Alerts...</div>
        ) : notifications.length === 0 ? (
          <Card className="text-center py-12 text-xs text-slate-400 font-semibold border border-white/20">
            🎉 Clean slate! You don't have any alerts.
          </Card>
        ) : (
          notifications.map(notif => (
            <Card
              key={notif._id}
              onClick={() => handleMarkRead(notif._id)}
              className={`p-4 border flex items-start gap-4 transition-all ${
                notif.isRead
                  ? 'bg-white/10 dark:bg-slate-900/10 border-white/20 dark:border-slate-850'
                  : 'bg-brand-50/20 dark:bg-brand-500/5 border-brand-500/15 shadow-neon-indigo cursor-pointer hover:bg-brand-50/30'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-900/60 shadow border border-white/20 shrink-0">
                {getTypeIcon(notif.type)}
              </div>

              <div className="flex-1 flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                    {!notif.isRead && <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>}
                    {notif.title}
                  </h4>
                  <span className="text-[9px] text-slate-400 font-bold">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                  {notif.message}
                </p>
              </div>

              {!notif.isRead && (
                <button
                  className="p-1 rounded-lg bg-brand-500/10 hover:bg-brand-500 text-brand-500 hover:text-white border border-brand-500/20 shadow-sm transition-all"
                  title="Mark Read"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
