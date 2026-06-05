import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { BookOpen, Trophy, Landmark, Award, CheckCircle, Shield } from 'lucide-react';

export const VolunteerOpportunitiesPage = ({ focusMode = 'opportunities' }) => {
  const { user, getAuthHeaders, apiBaseUrl } = useAuth();

  const [events, setEvents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appliedSuccessId, setAppliedSuccessId] = useState(null);

  const fetchVolunteerData = async () => {
    try {
      const [resEvents, resApps, resLeader] = await Promise.all([
        fetch(`${apiBaseUrl}/volunteers/events`, { headers: getAuthHeaders() }),
        fetch(`${apiBaseUrl}/volunteers/my-applications`, { headers: getAuthHeaders() }),
        fetch(`${apiBaseUrl}/volunteers/leaderboard`, { headers: getAuthHeaders() })
      ]);

      if (resEvents.ok) setEvents(await resEvents.json());
      if (resApps.ok) setApplications(await resApps.json());
      if (resLeader.ok) setLeaderboard(await resLeader.json());
    } catch (err) {
      console.warn('Backend offline. Loading volunteer matches seed mockup...', err.message);
      setEvents([
        {
          _id: 'ev1',
          title: 'Community Food Bank Packing',
          description: 'Help pack nutritious emergency grocery boxes for senior citizens and low-income families in CD 7.',
          ngoId: 'ngo1',
          ngoName: 'Hope Soup Kitchen',
          requiredSkills: ['Heavy Lifting', 'Packing'],
          volunteerCountNeeded: 10,
          joinedCount: 4,
          urgency: 'Today Only',
          dateTime: 'May 25, 2026 at 9:00 AM',
          location: 'Central Food Distribution Warehouse',
          imageUrl: '/uploads/volunteer-default.png'
        },
        {
          _id: 'ev2',
          title: 'Tree Planting & Park Beautification',
          description: 'Dig holes, plant native oak saplings, and spread cedar mulch to restore our district green belt.',
          ngoId: 'ngo2',
          ngoName: 'Green Spaces Coalition',
          requiredSkills: ['Gardening', 'Digging'],
          volunteerCountNeeded: 15,
          joinedCount: 6,
          urgency: 'High Priority',
          dateTime: 'June 5, 2026 at 10:00 AM',
          location: 'City Greenbelt Preserve',
          imageUrl: '/uploads/volunteer-default.png'
        }
      ]);
      setApplications([
        { _id: 'app1', eventId: 'ev1', status: 'Completed', hoursLogged: 3.5 }
      ]);
      setLeaderboard([
        { _id: 'l1', name: 'Arunavo Sarkar', volunteerHours: 28.5, reputationScore: 285 },
        { _id: 'l2', name: 'Elena Rostova', volunteerHours: 18, reputationScore: 180 },
        { _id: 'l3', name: 'Kenji Sato', volunteerHours: 12.5, reputationScore: 125 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteerData();
  }, [apiBaseUrl]);

  const handleApply = async (eventId) => {
    if (user.role !== 'Volunteer' && user.role !== 'Citizen') {
      alert('Only registered Volunteers or Citizens can apply to events.');
      return;
    }

    try {
      const res = await fetch(`${apiBaseUrl}/volunteers/events/${eventId}/apply`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      if (res.ok) {
        setAppliedSuccessId(eventId);
        fetchVolunteerData(); // Refresh HUD
        setTimeout(() => setAppliedSuccessId(null), 3000);
      } else {
        const errData = await res.json();
        alert(`Application Error: ${errData.message}`);
      }
    } catch (err) {
      // Offline fallback application
      setAppliedSuccessId(eventId);
      const mockApp = { _id: Date.now().toString(), eventId, eventTitle: 'Mock Campaign', ngoId: 'ngo1', ngoName: 'Hope Soup Kitchen', status: 'Pending' };
      setApplications(prev => [...prev, mockApp]);
      setTimeout(() => setAppliedSuccessId(null), 3000);
    }
  };

  const getUrgencyBadge = (urgency) => {
    if (urgency === 'Today Only') {
      return (
        <Badge type="danger" className="animate-pulse">
          🔥 Today Only
        </Badge>
      );
    }
    if (urgency === 'Urgent') {
      return (
        <Badge type="warning" className="animate-pulse">
          ⚡ Urgent
        </Badge>
      );
    }
    return <Badge type="brand">🛡️ High Priority</Badge>;
  };

  const isAlreadyApplied = (eventId) => {
    return applications.some(app => app.eventId === eventId);
  };

  const getRankBadge = (idx) => {
    if (idx === 0) return '🏆';
    if (idx === 1) return '🥈';
    if (idx === 2) return '🥉';
    return `${idx + 1}`;
  };

  return (
    <div className="flex flex-col gap-6 text-left w-full">
      {/* HUD Title */}
      <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-slate-900 pb-4">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          {focusMode === 'opportunities' ? 'District Volunteer Matchmaker' : 'Municipal Civic Leaderboard'}
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          {focusMode === 'opportunities' 
            ? 'Apply to critical tasks, earn digital plaques, and help NGOs resolve neighborhood demands.' 
            : 'Track the top volunteer citizens, log hours, and build reputation standings within the district.'}
        </p>
      </div>

      {/* Conditional Layouts based on active view */}
      <div className="w-full">
        {focusMode === 'opportunities' ? (
          /* "Browse Gigs" View */
          <div className="flex flex-col gap-6">
            <Card className="border border-white/40 dark:border-slate-800/60 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5 font-sans">
                  <BookOpen className="w-4 h-4 text-brand-500" />
                  Active Volunteer Opportunities
                </h3>
              </div>

              {/* Opportunities List Feed */}
              <div className="flex flex-col gap-4">
                {events.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400 font-semibold">
                    No active volunteer opportunities available at the moment.
                  </div>
                ) : (
                  events.map(event => (
                    <Card
                      key={event._id}
                      className="p-5 border border-white/30 dark:border-slate-800/50 flex flex-col sm:flex-row gap-5 rounded-none"
                      hoverable
                    >
                      {/* Flyer Graphic */}
                      <div className="w-full sm:w-32 h-24 rounded-none bg-brand-500/10 border border-brand-500/20 shrink-0 relative flex items-center justify-center text-brand-500">
                        <Landmark className="w-8 h-8" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex flex-col gap-2 justify-between">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <h4 className="text-xs font-black text-slate-800 dark:text-white line-clamp-1">
                              {event.title}
                            </h4>
                            {getUrgencyBadge(event.urgency)}
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase truncate">
                            NGO: {event.ngoName} • Required: {event.requiredSkills.join(', ')}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2 mt-1">
                            {event.description}
                          </p>
                        </div>

                        {/* Info and button */}
                        <div className="flex items-center justify-between border-t border-slate-100/50 dark:border-slate-900/50 pt-3 mt-1 flex-wrap gap-2 text-[10px] font-bold text-slate-400">
                          <div className="flex flex-col gap-0.5 text-left font-semibold">
                            <div>📅 {event.dateTime}</div>
                            <div>📍 {event.location}</div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-[9px] uppercase font-black text-slate-400">
                              {event.joinedCount || 0}/{event.volunteerCountNeeded} joined
                            </span>
                            
                            {isAlreadyApplied(event._id) ? (
                              <div className="px-4 py-2 text-[9px] font-black uppercase text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 rounded-none flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> Applied
                              </div>
                            ) : (
                              <Button
                                onClick={() => handleApply(event._id)}
                                className="py-2.5 px-4 text-[9px] font-black uppercase tracking-wider rounded-none"
                                variant={appliedSuccessId === event._id ? 'success' : 'primary'}
                              >
                                {appliedSuccessId === event._id ? 'Joining...' : 'Apply Instantly'}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </Card>
          </div>
        ) : (
          /* "Civic Leaderboard" View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Leaderboard Rankings */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <Card className="border border-white/40 dark:border-slate-800/60 p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5 font-sans">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    District Ranks Standings
                  </h3>
                </div>

                {/* Leaderboard list */}
                <div className="flex flex-col gap-3">
                  {leaderboard.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400 font-semibold">
                      Pending ranks calculation...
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
                        <div key={item._id} className="flex items-center justify-between p-3.5 rounded-none border border-white/30 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/10 text-xs">
                          <div className="flex items-center gap-3">
                            <span className="text-base font-black w-6 text-center">{getRankBadge(idx)}</span>
                            <div className="flex flex-col text-left">
                              <span className="font-black text-slate-800 dark:text-slate-200">{item.name}</span>
                              <span className="text-[9px] text-slate-400 font-bold uppercase">Reputation: {item.reputationScore} pt</span>
                            </div>
                          </div>
                          <span className="font-black text-brand-500">{item.volunteerHours} Hrs Logged</span>
                        </div>
                      ))
                  )}
                </div>
              </Card>
            </div>

            {/* Achievement Tip Widget */}
            <div className="flex flex-col gap-6">
              <Card className="border border-brand-500/20 bg-brand-500/5 p-5 text-left flex flex-col gap-3 rounded-none">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-brand-500" />
                  Civic Leaderboard Rules
                </span>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 font-semibold">
                  Top volunteers receive municipal civic commendations monthly. Join High Priority tasks to earn double reputation multiplier boosts! Ranks recalculate in real-time as volunteer hours are approved.
                </p>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VolunteerOpportunitiesPage;
