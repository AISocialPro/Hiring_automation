'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  CheckCircle, 
  ArrowRight, 
  PhoneCall, 
  MessageSquare, 
  Zap, 
  Users, 
  Briefcase, 
  Database,
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingUp,
  Mail,
  UserCheck,
  Check
} from 'lucide-react';

export default function LandingPage() {
  const [isDark, setIsDark] = useState(true);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoAgency, setDemoAgency] = useState('');
  const [demoBooked, setDemoBooked] = useState(false);

  useEffect(() => {
    // Set initial class on html element
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleBookDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (demoName && demoEmail && demoAgency) {
      setDemoBooked(true);
      setTimeout(() => {
        setShowDemoModal(false);
        setDemoBooked(false);
        setDemoName('');
        setDemoEmail('');
        setDemoAgency('');
        alert('Thank you! Our AI scheduler will send a meeting invite to ' + demoEmail + ' shortly.');
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Background glowing effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 dark:bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/60 dark:border-slate-800/60 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-600/20">
              ⚡
            </div>
            <span className="font-extrabold text-2xl tracking-tight font-outfit">
              HireFlow<span className="text-indigo-600 dark:text-indigo-400">.AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-400">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Features</a>
            <a href="#workflow" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">AI SDR Autopilot</a>
            <a href="#pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Testimonials</a>
          </nav>

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"
              aria-label="Toggle Dark/Light Mode"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            <Link 
              href="/login"
              className="hidden sm:inline-block text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Sign In
            </Link>

            <Link 
              href="/register" 
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-24 md:pt-20 md:pb-32 max-w-7xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/20 dark:border-indigo-400/20 bg-indigo-500/5 dark:bg-indigo-400/5 text-indigo-600 dark:text-indigo-400 text-xs font-semibold tracking-wide mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          The Recruiter Autopilot Engine
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight font-outfit max-w-4xl mx-auto leading-[1.1] mb-6">
          Automate Sourcing & Calling with <span className="text-gradient">Recruitment AI</span>
        </h1>

        <p className="text-lg md:text-xl text-slate-500 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10">
          Supercharge your agency. Drag & drop resumes or import profiles with 1-click from LinkedIn. Our AI screening conducts structured fit reviews, drafts WhatsApp pitches, and calls candidates automatically.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button 
            onClick={() => setShowDemoModal(true)}
            className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
          >
            Book Demo Session
          </button>
          <Link 
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Dashboard Mockup Showcase */}
        <div className="relative max-w-5xl mx-auto rounded-2xl p-2 bg-gradient-to-tr from-indigo-500/30 via-slate-200 dark:via-slate-800 to-cyan-500/30 border border-slate-200 dark:border-slate-800 shadow-2xl">
          <div className="rounded-xl overflow-hidden bg-slate-900 dark:bg-slate-950 aspect-[16/10] border border-slate-800 flex flex-col p-4 text-left">
            {/* Header Simulator */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-500 ml-4 font-mono select-none">https://app.hireflow.ai/dashboard</span>
              </div>
              <div className="bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded">
                PRO ACTIVE
              </div>
            </div>

            {/* Dashboard grid body simulator */}
            <div className="flex-1 grid grid-cols-12 gap-4">
              {/* Sidebar */}
              <div className="col-span-3 border-r border-slate-800/80 pr-4 flex flex-col gap-2">
                <div className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/15 p-2 rounded-lg text-xs font-semibold">⚡ Dashboard</div>
                <div className="text-slate-500 hover:text-slate-300 p-2 rounded-lg text-xs transition-colors">📂 Job Vacancies</div>
                <div className="text-slate-500 hover:text-slate-300 p-2 rounded-lg text-xs transition-colors">👥 Candidate CRM</div>
                <div className="text-slate-500 hover:text-slate-300 p-2 rounded-lg text-xs transition-colors">📞 Voice AI Center</div>
                <div className="text-slate-500 hover:text-slate-300 p-2 rounded-lg text-xs transition-colors">💬 Recruiter Chat</div>
                <div className="text-slate-500 hover:text-slate-300 p-2 rounded-lg text-xs transition-colors">⚙️ Settings</div>
              </div>

              {/* Main Area */}
              <div className="col-span-9 flex flex-col gap-4 overflow-hidden">
                {/* Stats row */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: 'Parsed Resumes', val: '128', icon: Database, color: 'text-indigo-400' },
                    { label: 'Active Jobs', val: '6', icon: Briefcase, color: 'text-cyan-400' },
                    { label: 'AI Voice Calls', val: '84', icon: PhoneCall, color: 'text-emerald-400' },
                    { label: 'Interviews Booked', val: '32', icon: Calendar, color: 'text-purple-400' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-slate-500 text-[10px]">
                        <span>{stat.label}</span>
                        <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
                      </div>
                      <span className="text-xl font-bold text-white mt-1">{stat.val}</span>
                    </div>
                  ))}
                </div>

                {/* Sub row */}
                <div className="flex-1 grid grid-cols-12 gap-3 min-h-0">
                  {/* Left component: Pipeline list */}
                  <div className="col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col overflow-hidden">
                    <h3 className="text-xs font-semibold text-white mb-2 flex items-center justify-between">
                      <span>Candidate Screening Queue</span>
                      <span className="text-[10px] text-indigo-400 hover:underline cursor-pointer">View all</span>
                    </h3>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                      {[
                        { name: 'Rohan Sharma', role: 'Senior React Engineer', score: 95, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
                        { name: 'Kabir Mehta', role: 'AI Engineer', score: 92, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
                        { name: 'Priya Patel', role: 'UI Developer', score: 82, color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
                        { name: 'Emily Watson', role: 'Product Designer', score: 96, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
                      ].map((c, idx) => (
                        <div key={idx} className="bg-slate-950 border border-slate-800/60 p-2.5 rounded-lg flex items-center justify-between text-xs">
                          <div>
                            <div className="font-semibold text-white">{c.name}</div>
                            <div className="text-[10px] text-slate-500">{c.role}</div>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded border ${c.color} font-bold`}>
                            {c.score}% Match
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right component: AI Call Visualizer */}
                  <div className="col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between overflow-hidden">
                    <h3 className="text-xs font-semibold text-white mb-2">Live AI Voice Agent Call</h3>
                    
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center relative mb-3">
                        <span className="absolute inset-0 rounded-full border border-indigo-500/30 pulse-ring" />
                        <PhoneCall className="w-5 h-5 text-indigo-400" />
                      </div>
                      
                      <div className="text-[11px] text-white font-medium">Calling Rohan Sharma...</div>
                      <div className="text-[9px] text-slate-500 mt-1">Status: Active transcription</div>

                      {/* Animated waveform waves */}
                      <div className="flex items-center gap-1 mt-4 h-6">
                        {[1, 2, 3, 4, 5, 6, 7].map(k => (
                          <span key={k} className="w-0.5 bg-indigo-500 wave-bar rounded-full h-full" style={{ animationDelay: `${k * 0.15}s` }} />
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-950/80 border border-slate-800/80 p-2 rounded-lg">
                      <span className="text-[9px] font-bold text-indigo-400 block uppercase">Real-Time Transcription</span>
                      <p className="text-[10px] text-slate-300 italic mt-0.5 leading-relaxed">
                        &quot;Yes, Wednesday at 3:00 PM is great. Please send me the details.&quot;
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold font-outfit tracking-tight mb-4">
              Everything you need to automate hiring
            </h2>
            <p className="text-slate-500 dark:text-slate-300">
              Stop copy-pasting resumes into Excel and chasing candidates on text. Let HireFlow AI agents manage your pre-screening pipelines instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'AI Resume Parser',
                desc: 'Drag and drop resumes in bulk. Our agent extracts contact info, skills, education, and years of experience into clean structured profiles.',
                icon: Database,
                color: 'text-indigo-500 bg-indigo-500/5'
              },
              {
                title: 'Real AI Screening & Score',
                desc: 'Evaluate candidates against jobs. Generates accurate match fit scores, bullet points recommendations, and customized technical interview questions.',
                icon: UserCheck,
                color: 'text-cyan-500 bg-cyan-500/5'
              },
              {
                title: 'Outbound Voice AI Agent',
                desc: 'Automatically dial candidates to conduct pre-screening interviews. Our voice agents speak in natural voices, transcribing and summarizing findings.',
                icon: PhoneCall,
                color: 'text-emerald-500 bg-emerald-500/5'
              },
              {
                title: 'WhatsApp Automation',
                desc: 'Deliver automated templates, candidate selection confirmation, and scheduled alerts directly to candidates via WhatsApp Cloud API.',
                icon: MessageSquare,
                color: 'text-purple-500 bg-purple-500/5'
              },
              {
                title: 'Semantic Embedding Search',
                desc: 'Find candidates using natural language. Query "React developer with 3+ years experience" to search profiles instantly using vector similarity.',
                icon: Layers,
                color: 'text-pink-500 bg-pink-500/5'
              },
              {
                title: 'White-Label Branding',
                desc: 'Customize HireFlow with your recruitment agency custom domains, logotypes, theme palettes, and HTML email senders.',
                icon: Zap,
                color: 'text-amber-500 bg-amber-500/5'
              }
            ].map((f, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl border hover:border-indigo-500/30 transition-all group hover:-translate-y-1 duration-300">
                <div className={`p-3 rounded-xl w-fit ${f.color} mb-5 group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-outfit mb-2 text-slate-800 dark:text-slate-100">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-300 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Autopilot Campaign Flow (AI SDR) */}
      <section id="workflow" className="py-20 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200/60 dark:border-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="bg-indigo-600/10 text-indigo-500 dark:text-indigo-400 text-xs font-bold px-3.5 py-1.5 rounded-full w-fit mb-4">
                AI SDR AUTOPILOT MODE
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold font-outfit tracking-tight leading-tight mb-6">
                Your 24/7 Sourcing & Screening Assistant
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                Activate Autopilot. Once you post a vacancy, the AI SDR agent maps out candidate requirements, searches your database, parses new applicants, sends WhatsApp outreach pitches, reviews responses, and schedules candidates directly into your Google/Zoom calendar.
              </p>

              <div className="space-y-4">
                {[
                  '1-Click LinkedIn Import to fetch profiles instantly',
                  'Instant match screening based on semantic similarity search',
                  'Automatic WhatsApp outbound campaigns to shortlist candidates',
                  'AI voice calls to ask screening questions and verify credentials',
                  'Frictionless booking of qualified candidates into your dashboard'
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              {/* Visual interactive workflow steps */}
              <div className="glass-card p-6 rounded-2xl border flex flex-col gap-4">
                {[
                  { step: 'Step 1', title: 'LinkedIn Profile Scraped', details: 'Emily Watson - Product Designer. Sourced with Chrome Extension.', status: 'COMPLETED', color: 'border-emerald-500/30 bg-emerald-500/5' },
                  { step: 'Step 2', title: 'AI Match screening Completed', details: 'Matching score: 96%. Recommended: Technical screening.', status: 'COMPLETED', color: 'border-emerald-500/30 bg-emerald-500/5' },
                  { step: 'Step 3', title: 'AI SDR WhatsApp outreach Sent', details: 'Candidate responded "START" within 2 minutes.', status: 'COMPLETED', color: 'border-emerald-500/30 bg-emerald-500/5' },
                  { step: 'Step 4', title: 'AI pre-screening call trigger Executed', details: 'Completed. duration 1m 45s. Passed qualifications.', status: 'COMPLETED', color: 'border-emerald-500/30 bg-emerald-500/5' },
                  { step: 'Step 5', title: 'Interview slot Booked', details: 'Thursday at 3:00 PM confirmed. Zoom Meet generated.', status: 'SUCCESS', color: 'border-indigo-500/40 bg-indigo-500/10' }
                ].map((s, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border flex items-center justify-between text-xs transition-transform hover:scale-[1.01] ${s.color}`}>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400">{s.step}</span>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">{s.title}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{s.details}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-600 text-white shadow shadow-indigo-600/30">
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-white dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold font-outfit tracking-tight mb-4">
              Loved by Recruiting Agencies
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Hear how recruitment partners are eliminating admin tasks and placing candidates 4x faster.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "HireFlow AI replaced our complex sheets. The AI voice pre-screening runs in the background. It screened over 200 developers last month and placed 14 candidates. Total game-changer.",
                author: "Rajesh Kumar",
                role: "Director of Talent, Apex Recruits (Bengaluru)",
                logo: "🔵"
              },
              {
                quote: "The WhatsApp integrations and automated interview scheduling are outstanding. Our candidates love the speed. They are screened and called within 5 minutes of applying.",
                author: "Sarah Chen",
                role: "Founding Partner, TalentGrid Solutions",
                logo: "🟢"
              },
              {
                quote: "We use the LinkedIn import button all day. One click and the profile is parsed, vector-embedded, scored, and outreach is sent. Saved our team 3 hours of manual copy-paste daily.",
                author: "Marcus Vance",
                role: "CEO, Vance Executive Search",
                logo: "🟣"
              }
            ].map((t, i) => (
              <div key={i} className="glass-card p-8 rounded-2xl border text-left flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300">
                <p className="text-slate-600 dark:text-slate-200 italic text-sm leading-relaxed mb-6">
                  &quot;{t.quote}&quot;
                </p>
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">{t.author}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-300 mt-1">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50 dark:bg-slate-900/30 border-t border-slate-200/60 dark:border-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold font-outfit tracking-tight mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-slate-500 dark:text-slate-300">
              Choose the plan that fits your agency size. Start with our 14-day free trial.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Trial */}
            <div className="glass-card p-8 rounded-2xl border flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-xl mb-2">Sandbox Trial</h3>
                <p className="text-xs text-slate-500 dark:text-slate-300 mb-6">Perfect for evaluating features</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold font-outfit">$0</span>
                  <span className="text-xs text-slate-500">/ 14 days</span>
                </div>
                <ul className="space-y-3.5 text-xs font-medium text-slate-600 dark:text-slate-200">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Up to 10 resume parses</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> 3 active job campaigns</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> 10 AI voice calling minutes</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Core ATS features</li>
                </ul>
              </div>
              <Link 
                href="/register"
                className="w-full text-center mt-8 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-900 transition-all block"
              >
                Sign Up
              </Link>
            </div>

            {/* Recruiter Pro */}
            <div className="glass-card p-8 rounded-2xl border-2 border-indigo-600 relative flex flex-col justify-between shadow-xl">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                RECOMMENDED
              </span>
              <div>
                <h3 className="font-bold text-xl mb-2">Recruiter Pro</h3>
                <p className="text-xs text-slate-500 dark:text-slate-300 mb-6">Built for growing teams</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold font-outfit">$149</span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <ul className="space-y-3.5 text-xs font-medium text-slate-600 dark:text-slate-200">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Unlimited resume parses</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Unlimited jobs & campaigns</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> 500 AI voice calling minutes</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> WhatsApp Cloud API Integration</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Semantic search matching</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Up to 5 team members</li>
                </ul>
              </div>
              <Link 
                href="/register"
                className="w-full text-center mt-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all block"
              >
                Start Free Trial
              </Link>
            </div>

            {/* Enterprise Agency */}
            <div className="glass-card p-8 rounded-2xl border flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-xl mb-2">Enterprise</h3>
                <p className="text-xs text-slate-500 dark:text-slate-300 mb-6">Advanced controls & white-label</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold font-outfit">$399</span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <ul className="space-y-3.5 text-xs font-medium text-slate-600 dark:text-slate-200">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Everything in Pro</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Custom voice calling configurations</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> White-label domains & branding</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Dedicated account support</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Custom contracts & invoicing</li>
                </ul>
              </div>
              <button 
                onClick={() => setShowDemoModal(true)}
                className="w-full mt-8 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg font-bold text-base">
              ⚡
            </div>
            <span className="font-extrabold text-lg tracking-tight font-outfit text-slate-800 dark:text-white">
              HireFlow.AI
            </span>
          </div>

          <p className="text-xs">
            © 2026 HireFlow AI Inc. All rights reserved. Built for recruitment professionals.
          </p>

          <div className="flex gap-4 text-xs">
            <a href="#" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Support</a>
          </div>
        </div>
      </footer>

      {/* Book Demo Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-card max-w-md w-full p-6 rounded-2xl border shadow-2xl relative">
            <button 
              onClick={() => setShowDemoModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold font-outfit text-slate-800 dark:text-slate-100 mb-2">Book an Investor Demo</h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 mb-6 leading-relaxed">
              We will set up a sandbox tenancy configuration for you to evaluate resume embeddings and automated pre-screening voice calls in real-time.
            </p>

            <form onSubmit={handleBookDemo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Your Name</label>
                <input 
                  type="text" 
                  required
                  value={demoName}
                  onChange={(e) => setDemoName(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Work Email</label>
                <input 
                  type="email" 
                  required
                  value={demoEmail}
                  onChange={(e) => setDemoEmail(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                  placeholder="john@agency.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Agency Name</label>
                <input 
                  type="text" 
                  required
                  value={demoAgency}
                  onChange={(e) => setDemoAgency(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                  placeholder="Apex Recruiting Inc."
                />
              </div>

              <button 
                type="submit"
                disabled={demoBooked}
                className="w-full mt-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center"
              >
                {demoBooked ? 'Scheduling demo...' : 'Confirm Reservation'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
