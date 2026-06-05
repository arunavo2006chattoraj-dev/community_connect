import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Award, FileBadge, Calendar, Trophy, Compass, FileText } from 'lucide-react';

export const VolunteerDashboard = ({ apiBaseUrl, getAuthHeaders, onViewChange }) => {
  const { user } = useAuth();
  
  const [applications, setApplications] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVolunteerData = async () => {
      try {
        const [resApps, resLeader] = await Promise.all([
          fetch(`${apiBaseUrl}/volunteers/my-applications`, { headers: getAuthHeaders() }),
          fetch(`${apiBaseUrl}/volunteers/leaderboard`, { headers: getAuthHeaders() })
        ]);

        if (resApps.ok) {
          setApplications(await resApps.json());
        }
        if (resLeader.ok) {
          setLeaderboard(await resLeader.json());
        }
      } catch (err) {
        console.warn('Backend down. Using mock fallback leaderboard...', err.message);
        setApplications([
          { _id: 'app1', eventTitle: 'Park Cleanup & Gardening', ngoName: 'Green Spaces Coalition', status: 'Completed', hoursLogged: 4, updatedAt: new Date() },
          { _id: 'app2', eventTitle: 'Shelter Meal Distribution', ngoName: 'Hope soup Kitchen', status: 'Approved', hoursLogged: 0, updatedAt: new Date() }
        ]);
        setLeaderboard([
          { _id: 'v1', name: 'Arunavo Sarkar', volunteerHours: 24, reputationScore: 240 },
          { _id: 'v2', name: 'Elena Rostova', volunteerHours: 18, reputationScore: 180 },
          { _id: 'v3', name: 'Kenji Sato', volunteerHours: 12, reputationScore: 120 }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchVolunteerData();
  }, [user, apiBaseUrl]);

  const completedOpps = applications.filter(app => app.status === 'Completed');

  const getRankEmoji = (idx) => {
    if (idx === 0) return '🥇';
    if (idx === 1) return '🥈';
    if (idx === 2) return '🥉';
    return `${idx + 1}`;
  };

  return (
    <div className="flex flex-col gap-6 text-left w-full">
      {/* HUD Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          Volunteer Command Center
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          Track volunteer hours, review certificate records, and monitor leaderboard standings.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40 bg-gradient-to-tr from-brand-600/5 to-indigo-500/5">
          <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Logged Hours</span>
          <span className="text-3xl font-black text-brand-500">{user.volunteerHours || 0} Hours</span>
        </Card>
        <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
          <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Assignments Completed</span>
          <span className="text-3xl font-black text-emerald-500">{completedOpps.length} Projects</span>
        </Card>
        <Card className="flex flex-col gap-1 border border-white/20 dark:border-slate-800/40">
          <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Reputation Level</span>
          <span className="text-3xl font-black text-indigo-500">{user.reputationScore || 100} Points</span>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Active Gigs & Certificates */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Certificates vault */}
          <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <FileBadge className="w-4 h-4 text-brand-500" />
                Certificates Vault
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              {completedOpps.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-semibold">
                  📜 No certificates issued yet. Certificates unlock once an NGO approves your hours for a completed task!
                </div>
              ) : (
                completedOpps.map(app => (
                  <div key={app._id} className="flex items-center justify-between p-4 rounded-xl border border-white/30 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/10">
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-200">{app.eventTitle}</span>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">NGO: {app.ngoName} • Hour Count: {app.hoursLogged}h</span>
                    </div>
                    <button
                      onClick={() => onViewChange('certificate', app._id)}
                      className="px-3.5 py-2 text-[10px] font-black uppercase tracking-wider bg-brand-500 text-white hover:bg-brand-600 rounded-xl transition-all shadow-neon-indigo"
                    >
                      Download Plaque
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Active Duties */}
          <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-500" />
                Active Volunteer Assignments
              </h3>
              <button
                onClick={() => onViewChange('opportunities')}
                className="text-[10px] font-bold text-brand-500 uppercase hover:underline"
              >
                Browse Board
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {applications.filter(app => app.status !== 'Completed').length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 font-semibold">
                  No active volunteer requests. Visit the gig board to apply!
                </div>
              ) : (
                applications
                  .filter(app => app.status !== 'Completed')
                  .map(app => (
                    <div key={app._id} className="flex items-center justify-between p-3 rounded-xl border border-white/30 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/10">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{app.eventTitle}</span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">NGO: {app.ngoName}</span>
                      </div>
                      <Badge type={app.status === 'Approved' ? 'success' : app.status === 'Rejected' ? 'danger' : 'warning'}>
                        {app.status}
                      </Badge>
                    </div>
                  ))
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Leaderboard & Gamification Achievements */}
        <div className="flex flex-col gap-6">
          {/* Gamified Achievements Progress */}
          <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-brand-500" />
                Hour Milestones
              </h3>
            </div>
            
            <div className="flex flex-col gap-3.5 py-1">
              {/* Bronze */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🥉</span>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">Bronze Helper</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Reach 10 Hours</span>
                  </div>
                </div>
                <Badge type={(user.volunteerHours || 0) >= 10 ? 'success' : 'info'}>
                  {(user.volunteerHours || 0) >= 10 ? 'Unlocked' : `${user.volunteerHours || 0}/10h`}
                </Badge>
              </div>

              {/* Silver */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🥈</span>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">Silver Server</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Reach 50 Hours</span>
                  </div>
                </div>
                <Badge type={(user.volunteerHours || 0) >= 50 ? 'success' : 'info'}>
                  {(user.volunteerHours || 0) >= 50 ? 'Unlocked' : `${user.volunteerHours || 0}/50h`}
                </Badge>
              </div>

              {/* Gold */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🥇</span>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">Golden Pillar</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Reach 100 Hours</span>
                  </div>
                </div>
                <Badge type={(user.volunteerHours || 0) >= 100 ? 'success' : 'info'}>
                  {(user.volunteerHours || 0) >= 100 ? 'Unlocked' : `${user.volunteerHours || 0}/100h`}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Civic Leaderboard */}
          <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                Civic Leaderboard
              </h3>
            </div>

            <div className="flex flex-col gap-3 text-left">
              {leaderboard.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs font-semibold">
                  No active rankings. Be the first to log hours!
                </div>
              ) : (
                [...leaderboard]
                  .sort((a, b) => {
                    const hoursA = parseFloat(a.volunteerHours) || 0;
                    const hoursB = parseFloat(b.volunteerHours) || 0;
                    if (hoursB !== hoursA) {
                      return hoursB - hoursA;
                    }
                    const repA = parseFloat(a.reputationScore) || 0;
                    const repB = parseFloat(b.reputationScore) || 0;
                    return repB - repA;
                  })
                  .map((item, idx) => (
                    <div key={item._id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100/50 dark:border-slate-900/50 last:border-b-0">
                      <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300">
                        <span className="w-5 text-center font-black">{getRankEmoji(idx)}</span>
                        <span className="truncate max-w-[120px]">{item.name}</span>
                      </div>
                      <span className="font-extrabold text-brand-500">{item.volunteerHours} hrs</span>
                    </div>
                  ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
