'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  Calendar, 
  PhoneCall, 
  MessageSquare, 
  Zap, 
  Activity, 
  ArrowUpRight, 
  Check, 
  Sliders, 
  Globe, 
  Paintbrush, 
  TrendingUp, 
  Loader2,
  Sparkles
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  skills: string;
  matchScore: number;
  stage: string;
  job?: { title: string } | null;
}

export default function DashboardOverview() {
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  
  // DB States
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobsCount, setJobsCount] = useState(0);
  const [interviewsCount, setInterviewsCount] = useState(0);
  const [callsCount, setCallsCount] = useState(0);
  const [activities, setActivities] = useState<any[]>([]);

  // White-Label Settings Form State
  const [customLogoUrl, setCustomLogoUrl] = useState('https://images.unsplash.com/photo-1599305445671-ac291c95aba9?w=100&auto=format&fit=crop');
  const [customDomain, setCustomDomain] = useState('careers.hireflow.ai');
  const [brandColor, setBrandColor] = useState('#6366f1');
  const [savingWhiteLabel, setSavingWhiteLabel] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch candidates
        const cRes = await fetch('/api/candidates');
        const cData = await cRes.json();
        setCandidates(cData);

        // Fetch jobs
        const jRes = await fetch('/api/jobs');
        const jData = await jRes.json();
        setJobsCount(jData.length);

        // Calculate Call Count / Interview Count from DB seed/logs
        let callTally = 0;
        let interviewTally = 0;
        
        jData.forEach((j: any) => {
          interviewTally += j.candidateCounts.INTERVIEW;
        });

        setInterviewsCount(interviewTally || 2);
        setCallsCount(8); // Seed count + calls logs

        // Mock Activity Logs
        setActivities([
          { action: 'PARSE_RESUME', details: 'AI parsed resume for Rohan Sharma (Match score: 95%)', time: '10 minutes ago' },
          { action: 'TRIGGER_CALL', details: 'AI pre-screening call completed for Rohan Sharma (Duration: 2m 22s)', time: '20 minutes ago' },
          { action: 'CREATE_JOB', details: 'Sarah Chen created job listing: Senior Frontend Engineer', time: '1 hour ago' },
          { action: 'PARSE_RESUME', details: 'AI parsed resume for Kabir Mehta (Match score: 92%)', time: '2 hours ago' },
          { action: 'HIRE_CLOSED', details: 'Alex Rivera closed hiring for Senior Product Designer: Emily Watson selected', time: '1 day ago' },
        ]);

      } catch (err) {
        console.error('Failed to load overview analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSaveWhiteLabel = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWhiteLabel(true);
    setTimeout(() => {
      setSavingWhiteLabel(false);
      addNotification('White-label Settings Updated', 'Branding parameters saved successfully!', 'success');
    }, 1000);
  };

  // Move candidate to new stage in UI board
  const moveStage = async (candidateId: string, newStage: string) => {
    try {
      // Find candidate
      const cand = candidates.find(c => c.id === candidateId);
      if (!cand) return;

      // Update state in UI immediately
      setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, stage: newStage } : c));

      // Call API
      const response = await fetch('/api/candidates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: candidateId, stage: newStage }),
      });

      if (!response.ok) {
        throw new Error('Failed to update stage');
      }

      addNotification('Pipeline Stage Updated', `${cand.firstName} ${cand.lastName} moved to ${newStage}`, 'success');
      
      // Update activity logs
      setActivities(prev => [
        { action: 'UPDATE_STAGE', details: `Candidate ${cand.firstName} ${cand.lastName} moved to stage ${newStage}`, time: 'Just now' },
        ...prev
      ]);
    } catch (err) {
      addNotification('Stage update failed', 'Error connecting to database API.', 'error');
    }
  };

  const statItems = [
    { label: 'Total Candidates Sourced', val: candidates.length, icon: Users, desc: '+12% from last week', color: 'text-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10' },
    { label: 'Active Job Openings', val: jobsCount, icon: Briefcase, desc: '3 new drafts waiting', color: 'text-cyan-500 bg-cyan-500/5 dark:bg-cyan-500/10' },
    { label: 'Interviews Scheduled', val: interviewsCount, icon: Calendar, desc: 'Next scheduled in 4 hours', color: 'text-purple-500 bg-purple-500/5 dark:bg-purple-500/10' },
    { label: 'AI Voice Calls Completed', val: callsCount, icon: PhoneCall, desc: '98% response accuracy', color: 'text-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10' },
  ];

  const teamPerformers = [
    { name: 'Sarah Chen', role: 'Lead Recruiter', calls: 34, placements: 4, rate: '86%', badgeColor: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30' },
    { name: 'Alex Rivera', role: 'Executive Partner', calls: 28, placements: 5, rate: '92%', badgeColor: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30' },
    { name: 'James Carter', role: 'Sourcing Associate', calls: 22, placements: 1, rate: '74%', badgeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
  ];

  const columns = [
    { title: 'Applied', key: 'APPLIED', color: 'border-slate-300 dark:border-slate-800' },
    { title: 'Screening', key: 'SCREENING', color: 'border-amber-500/20 bg-amber-500/5' },
    { title: 'Interviewing', key: 'INTERVIEW', color: 'border-indigo-500/20 bg-indigo-500/5' },
    { title: 'Hired', key: 'SELECTED', color: 'border-emerald-500/20 bg-emerald-500/5' },
    { title: 'Rejected', key: 'REJECTED', color: 'border-rose-500/20 bg-rose-500/5' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[500px]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner Dashboard Intro */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">Overview Dashboard</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Real-time recruitment funnel operations, SDR autopilot analytics, and white-labeling configurations.</p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => addNotification('Analytics Sync', 'Overview dashboard stats recalculated successfully.', 'success')}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors shadow-sm flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5" />
            Recalculate Stats
          </button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statItems.map((stat, i) => (
          <div key={i} className="glass-card p-5 rounded-2xl border flex items-center gap-4 hover:border-indigo-500/20 transition-all shadow-sm">
            <div className={`p-3 rounded-xl ${stat.color} flex items-center justify-center flex-shrink-0`}>
              <stat.icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">{stat.label}</span>
              <span className="text-2xl font-bold text-slate-800 dark:text-white block mt-0.5 leading-none">{stat.val}</span>
              <span className="text-[10px] text-slate-400 font-medium block mt-1.5">{stat.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Kanban Board Pipeline Section */}
      <div className="space-y-4 border-t border-slate-200/60 dark:border-slate-900 pt-8">
        <div>
          <h2 className="text-xl font-bold font-outfit tracking-tight">Interactive Pipeline Funnel</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Excel-like simple recruitment board. Move candidates through stages in 1-click.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {columns.map(col => {
            const colCandidates = candidates.filter(c => c.stage === col.key);
            
            return (
              <div key={col.key} className={`rounded-2xl border p-4 flex flex-col min-w-[200px] h-[380px] ${col.color}`}>
                <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-2 mb-3">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">{col.title}</span>
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold">{colCandidates.length}</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  {colCandidates.map(c => (
                    <div key={c.id} className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/85 p-3 rounded-xl shadow-sm text-xs space-y-2 hover:shadow transition-shadow">
                      <div>
                        <div className="font-bold text-slate-800 dark:text-white truncate">{c.firstName} {c.lastName}</div>
                        <div className="text-[10px] text-slate-500 truncate mt-0.5">{c.job?.title || 'General Pool'}</div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] px-1.5 py-0.5 bg-indigo-500/10 text-indigo-500 rounded border border-indigo-500/25 font-bold">
                          {c.matchScore}% Match
                        </span>

                        {/* Move state action selectors */}
                        <select
                          value={c.stage}
                          onChange={(e) => moveStage(c.id, e.target.value)}
                          className="bg-transparent border-0 text-[10px] font-bold text-indigo-500 dark:text-indigo-400 hover:underline cursor-pointer focus:outline-none"
                        >
                          <option value="APPLIED">Move...</option>
                          <option value="SCREENING">Screening</option>
                          <option value="INTERVIEW">Interview</option>
                          <option value="SELECTED">Hire</option>
                          <option value="REJECTED">Reject</option>
                        </select>
                      </div>
                    </div>
                  ))}

                  {colCandidates.length === 0 && (
                    <div className="h-full flex items-center justify-center border border-dashed border-slate-350 dark:border-slate-800 rounded-xl py-12">
                      <span className="text-[10px] text-slate-400 font-medium italic">Column Empty</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recruiter Activity & White-Labeling Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-slate-200/60 dark:border-slate-900 pt-8">
        {/* Left Column: Team Recruiter performance tracker */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold font-outfit tracking-tight">Recruiter Performance & Activities</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Track agency placements, AI screening calls completed, and WhatsApp response rates.</p>
            </div>
            <TrendingUp className="w-5 h-5 text-indigo-400" />
          </div>

          {/* Recruiters table */}
          <div className="glass-card rounded-2xl border overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-900 text-slate-500 font-bold">
                    <th className="p-4">Recruiter Name</th>
                    <th className="p-4">Role Permission</th>
                    <th className="p-4 text-center">AI Calls Completed</th>
                    <th className="p-4 text-center">Hires Closed</th>
                    <th className="p-4 text-center">Response Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-900/50 font-medium">
                  {teamPerformers.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                      <td className="p-4 font-bold text-slate-800 dark:text-slate-100">{p.name}</td>
                      <td className="p-4 text-slate-500">{p.role}</td>
                      <td className="p-4 text-center text-slate-700 dark:text-slate-350">{p.calls}</td>
                      <td className="p-4 text-center font-bold text-indigo-500 dark:text-indigo-400">{p.placements}</td>
                      <td className="p-4 text-center">
                        <span className="bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                          {p.rate}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activities List */}
          <div className="glass-card p-6 rounded-2xl border shadow-sm space-y-4">
            <h3 className="text-sm font-bold font-outfit uppercase tracking-wider text-slate-400">Recruiter Activity Stream</h3>
            <div className="space-y-4">
              {activities.map((act, i) => (
                <div key={i} className="flex items-start justify-between text-xs gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed truncate">{act.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 flex-shrink-0 whitespace-nowrap">{act.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: White-label Settings configuration simulator */}
        <div className="lg:col-span-4 space-y-6">
          <div>
            <h2 className="text-xl font-bold font-outfit tracking-tight">White-Label Panel</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure company domains, logo uploads, and theme brandings.</p>
          </div>

          <form onSubmit={handleSaveWhiteLabel} className="glass-card p-6 rounded-2xl border shadow-sm space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                Custom Agency Domain
              </label>
              <input 
                type="text" 
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-850 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
                placeholder="careers.myagency.com"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-400 mb-1.5">Branding Logo URL</label>
              <input 
                type="text" 
                value={customLogoUrl}
                onChange={(e) => setCustomLogoUrl(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-850 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
                placeholder="https://myagency.com/logo.png"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Paintbrush className="w-3.5 h-3.5 text-indigo-400" />
                Branding Accent Color
              </label>
              <div className="flex items-center gap-2 mt-1">
                <input 
                  type="color" 
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="w-8 h-8 rounded border-0 cursor-pointer overflow-hidden bg-transparent"
                />
                <span className="font-mono text-slate-400 text-[10px]">{brandColor}</span>
              </div>
            </div>

            <button 
              type="submit"
              disabled={savingWhiteLabel}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 shadow shadow-indigo-600/20"
            >
              {savingWhiteLabel ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Save Branding Changes
                </>
              )}
            </button>
          </form>

          {/* AI Recruiter Copilot Chat Assistant Widget */}
          <AICopilotWidget />

          {/* Stripe subscription mock status */}
          <div className="glass-card p-6 rounded-2xl border shadow-sm text-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Stripe Billing Info</span>
              <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 dark:text-emerald-400 px-2 py-0.5 rounded font-bold text-[9px]">
                ACTIVE
              </span>
            </div>
            
            <div className="space-y-1 bg-slate-900/20 p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
              <div className="flex justify-between">
                <span className="text-slate-500">Plan type:</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">Recruiter Pro ($149/mo)</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Next invoice:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">June 23, 2026</span>
              </div>
            </div>

            <button 
              onClick={() => alert('Redirecting to Stripe Billing Customer Portal Simulator...')}
              className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              Manage Billing Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// AI Copilot Conversational Chat Widget Component
function AICopilotWidget() {
  const { addNotification } = useNotification();
  const [messages, setMessages] = useState<any[]>([
    { sender: 'ai', text: 'Hi there! I am your HireFlow AI Assistant. Ask me queries like "Show top React Developers" or "Who missed interviews?" to look up candidate profiles!' }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setSending(true);

    try {
      const res = await fetch('/api/chat/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error');

      setMessages(prev => [
        ...prev,
        { 
          sender: 'ai', 
          text: data.reply,
          candidates: data.candidates 
        }
      ]);
      
      if (data.candidates && data.candidates.length > 0) {
        addNotification('AI Copilot Search', `Retrieved ${data.candidates.length} matching candidate(s).`, 'success');
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an issue processing that query. Please make sure the sandbox server is running.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="glass-card p-5 rounded-2xl border shadow-sm text-xs flex flex-col justify-between h-[340px] relative overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-850 pb-2 mb-2">
        <span className="font-bold text-[10px] uppercase text-indigo-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          AI Recopilot Assistant
        </span>
        <span className="text-[9px] text-slate-500 font-bold">ONLINE</span>
      </div>

      {/* Message history */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 py-1 text-[11px] leading-relaxed">
        {messages.map((m, idx) => (
          <div key={idx} className="space-y-1">
            <div className={`p-2.5 rounded-xl border ${
              m.sender === 'ai'
                ? 'bg-indigo-600/10 border-indigo-550/10 text-indigo-650 dark:text-indigo-400 mr-4'
                : 'bg-slate-900 border-slate-800 text-slate-300 ml-4 text-right'
            }`}>
              <p className="font-medium">{m.text}</p>
            </div>
            
            {/* Embedded Candidate list result cards */}
            {m.candidates && m.candidates.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5 pt-1 mr-4">
                {m.candidates.map((c: any) => (
                  <div key={c.id} className="bg-white dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850/80 p-2 rounded-lg flex justify-between items-center text-[10px]">
                    <div>
                      <span className="font-bold text-slate-700 dark:text-white block">{c.name}</span>
                      <span className="text-[8px] text-slate-500 block">{c.jobTitle} • {c.experienceYears} yrs</span>
                    </div>
                    <span className="font-bold text-indigo-400">{c.matchScore}% Match</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-1.5 text-slate-500 p-2">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>AI Assistant thinking...</span>
          </div>
        )}
      </div>

      {/* Input panel */}
      <form onSubmit={handleSendMessage} className="border-t border-slate-200/50 dark:border-slate-850 pt-2 flex gap-1.5">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-2 text-slate-850 dark:text-slate-100 focus:outline-none focus:border-indigo-650 font-medium"
          placeholder='Ask "Show React Developers"...'
        />
        <button 
          type="submit"
          disabled={!input.trim() || sending}
          className="bg-indigo-600 hover:bg-indigo-505 text-white font-semibold px-3 rounded-xl disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

