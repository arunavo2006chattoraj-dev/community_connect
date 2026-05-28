import React from 'react';
import { Compass, BookOpen, Landmark, Award, ShieldCheck, MapPin, Users, Flame, ChevronRight, Check } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const LandingPage = () => {
  const stats = [
    { label: 'Active Reports', value: '142', icon: <Flame className="w-5 h-5 text-brand-500" /> },
    { label: 'Skill Swaps Matched', value: '389', icon: <Users className="w-5 h-5 text-royal-500" /> },
    { label: 'Volunteer Hours Logged', value: '1,420', icon: <Award className="w-5 h-5 text-brand-500" /> },
    { label: 'Local NGOs & Admins', value: '24', icon: <Landmark className="w-5 h-5 text-royal-500" /> }
  ];

  const features = [
    {
      title: 'Local Issue Reporter',
      description: 'Report civic complaints like potholes, broken streetlights, or illegal dumping. Pin coordinates on our vector GIS Map, upvote reports, and track real-time resolution timelines.',
      icon: <Compass className="w-6 h-6" />,
      color: 'from-royal-500 to-royal-700',
      badge: 'GIS Maps & AI',
      bullets: ['Simulated AI image analysis', 'Interactive coordinate drops', 'Government admin status log']
    },
    {
      title: 'Skill Exchange Hub',
      description: 'Swap knowledge in your community: teach guitar, learn coding, swap language lessons. Browse nearby matches, compute AI matching scores, schedule calendars, and log reputation reviews.',
      icon: <BookOpen className="w-6 h-6" />,
      color: 'from-brand-500 to-royal-600',
      badge: 'Interest Matching',
      bullets: ['Double-sided recommendation engine', 'Interactive slot scheduler', 'Mutual reviews & reputation']
    },
    {
      title: 'Volunteer Matchmaker',
      description: 'Discover volunteering projects posted by local NGOs. Earn hours, rise on the community leaderboard, unlock digital achievements, and download certified completion plaques.',
      icon: <Award className="w-6 h-6" />,
      color: 'from-brand-500 to-brand-700',
      badge: 'Civic Impact',
      bullets: ['Urgency-weighted boards', 'Gamified badging systems', 'Digital Certificate generator']
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden bg-white dark:bg-black text-slate-800 dark:text-slate-100 py-16 px-4">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-20 left-10 w-96 h-96 rounded-full bg-brand-500/10 dark:bg-brand-500/5 blur-[80px] animate-float"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-royal-500/10 dark:bg-royal-500/5 blur-[80px] animate-float animate-delay-200"></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto text-center flex flex-col items-center gap-6 relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-600 dark:text-brand-400 text-xs font-black uppercase tracking-widest animate-pulse">
          ✨ The Ultimate Neighborhood Utility
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight max-w-4xl">
          Empowering Communities to <span className="text-gradient">Connect, Solve & Grow</span>
        </h1>
        
        <p className="text-base sm:text-lg font-medium text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          CommunityConnect brings neighborhood issue reporting, peer-to-peer skill exchanging, and NGO volunteering together into a single, beautiful SaaS-style community dashboard.
        </p>

        <div className="flex gap-4 mt-4 flex-col sm:flex-row">
          <a href="/login">
            <Button className="px-8 py-3.5 text-base font-bold shadow-neon-royal">
              Enter Workspace <ChevronRight className="w-5 h-5" />
            </Button>
          </a>
          <a href="/about">
            <Button variant="secondary" className="px-8 py-3.5 text-base font-bold">
              Explore Our Mission
            </Button>
          </a>
        </div>

        {/* Dynamic Metric Counter Panels */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl mt-16 text-left">
          {stats.map((stat, idx) => (
            <Card key={idx} className="flex items-center gap-4 relative overflow-hidden group hover:border-brand-500/40" hoverable>
              <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-900/60 shadow border border-white/20 dark:border-slate-800/40 group-hover:scale-110 transition-transform">
                {stat.icon}
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-slate-800 dark:text-white">{stat.value}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{stat.label}</span>
              </div>
            </Card>
          ))}
        </div>

        {/* Main Features Grid */}
        <div className="w-full mt-24 text-left flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
            <h2 className="text-3xl font-black text-slate-800 dark:text-white">Three Modules. One Unified Experience.</h2>
            <p className="text-sm text-slate-400 font-semibold leading-relaxed">
              Explore the individual features that power local improvement and neighborhood collaboration daily.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto w-full">
            {features.map((feature, idx) => (
              <Card key={idx} className="flex flex-col gap-6 h-full relative overflow-hidden border border-white/35 dark:border-slate-800/60" hoverable>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feature.color} flex items-center justify-center text-white shadow-lg`}>
                  {feature.icon}
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-800 dark:text-white">{feature.title}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/25">
                      {feature.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{feature.description}</p>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-900 pt-4 mt-auto flex flex-col gap-2">
                  {feature.bullets.map((bullet, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span className="w-4 h-4 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center text-[9px] font-extrabold">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      {bullet}
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
