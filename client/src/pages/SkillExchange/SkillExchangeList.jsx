import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MessageSquare, Users, BookOpen, Calendar, Send, Sparkles, Star, Shield, PlusCircle, Smile } from 'lucide-react';

export const SkillExchangePage = () => {
  const { user, getAuthHeaders, apiBaseUrl } = useAuth();

  const [profiles, setProfiles] = useState([]);
  const [requests, setRequests] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  
  const [activeRequest, setActiveRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form profile state
  const [offered, setOffered] = useState('');
  const [wanted, setWanted] = useState('');
  const [availability, setAvailability] = useState('Weekends');
  const [bio, setBio] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Form chat state
  const [chatText, setChatText] = useState('');

  // Form schedule state
  const [meetDate, setMeetDate] = useState('');
  const [meetTime, setMeetTime] = useState('');
  const [meetPlatform, setMeetPlatform] = useState('Google Meet');
  const [meetNotes, setMeetNotes] = useState('');
  const [showScheduler, setShowScheduler] = useState(false);

  const fetchSkillData = async () => {
    try {
      const [resProfiles, resRequests] = await Promise.all([
        fetch(`${apiBaseUrl}/skills/profiles`, { headers: getAuthHeaders() }),
        fetch(`${apiBaseUrl}/skills/requests`, { headers: getAuthHeaders() })
      ]);

      if (resProfiles.ok) {
        const pList = await resProfiles.json();
        setProfiles(pList);
        
        // Find my profile in registry
        try {
          const resMe = await fetch(`${apiBaseUrl}/skills/profile/${user._id}`, { headers: getAuthHeaders() });
          if (resMe.ok) {
            const data = await resMe.json();
            setMyProfile(data);
            setOffered(data.skillsOffered.join(', '));
            setWanted(data.skillsWanted.join(', '));
            setAvailability(data.availability);
            setBio(data.bio);
          }
        } catch (e) {
          console.warn('My profile is missing. Create one now.');
        }
      }

      if (resRequests.ok) {
        const rList = await resRequests.json();
        setRequests(rList);
        
        // Update active request ref if open
        if (activeRequest) {
          const fresh = rList.find(r => r._id === activeRequest._id);
          if (fresh) setActiveRequest(fresh);
        }
      }
    } catch (err) {
      console.warn('Backend disconnected. Scaffolding skill exchange mocks...', err.message);
      // Load gorgeous mock swap directories
      setMyProfile({ userId: 'u_me', userName: user?.name || 'Arunavo', skillsOffered: ['Coding', 'React'], skillsWanted: ['Guitar', 'Singing'], availability: 'Weekends' });
      setProfiles([
        { _id: 'p1', userId: 'u1', userName: 'Aisha Rahman', skillsOffered: ['Guitar Playing', 'Music Scales'], skillsWanted: ['Coding', 'Websites'], availability: 'Weekends', matchScore: 100, bio: 'Acoustic classical guitar player for 10 years.' },
        { _id: 'p2', userId: 'u2', userName: 'Elena Rostova', skillsOffered: ['French Tutoring', 'Conversational ESL'], skillsWanted: ['React', 'Cooking'], availability: 'Flexible', matchScore: 50, bio: 'Native French speaker from Paris. Happy to match!' }
      ]);
      setRequests([
        {
          _id: 'r1',
          senderId: 'u_me',
          senderName: user?.name || 'Arunavo',
          receiverId: 'u1',
          receiverName: 'Aisha Rahman',
          offeredSkill: 'Coding',
          wantedSkill: 'Guitar Playing',
          status: 'Accepted',
          chatHistory: [
            { _id: 'm1', senderId: 'u1', senderName: 'Aisha Rahman', text: 'Hey Arunavo! I saw you offer Coding. I want to build a small React blog.', createdAt: new Date() },
            { _id: 'm2', senderId: 'u_me', senderName: user?.name || 'Arunavo', text: 'Perfect! I can help you with that. Can you teach me basic fingerpicking?', createdAt: new Date() }
          ],
          meetingDetails: { isScheduled: false }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkillData();
  }, [apiBaseUrl]);

  // Periodic refresher to sync chat messages instantly
  useEffect(() => {
    if (!activeRequest) return;
    const interval = setInterval(() => {
      fetchSkillData();
    }, 3000);
    return () => clearInterval(interval);
  }, [activeRequest]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!offered || !wanted) {
      setProfileError('Offered and wanted skills fields cannot be blank.');
      return;
    }

    setSavingProfile(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const res = await fetch(`${apiBaseUrl}/skills/profile`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          skillsOffered: offered,
          skillsWanted: wanted,
          availability,
          bio
        })
      });

      if (res.ok) {
        setProfileSuccess('Skill profile locked successfully!');
        fetchSkillData();
      } else {
        const errData = await res.json();
        throw new Error(errData.message || 'Saving profile failed');
      }
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleInitiateRequest = async (receiverId, offeredSkill, wantedSkill) => {
    try {
      const res = await fetch(`${apiBaseUrl}/skills/requests`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          receiverId,
          offeredSkill,
          wantedSkill
        })
      });

      if (res.ok) {
        fetchSkillData();
      } else {
        const errData = await res.json();
        alert(`Request failed: ${errData.message}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      const res = await fetch(`${apiBaseUrl}/skills/requests/${requestId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: 'Accepted' })
      });
      if (res.ok) {
        fetchSkillData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteRequest = async (requestId) => {
    try {
      const res = await fetch(`${apiBaseUrl}/skills/requests/${requestId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: 'Completed' })
      });
      if (res.ok) {
        fetchSkillData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatText || !activeRequest) return;

    try {
      const res = await fetch(`${apiBaseUrl}/skills/requests/${activeRequest._id}/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text: chatText })
      });

      if (res.ok) {
        const data = await res.json();
        setChatText('');
        setActiveRequest(data);
        fetchSkillData();
      }
    } catch (err) {
      // Offline fallback chat log
      const mockMsg = {
        _id: Date.now().toString(),
        senderId: user?._id || 'u_me',
        senderName: user?.name || 'Arunavo',
        text: chatText,
        createdAt: new Date()
      };
      const updated = { ...activeRequest, chatHistory: [...activeRequest.chatHistory, mockMsg] };
      setActiveRequest(updated);
      setRequests(prev => prev.map(r => (r._id === activeRequest._id ? updated : r)));
      setChatText('');
    }
  };

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();
    if (!meetDate || !meetTime || !meetPlatform || !activeRequest) return;

    try {
      const res = await fetch(`${apiBaseUrl}/skills/requests/${activeRequest._id}/schedule`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          date: meetDate,
          time: meetTime,
          platform: meetPlatform,
          notes: meetNotes
        })
      });

      if (res.ok) {
        const data = await res.json();
        setActiveRequest(data);
        setShowScheduler(false);
        setMeetNotes('');
        fetchSkillData();
      }
    } catch (err) {
      // Offline fallback scheduler
      const mockMeet = { date: meetDate, time: meetTime, platform: meetPlatform, notes: meetNotes, isScheduled: true };
      const updated = { ...activeRequest, meetingDetails: mockMeet };
      setActiveRequest(updated);
      setRequests(prev => prev.map(r => (r._id === activeRequest._id ? updated : r)));
      setShowScheduler(false);
      setMeetNotes('');
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left w-full">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          Community Skill Swap Hub
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          Match your expertise, exchange knowledge, schedule classes, and earn reputation points.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Columns: Directory & Active chats */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Swap Chat dashboard */}
          {activeRequest ? (
            <Card className="border border-brand-500/20 bg-brand-500/5 p-6 flex flex-col gap-4 text-left relative h-[500px]">
              <button
                onClick={() => setActiveRequest(null)}
                className="absolute top-4 right-4 text-xs font-extrabold text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                ✖ Exit Chat
              </button>

              {/* Chat partner HUD */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900 pr-12">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-slate-800 dark:text-white">
                    {activeRequest.senderId === user?._id ? activeRequest.receiverName : activeRequest.senderName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">
                    Swapping: {activeRequest.wantedSkill} for {activeRequest.offeredSkill}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Badge type={activeRequest.status === 'Accepted' ? 'success' : 'info'}>
                    {activeRequest.status}
                  </Badge>
                  {activeRequest.status === 'Accepted' && (
                    <button
                      onClick={() => handleCompleteRequest(activeRequest._id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[9px] font-black uppercase tracking-wider shadow"
                    >
                      Complete Swap
                    </button>
                  )}
                </div>
              </div>

              {/* Chat Body Grid */}
              <div className="flex-1 flex gap-4 overflow-hidden h-full">
                {/* Messages Feed */}
                <div className="flex-1 flex flex-col justify-between overflow-hidden">
                  <div className="flex-1 overflow-y-auto flex flex-col gap-3 py-2 pr-1">
                    {activeRequest.chatHistory.length === 0 ? (
                      <div className="text-center py-16 text-[10px] text-slate-400 font-bold">
                        Start the swap conversation! Set times or outline study topics.
                      </div>
                    ) : (
                      activeRequest.chatHistory.map(m => {
                        const isMe = m.senderId === user?._id || m.senderId === 'u_me';
                        return (
                          <div
                            key={m._id}
                            className={`flex flex-col gap-0.5 max-w-[70%] text-xs p-2.5 rounded-2xl ${
                              isMe
                                ? 'self-end bg-brand-600 text-white rounded-tr-none'
                                : 'self-start bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800/40 rounded-tl-none'
                            }`}
                          >
                            <span className="font-extrabold text-[9px] opacity-75">{m.senderName}</span>
                            <p className="leading-relaxed font-semibold">{m.text}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-900">
                    <div className="flex-1">
                      <Input
                        placeholder="Type swap message..."
                        value={chatText}
                        onChange={(e) => setChatText(e.target.value)}
                      />
                    </div>
                    <Button type="submit">
                      <Send className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setShowScheduler(!showScheduler)}
                      title="Schedule Meeting"
                    >
                      <Calendar className="w-4 h-4" />
                    </Button>
                  </form>
                </div>

                {/* Schedulers Panels */}
                {(showScheduler || activeRequest.meetingDetails?.isScheduled) && (
                  <div className="w-64 border-l border-slate-100 dark:border-slate-900 pl-4 overflow-y-auto flex flex-col gap-4 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-brand-500" />
                      Class Schedule
                    </span>

                    {activeRequest.meetingDetails?.isScheduled ? (
                      <div className="p-3.5 rounded-xl border border-brand-500/20 bg-brand-500/5 flex flex-col gap-2">
                        <span className="text-[10px] font-black text-slate-800 dark:text-slate-200">Session Locked!</span>
                        <div className="flex flex-col text-[10px] text-slate-500 font-semibold gap-0.5 leading-relaxed">
                          <div>📅 {activeRequest.meetingDetails.date}</div>
                          <div>⏰ {activeRequest.meetingDetails.time}</div>
                          <div>🔗 {activeRequest.meetingDetails.platform}</div>
                          {activeRequest.meetingDetails.notes && <div className="italic mt-1">"{activeRequest.meetingDetails.notes}"</div>}
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleScheduleMeeting} className="flex flex-col gap-2.5 bg-white/20 dark:bg-slate-900/10 p-3 rounded-xl border border-white/20">
                        <Input
                          label="Meeting Date"
                          type="date"
                          value={meetDate}
                          onChange={(e) => setMeetDate(e.target.value)}
                        />
                        <Input
                          label="Meeting Time"
                          type="time"
                          value={meetTime}
                          onChange={(e) => setMeetTime(e.target.value)}
                        />
                        <Input
                          label="Platform / Location"
                          placeholder="Zoom link or park name"
                          value={meetPlatform}
                          onChange={(e) => setMeetPlatform(e.target.value)}
                        />
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase ml-1">Agenda Notes</label>
                          <textarea
                            placeholder="Add study items..."
                            value={meetNotes}
                            onChange={(e) => setMeetNotes(e.target.value)}
                            rows="2"
                            className="glass-input text-[11px] p-2"
                          />
                        </div>
                        <Button type="submit" className="w-full text-[9px] font-bold py-2 mt-1">
                          Lock Session
                        </Button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ) : (
            /* Browse matches directory */
            <div className="flex flex-col gap-6">
              {/* Requests alert ledger */}
              {requests.filter(r => r.status === 'Pending' && r.receiverId === user?._id).length > 0 && (
                <Card className="border-2 border-brand-500 bg-brand-500/5 p-4 flex flex-col gap-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400 flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
                    Incoming Exchange Proposals
                  </span>
                  
                  {requests
                    .filter(r => r.status === 'Pending' && r.receiverId === user?._id)
                    .map(r => (
                      <div key={r._id} className="flex items-center justify-between bg-white/40 dark:bg-slate-900/30 p-3 rounded-xl border border-white/20 text-xs">
                        <div className="flex flex-col">
                          <span className="font-extrabold text-slate-700 dark:text-slate-300">{r.senderName}</span>
                          <span className="text-[10px] text-slate-400 font-semibold">Wants your "{r.wantedSkill}" for "{r.offeredSkill}"</span>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleAcceptRequest(r._id)}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold shadow"
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    ))}
                </Card>
              )}

              {/* Profiles Matching Feed grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profiles.length === 0 ? (
                  <div className="col-span-2 text-center py-16 text-xs text-slate-400 font-semibold">
                    No matching users in district yet. Be the first to configure swap profiles!
                  </div>
                ) : (
                  profiles.map(p => (
                    <Card key={p._id} className="flex flex-col gap-5 border border-white/30 dark:border-slate-800/50" hoverable>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={p.userAvatar}
                            alt={p.userName}
                            onError={(e) => { e.target.src = '/uploads/default-avatar.png'; }}
                            className="w-8 h-8 rounded-lg object-cover"
                          />
                          <div className="flex flex-col">
                            <span className="text-xs font-black text-slate-800 dark:text-white">{p.userName}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">🎯 {p.locationName}</span>
                          </div>
                        </div>
                        
                        <span className="px-2.5 py-1 rounded-xl text-[10px] font-extrabold bg-brand-500/10 text-brand-500 border border-brand-500/20 shadow-neon-indigo">
                          {p.matchScore || 100}% AI Match
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 text-[10px] leading-relaxed text-slate-500">
                        <div>
                          <span className="font-black text-slate-600 dark:text-slate-400 uppercase tracking-wide">Offers: </span>
                          {p.skillsOffered.map((s, i) => <Badge key={i} className="text-[8px] tracking-wide ml-0.5">{s}</Badge>)}
                        </div>
                        <div>
                          <span className="font-black text-slate-600 dark:text-slate-400 uppercase tracking-wide">Wants: </span>
                          {p.skillsWanted.map((s, i) => <Badge key={i} type="warning" className="text-[8px] tracking-wide ml-0.5">{s}</Badge>)}
                        </div>
                        {p.bio && <div className="italic mt-1 truncate border-t border-slate-100/50 pt-2 font-semibold">"{p.bio}"</div>}
                      </div>

                      {/* Proposals trigger buttons */}
                      <div className="flex gap-2 mt-1">
                        <Button
                          onClick={() => handleInitiateRequest(p.userId, myProfile?.skillsOffered[0] || 'Coding', p.skillsOffered[0])}
                          disabled={!myProfile}
                          className="flex-1 py-2 text-[10px] font-black uppercase tracking-wider"
                        >
                          Request Swap
                        </Button>
                        
                        {/* Check active chats */}
                        {requests.some(r => r.status === 'Accepted' && (r.senderId === p.userId || r.receiverId === p.userId)) && (
                          <Button
                            onClick={() => {
                              const match = requests.find(r => r.status === 'Accepted' && (r.senderId === p.userId || r.receiverId === p.userId));
                              setActiveRequest(match);
                            }}
                            variant="secondary"
                            className="py-2 px-3 text-[10px] font-black uppercase"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Setup Profile form */}
        <div className="flex flex-col gap-6">
          <Card className="border border-white/40 dark:border-slate-800/60 p-6 flex flex-col gap-4 text-left">
            <div className="flex items-center gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-900">
              <PlusCircle className="w-4 h-4 text-brand-500" />
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                Setup Swap Profile
              </h3>
            </div>

            {profileError && (
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[10px] font-bold">
                ⚠️ {profileError}
              </div>
            )}
            {profileSuccess && (
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-bold">
                ✅ {profileSuccess}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="flex flex-col gap-3.5">
              <Input
                label="Skills Offered (comma separated)"
                placeholder="e.g. Coding, Python, Web dev"
                value={offered}
                onChange={(e) => setOffered(e.target.value)}
              />

              <Input
                label="Skills Wanted (comma separated)"
                placeholder="e.g. Guitar, French Cooking"
                value={wanted}
                onChange={(e) => setWanted(e.target.value)}
              />

              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                  Availability Slots
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="glass-input text-xs cursor-pointer"
                >
                  <option value="Weekends">Weekends</option>
                  <option value="Evenings">Evenings</option>
                  <option value="Flexible">Flexible Slots</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                  Swap Biography
                </label>
                <textarea
                  placeholder="Tell neighbors what you offer and what you are hoping to learn..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows="3"
                  className="glass-input text-xs"
                />
              </div>

              <Button type="submit" loading={savingProfile} className="w-full uppercase font-black text-[10px] tracking-wider py-3 mt-1.5">
                Save Profile
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SkillExchangePage;
