import React from 'react';
import { Landmark, Compass, Award, Shield, Sparkles, Heart, Users, Target, Check } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const AboutPage = () => {
  const values = [
    { title: 'Radical Inclusivity', description: 'Every citizen has a voice, regardless of role. We build platforms to empower both independent volunteers and large NGOs equally.', icon: <Heart className="w-5 h-5 text-brand-500" /> },
    { title: 'Total Transparency', description: 'Every reported pothole and water leak tracks public status histories, ensuring accountability across municipalities.', icon: <Compass className="w-5 h-5 text-brand-500" /> },
    { title: 'Gamified Growth', description: 'Civic achievements should be recognized. We reward active problem solvers with reputation levels and physical certificates.', icon: <Award className="w-5 h-5 text-brand-500" /> },
    { title: 'Local Sovereignty', description: 'Decentralized skill swaps bypass traditional services, connecting neighbors directly for direct knowledge sharing.', icon: <Users className="w-5 h-5 text-brand-500" /> }
  ];

  const milestones = [
    { date: 'Phase 1: Local Reporter', desc: 'Deploying coordinate pinning and AI categorizations to identify civic hazards.', active: true },
    { date: 'Phase 2: Skill Exchanges', desc: 'Fusing availability matches and real-time calendars for knowledge swaps.', active: true },
    { date: 'Phase 3: Volunteer Match', desc: 'Supporting NGO registries, completion approvals, and digital plaques.', active: true },
    { date: 'Phase 4: GIS AI Centers', desc: 'Compiling real-time district status lists and heatmaps for administrative actions.', active: true }
  ];

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-16 px-4">
      <div className="max-w-5xl mx-auto flex flex-col gap-16 text-left">
        
        {/* Header Header */}
        <div className="text-center flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-1 px-4 py-1 rounded-full bg-brand-100 text-royal-500 dark:bg-brand-500/10 dark:text-brand-500 text-[10px] font-black uppercase tracking-widest border border-brand-500/20">
            <Target className="w-3.5 h-3.5" /> Our Vision
          </span>
          <h1 className="text-4xl sm:text-5xl font-medium font-serif text-royal-500 dark:text-white leading-tight">
            Building the Digital <span className="underline decoration-brand-500 decoration-double">Infrastructure of Community</span>
          </h1>
          <div className="w-12 h-1 bg-brand-500 mt-2"></div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 max-w-2xl text-center leading-relaxed">
            We believe that a thriving municipality is built on three essential pillars: active issue tracking, direct peer exchange, and organized volunteer networks.
          </p>
        </div>

        {/* Vision Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start mt-4">
          <Card className="flex flex-col gap-5 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/30 shadow-sm rounded-none border-t-4 border-brand-500 p-8">
            <h3 className="text-xl font-bold font-serif text-royal-500 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500" />
              Why CommunityConnect?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Traditional municipal reporting portals are clunky, skill swapping is scattered across random boards, and NGO volunteering relies on legacy email lists. 
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              CommunityConnect fuses these vital resources into a modern, unified SaaS cockpit. By utilizing glassmorphic aesthetics, role-based workflows, and real-time Socket notifications, we elevate neighborhood participation into a premium, interactive engagement model.
            </p>
          </Card>

          {/* Interactive Milestone Roadmap */}
          <div className="flex flex-col gap-6 pl-6 border-l-2 border-brand-500/40 relative">
            {milestones.map((m, idx) => (
              <div key={idx} className="relative flex flex-col gap-1 text-left pl-6 group">
                <span className="absolute left-[-31px] top-1 w-3.5 h-3.5 rounded-full bg-royal-500 dark:bg-brand-500 border-2 border-slate-50 dark:border-slate-950 group-hover:scale-125 transition-transform duration-300"></span>
                <span className="text-xs font-black uppercase tracking-wider text-royal-500 dark:text-brand-500">{m.date}</span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{m.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Values Section */}
        <div className="flex flex-col gap-10 mt-8">
          <div className="text-center flex flex-col items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-medium font-serif text-royal-500 dark:text-white">Core Cultural Values</h2>
            <div className="w-8 h-1 bg-brand-500"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((v, idx) => (
              <Card key={idx} className="flex gap-4 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/30 rounded-none border-t-2 border-brand-500/40 p-6 hover:border-brand-500 transition-all duration-300 shadow-sm" hoverable>
                <div className="p-3 rounded bg-royal-500/5 dark:bg-brand-500/10 border border-slate-100 dark:border-slate-800 shadow h-fit text-brand-500">
                  {v.icon}
                </div>
                <div className="flex flex-col gap-1 text-left">
                  <h3 className="text-sm font-bold font-serif uppercase tracking-wide text-royal-500 dark:text-white">{v.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{v.description}</p>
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
