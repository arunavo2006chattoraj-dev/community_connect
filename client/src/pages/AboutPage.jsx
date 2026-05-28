import React from 'react';
import { Landmark, Compass, Award, Shield, Sparkles, Heart, Users, Target } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const AboutPage = () => {
  const values = [
    { title: 'Radical Inclusivity', description: 'Every citizen has a voice, regardless of role. We build platforms to empower both independent volunteers and large NGOs equally.', icon: <Heart className="w-5 h-5 text-brand-500" /> },
    { title: 'Total Transparency', description: 'Every reported pothole and water leak tracks public status histories, ensuring accountability across municipalities.', icon: <Compass className="w-5 h-5 text-royal-500" /> },
    { title: 'Gamified Growth', description: 'Civic achievements should be recognized. We reward active problem solvers with reputation levels and physical certificates.', icon: <Award className="w-5 h-5 text-brand-500" /> },
    { title: 'Local Sovereignty', description: 'Decentralized skill swaps bypass traditional services, connecting neighbors directly for direct knowledge sharing.', icon: <Users className="w-5 h-5 text-royal-500" /> }
  ];

  const milestones = [
    { date: 'Phase 1: Local Reporter', desc: 'Deploying coordinate pinning and AI categorizations to identify civic hazards.', active: true },
    { date: 'Phase 2: Skill Exchanges', desc: 'Fusing availability matches and real-time calendars for knowledge swaps.', active: true },
    { date: 'Phase 3: Volunteer Match', desc: 'Supporting NGO registries, completion approvals, and digital plaques.', active: true },
    { date: 'Phase 4: GIS AI Centers', desc: 'Compiling real-time district status lists and heatmaps for administrative actions.', active: true }
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-white dark:bg-black text-slate-800 dark:text-slate-100 py-16 px-4">
      {/* Glow Blobs */}
      <div className="absolute top-20 right-10 w-96 h-96 rounded-full bg-brand-500/10 dark:bg-brand-500/5 blur-[80px]"></div>

      <div className="max-w-5xl mx-auto flex flex-col gap-16 relative z-10 text-left">
        {/* Header Header */}
        <div className="text-center flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-600 dark:text-brand-400 text-xs font-black uppercase tracking-widest">
            <Target className="w-3.5 h-3.5" /> Our Vision
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-800 dark:text-white leading-tight">
            Building the Digital <span className="text-gradient">Infrastructure of Community</span>
          </h1>
          <p className="text-sm font-semibold text-slate-400 max-w-2xl text-center leading-relaxed">
            We believe that a thriving municipality is built on three essential pillars: active issue tracking, direct peer exchange, and organized volunteer networks.
          </p>
        </div>

        {/* Vision Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mt-4">
          <Card className="flex flex-col gap-4 border border-white/40 dark:border-slate-800/60 p-8">
            <h3 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500" />
              Why CommunityConnect?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Traditional municipal reporting portals are clunky, skill swapping is scattered across random boards, and NGO volunteering relies on legacy email lists. 
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              CommunityConnect fuses these vital resources into a modern, unified SaaS cockpit. By utilizing glassmorphic aesthetics, role-based workflows, and real-time Socket notifications, we elevate neighborhood participation into a premium, interactive engagement model.
            </p>
          </Card>

          {/* Interactive Milestone Roadmap */}
          <div className="flex flex-col gap-4 pl-4 border-l-2 border-brand-500/20">
            {milestones.map((m, idx) => (
              <div key={idx} className="relative flex flex-col gap-1 text-left pl-6 group">
                <span className="absolute left-[-25px] top-1.5 w-3 h-3 rounded-full bg-brand-500 border-2 border-white dark:border-black group-hover:scale-125 transition-transform shadow-neon-royal"></span>
                <span className="text-xs font-extrabold text-slate-800 dark:text-white">{m.date}</span>
                <span className="text-[11px] font-medium text-slate-400">{m.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Values Section */}
        <div className="flex flex-col gap-8 mt-8">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white text-center">Core Cultural Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((v, idx) => (
              <Card key={idx} className="flex gap-4 border border-white/20 dark:border-slate-800/50" hoverable>
                <div className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-white/30 dark:border-slate-800/60 shadow h-fit">
                  {v.icon}
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-black text-slate-800 dark:text-white">{v.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{v.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
