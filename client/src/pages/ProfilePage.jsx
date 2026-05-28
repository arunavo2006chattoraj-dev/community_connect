import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { User, Award, Shield, Landmark, Mail, Calendar, Sparkles } from 'lucide-react';

export const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  const getRoleBadgeType = (role) => {
    if (role === 'Government') return 'critical';
    if (role === 'NGO') return 'success';
    if (role === 'Volunteer') return 'brand';
    return 'info';
  };

  return (
    <div className="flex flex-col gap-6 text-left w-full max-w-4xl mx-auto py-4">
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-slate-900 pb-3">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          District Citizen Card
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          Manage your personal credentials, review reputation achievements, and audit active badges.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left Column: Avatar & Bio */}
        <Card className="border border-white/40 dark:border-slate-800/60 p-6 flex flex-col items-center gap-4 text-center">
          <img
            src={user.avatar}
            alt={user.name}
            onError={(e) => { e.target.src = '/uploads/default-avatar.png'; }}
            className="w-24 h-24 rounded-2xl object-cover ring-4 ring-brand-500/20 shadow-2xl"
          />

          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-black text-slate-800 dark:text-white leading-tight">{user.name}</h3>
            <Badge type={getRoleBadgeType(user.role)} className="mx-auto w-fit font-black text-[9px] tracking-widest mt-1">
              🛡️ {user.role} Account
            </Badge>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed italic bg-white/20 dark:bg-slate-900/10 p-3 rounded-xl border border-white/20 dark:border-slate-850">
            "{user.bio || 'Happy to connect and improve the neighborhood!'}"
          </p>

          <div className="w-full border-t border-slate-100 dark:border-slate-900 pt-3 flex flex-col gap-2 text-left text-[11px] font-semibold text-slate-500">
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-brand-500 shrink-0" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-brand-500 shrink-0" />
              <span>📍 {user.location?.name || 'CD 7 District'}</span>
            </div>
          </div>
        </Card>

        {/* Right Columns: Ranks & Achievements */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="flex flex-col gap-0.5 border border-white/20 dark:border-slate-850 text-center">
              <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Reputation</span>
              <span className="text-xl font-black text-brand-500">{user.reputationScore || 100} ⭐</span>
            </Card>
            <Card className="flex flex-col gap-0.5 border border-white/20 dark:border-slate-850 text-center">
              <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Service Hours</span>
              <span className="text-xl font-black text-emerald-500">{user.volunteerHours || 0}h</span>
            </Card>
            <Card className="flex flex-col gap-0.5 border border-white/20 dark:border-slate-850 text-center">
              <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Badges</span>
              <span className="text-xl font-black text-indigo-500">{user.badges?.length || 1} 🛡️</span>
            </Card>
          </div>

          {/* Badges plaque grid */}
          <Card className="border border-white/40 dark:border-slate-800/60 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-brand-500" />
                Audited Achievement Badges
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.badges?.map((badge, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border border-white/30 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/10 flex items-center gap-3"
                  title={`Awarded: ${new Date(badge.awardedAt).toLocaleDateString()}`}
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{badge.name}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                      Awarded: {new Date(badge.awardedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )) || (
                <div className="col-span-2 text-center py-6 text-slate-400 text-xs font-semibold">
                  🎉 Scaffold your profile to earn badges!
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
