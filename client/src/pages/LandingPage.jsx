import React, { useState, useEffect } from 'react';
import { Compass, BookOpen, Landmark, Award, Users, Flame, ChevronRight, Check, Shield } from 'lucide-react';
import { Card } from '../components/ui/Card';

// Asset Imports
import cityHero1 from '../assets/city_hero1.png';
import cityHero2 from '../assets/city_hero2.png';
import mayorImg from '../assets/mayor.png';

export const LandingPage = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const stats = [
    { label: 'Active Reports', value: '142', icon: <Flame className="w-5 h-5" /> },
    { label: 'Skill Swaps Matched', value: '389', icon: <Users className="w-5 h-5" /> },
    { label: 'Volunteer Hours Logged', value: '1,420', icon: <Award className="w-5 h-5" /> },
    { label: 'Local NGOs & Admins', value: '24', icon: <Landmark className="w-5 h-5" /> }
  ];

  const features = [
    {
      title: 'Local Issue Reporter',
      description: 'Report civic complaints like potholes, broken streetlights, or illegal dumping. Pin coordinates on our vector GIS Map, upvote reports, and track real-time resolution timelines.',
      icon: <Compass className="w-6 h-6 text-white" />,
      color: 'from-brand-500 to-brand-700',
      badge: 'GIS Maps & AI',
      bullets: ['Simulated AI image analysis', 'Interactive coordinate drops', 'Government admin status log']
    },
    {
      title: 'Skill Exchange Hub',
      description: 'Swap knowledge in your community: teach guitar, learn coding, swap language lessons. Browse nearby matches, compute AI matching scores, schedule calendars, and log reputation reviews.',
      icon: <BookOpen className="w-6 h-6 text-white" />,
      color: 'from-brand-500 to-brand-700',
      badge: 'Interest Matching',
      bullets: ['Double-sided recommendation engine', 'Interactive slot scheduler', 'Mutual reviews & reputation']
    },
    {
      title: 'Volunteer Matchmaker',
      description: 'Discover volunteering projects posted by local NGOs. Earn hours, rise on the community leaderboard, unlock digital achievements, and download certified completion plaques.',
      icon: <Award className="w-6 h-6 text-white" />,
      color: 'from-brand-500 to-brand-700',
      badge: 'Civic Impact',
      bullets: ['Urgency-weighted boards', 'Gamified badging systems', 'Digital Certificate generator']
    }
  ];

  const slides = [
    {
      title: 'Smart City\nfor Life',
      subtitle: 'THE FUTURE STARTS HERE',
      description: 'Implementing advanced digital infrastructure and collaborative local tools to simplify administrative workflows and improve communication between citizens and city officials.',
      image: cityHero1,
      align: 'left',
      buttonText: 'EXPLORE OUR MISSION',
      link: '/about'
    },
    {
      title: 'Development is\nOur Basic Step',
      subtitle: 'MUNICIPALITY PROGRESS',
      description: 'Bridging community volunteers, non-profit organizations, and local administration to build stronger neighborhoods, fix civic issues, and co-create an inclusive district.',
      image: cityHero2,
      align: 'center',
      buttonText: 'ENTER WORKSPACE',
      link: '/login'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col min-h-screen">
      
      {/* 1. Hero Carousel Section */}
      <section className="relative w-full h-[580px] overflow-hidden bg-royal-700">
        {slides.map((slide, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Background Image with Dark Overlay */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-[6000ms] ease-out"
              style={{
                backgroundImage: `url(${slide.image})`,
                transform: idx === activeSlide ? 'scale(1)' : 'scale(1.08)'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-royal-700/90 via-royal-700/60 to-transparent dark:from-royal-700/95 dark:via-royal-700/75" />

            {/* Content */}
            <div className="max-w-6xl mx-auto h-full px-6 flex items-center relative z-20">
              <div
                className={`w-full max-w-2xl flex flex-col gap-6 text-left ${
                  slide.align === 'center' ? 'mx-auto text-center items-center' : 'items-start'
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-500 bg-brand-500/10 px-3.5 py-1.5 border border-brand-500/20 rounded-none">
                  {slide.subtitle}
                </span>
                <h1 className="text-4xl sm:text-6xl font-medium font-serif leading-tight text-white whitespace-pre-line">
                  {slide.title}
                </h1>
                <p className="text-sm font-semibold text-slate-300 max-w-xl leading-relaxed">
                  {slide.description}
                </p>
                <div className="flex gap-4 mt-2">
                  <a href={slide.link}>
                    <button className="px-8 py-3.5 text-xs font-black uppercase tracking-widest text-white bg-brand-500 hover:bg-brand-600 rounded-none shadow-lg transition-all duration-300 border-none">
                      {slide.buttonText}
                    </button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Dots Navigation */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2.5 z-30">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              className={`w-4 h-1 transition-all duration-300 ${
                idx === activeSlide ? 'bg-brand-500 w-8' : 'bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Statistical Highlights Floating Card Overlay */}
      <section className="w-full px-4 relative z-20">
        <div className="max-w-5xl mx-auto -mt-20 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl border-t-4 border-t-brand-500">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
            {stats.map((stat, idx) => (
              <div key={idx} className="flex items-center gap-5 p-8 group justify-start transition-all duration-300 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <div className="p-3 rounded-none bg-brand-500/10 text-brand-500 group-hover:scale-110 transition-transform duration-300">
                  {stat.icon}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-3xl font-black text-brand-500 font-sans tracking-tight">{stat.value}</span>
                  <span className="text-[9px] uppercase font-extrabold tracking-widest text-slate-500 dark:text-slate-400 mt-1">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Main Features Section */}
      <section className="w-full py-28 px-4 bg-white dark:bg-slate-950">
        <div className="max-w-6xl mx-auto flex flex-col gap-16">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <div className="w-12 h-1 bg-brand-500 mx-auto"></div>
            <h2 className="text-3xl sm:text-4xl font-medium font-serif text-royal-500 dark:text-white">Three Modules. One Unified Experience.</h2>
            <p className="text-xs text-slate-400 font-black uppercase tracking-widest leading-relaxed mt-1">
              Explore the individual features that power local improvement and neighborhood collaboration daily.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="group flex flex-col gap-6 h-full relative overflow-hidden border border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/30 shadow-sm hover:shadow-lg transition-all duration-300 rounded-none border-t-4 border-t-brand-500 p-8 text-left">
                {/* Large Background Column Counter */}
                <div className="absolute top-4 right-6 text-6xl font-black text-slate-100 dark:text-slate-900 pointer-events-none select-none transition-colors duration-300 group-hover:text-slate-200/60 dark:group-hover:text-slate-800/60 font-sans">
                  0{idx + 1}
                </div>

                <div className="w-12 h-12 rounded-none bg-royal-500 flex items-center justify-center shadow-md">
                  {feature.icon}
                </div>
                
                <div className="flex flex-col gap-3 text-left relative z-10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-md font-bold font-serif text-royal-500 dark:text-white uppercase tracking-wide">{feature.title}</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-none text-[8px] font-black tracking-widest bg-brand-100 text-royal-500 dark:bg-brand-500/10 dark:text-brand-500 border border-brand-500/20 w-fit">
                    {feature.badge}
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">{feature.description}</p>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-850 pt-6 mt-auto flex flex-col gap-3 text-left">
                  {feature.bullets.map((bullet, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                      <span className="w-4 h-4 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center text-[9px] font-black shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      {bullet}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-2">
                  <a
                    href={idx === 0 ? "/issues" : idx === 1 ? "/skills" : "/volunteers"}
                    className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-brand-500 hover:text-brand-600 transition-colors"
                  >
                    Read More <ChevronRight className="w-3.5 h-3.5 transition-transform duration-350 group-hover:translate-x-1" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Mayor Message Section */}
      <section className="w-full py-24 px-6 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200/50 dark:border-slate-900/50">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center text-left">
          {/* Text Content */}
          <div className="md:col-span-7 flex flex-col gap-6">
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-500 bg-brand-500/10 px-3.5 py-1.5 border border-brand-500/20 w-fit">
              Municipal Leadership Desk
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium font-serif text-royal-500 dark:text-white leading-tight">
              Meet the Leaders Who Care About Our City
            </h2>
            <p className="text-xs text-slate-400 font-black uppercase tracking-wider">
              "A smart city is a collaborative city."
            </p>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 leading-relaxed italic border-l-4 border-brand-500 pl-4 py-2">
              "Fusing neighborhood issue reporting, peer skill swapping, and NGO volunteering into a single, cohesive portal. We enable every citizen, NGO, and government administrator to work hand-in-hand to build a better district."
            </p>
            <div className="flex flex-col gap-1">
              <span className="text-md font-serif font-bold text-royal-500 dark:text-white">Mayor Sarah Walsh</span>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">CommunityConnect CD-7 Council Leader</span>
            </div>
            <div className="mt-2">
              <a href="/about">
                <button className="px-6 py-3 text-xs font-black uppercase tracking-widest text-white bg-brand-500 hover:bg-brand-600 rounded-none shadow-md transition-all duration-300 border-none">
                  Read Our Mission
                </button>
              </a>
            </div>
          </div>

          {/* Photo Frame */}
          <div className="md:col-span-5 flex justify-center">
            <div className="relative group max-w-sm w-full">
              {/* Decorative background border */}
              <div className="absolute inset-4 border-2 border-brand-500 translate-x-4 translate-y-4 transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-2 pointer-events-none" />
              {/* The Image */}
              <img
                src={mayorImg}
                alt="Mayor Sarah Walsh"
                className="w-full h-80 object-cover shadow-2xl relative z-10 filter grayscale hover:grayscale-0 transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Rich Municipal Footer */}
      <footer className="w-full bg-royal-600 text-slate-350 pt-20 pb-8 px-6 border-t-4 border-t-brand-500">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          
          <div className="flex flex-col gap-5 text-left">
            <a href="/" className="flex items-center gap-2 group font-sans">
              <div className="w-8 h-8 rounded bg-brand-500 flex items-center justify-center text-white font-black text-sm">
                CC
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                growth<span className="text-brand-500">4</span>life
              </span>
            </a>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              A premium municipal collaboration platform bridging citizens, volunteers, local NGOs, and government administrators for a stronger, smarter community.
            </p>
          </div>

          <div className="flex flex-col gap-4 text-left">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-500 font-sans">Municipal Services</h4>
            <ul className="flex flex-col gap-2.5 text-xs font-bold">
              <li><a href="/issues" className="hover:text-white hover:underline transition-all">Local Issue Reporting</a></li>
              <li><a href="/skills" className="hover:text-white hover:underline transition-all">P2P Skill Exchange Hub</a></li>
              <li><a href="/volunteers" className="hover:text-white hover:underline transition-all">NGO Volunteer Matching</a></li>
            </ul>
          </div>

          <div className="flex flex-col gap-4 text-left">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-500 font-sans">Quick Navigation</h4>
            <ul className="flex flex-col gap-2.5 text-xs font-bold">
              <li><a href="/" className="hover:text-white hover:underline transition-all">Home Page</a></li>
              <li><a href="/about" className="hover:text-white hover:underline transition-all">Explore Our Mission</a></li>
              <li><a href="/login" className="hover:text-white hover:underline transition-all">Administrative Log In</a></li>
            </ul>
          </div>

          <div className="flex flex-col gap-4 text-left">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-500 font-sans">Contact & Hours</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              📍 CD 7 District Headquarters<br/>
              1010 City Hall Ave, NY<br/>
              🕒 Mon - Fri: 9:00 AM - 5:00 PM
            </p>
          </div>

        </div>

        <div className="max-w-6xl mx-auto border-t border-slate-800 mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-bold">
          <span>&copy; {new Date().getFullYear()} growth4life Municipality. All rights reserved.</span>
          <div className="flex gap-6">
            <span className="hover:text-slate-350 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-350 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
