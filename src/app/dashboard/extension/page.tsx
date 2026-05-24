'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  Briefcase, 
  Database,
  Loader2,
  AlertCircle,
  FileText
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

// Custom SVG Icons
const Linkedin = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const Chrome = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="21.17" x2="12" y1="8" y2="8" />
    <line x1="3.95" x2="8.54" y1="6.06" y2="14" />
    <line x1="10.88" x2="15.46" y1="21.94" y2="14" />
  </svg>
);

export default function ChromeExtensionSimulator() {
  const { addNotification } = useNotification();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Scraper Mock Candidates
  const mockLinkedInProfiles = [
    {
      name: 'Sneha Patel',
      title: 'Senior React Developer at DevCorp',
      linkedinUrl: 'https://linkedin.com/in/snehapatel-mock',
      skills: 'React, Next.js, TypeScript, Tailwind CSS, Redux, GraphQL',
      experienceYears: '6',
      education: 'B.Tech in CS, Nirma University',
      summary: 'Frontend specialist with 6+ years experience designing next-gen dashboard panels and custom UI design libraries. Strong focus on dark mode layouts and Framer Motion transitions.',
      photo: '👩‍💻'
    },
    {
      name: 'Arjun Rao',
      title: 'AI Architect at NeuralSolutions',
      linkedinUrl: 'https://linkedin.com/in/arjunrao-mock',
      skills: 'Python, OpenAI API, LangChain, Embeddings, PostgreSQL, PyTorch',
      experienceYears: '4',
      education: 'M.S. in Intelligent Systems, bits Pilani',
      summary: 'ML Engineer specializing in Large Language Model fine-tunings, custom chatbot agents development, and RAG search similarity setups.',
      photo: '👨‍💻'
    }
  ];

  const [activeProfileIdx, setActiveProfileIdx] = useState(0);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [importing, setImporting] = useState(false);
  const [importedStatus, setImportedStatus] = useState(false);

  // Search Sourcing State
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [activeProfile, setActiveProfile] = useState<any>(mockLinkedInProfiles[0]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch('/api/jobs');
        const data = await res.json();
        setJobs(data);
        if (data.length > 0) {
          setSelectedJobId(data[0].id);
        }
      } catch (e) {
        console.error('Error fetching jobs:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleSearchProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setImportedStatus(false);
    try {
      const res = await fetch('/api/extension/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to search candidate');

      setActiveProfile(data.profile);
      addNotification('LinkedIn Profile Found', `Loaded candidate profile for ${data.profile.name}.`, 'success');
    } catch (err: any) {
      addNotification('Search Failed', err.message || 'Failed to search profile.', 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleImportProfile = async () => {
    if (!selectedJobId) {
      alert('Please create a Job opening first before importing candidates.');
      return;
    }

    const profile = activeProfile;
    setImporting(true);
    
    try {
      const response = await fetch('/api/extension/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          linkedinUrl: profile.linkedinUrl,
          name: profile.name,
          skills: profile.skills,
          experienceYears: profile.experienceYears,
          education: profile.education,
          summary: profile.summary,
          jobId: selectedJobId,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Import failed');

      setImportedStatus(true);
      addNotification(
        'LinkedIn Candidate Imported!',
        `Successfully scraped ${profile.name} and computed a match fit of ${data.candidate.matchScore}% against the job opening!`,
        'success'
      );

      // Trigger automatic SDR autopilot toast warning
      setTimeout(() => {
        addNotification(
          'Autopilot SDR Triggered',
          `AI SDR sent introductory WhatsApp to ${profile.name} and queued screening call log.`,
          'info'
        );
      }, 1500);

    } catch (err: any) {
      addNotification('Import Failed', err.message || 'Error occurred during scraping.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleNextProfile = () => {
    setImportedStatus(false);
    const nextIdx = (activeProfileIdx + 1) % mockLinkedInProfiles.length;
    setActiveProfileIdx(nextIdx);
    setActiveProfile(mockLinkedInProfiles[nextIdx]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[500px]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const profile = activeProfile;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold font-outfit tracking-tight">LinkedIn Sourcing Simulator</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Demonstrate how recruiters search and source profiles in 1-click using the HireFlow Chrome Extension widget.
        </p>
      </div>

      {/* Simulator Interface Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-slate-200/60 dark:border-slate-900 pt-8">
        {/* Left Side: Mocked LinkedIn Profile Page */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500">LinkedIn Profile Mock View</span>
            <button
              onClick={handleNextProfile}
              className="text-indigo-500 hover:underline flex items-center gap-1"
            >
              Simulate Next LinkedIn Profile
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* LinkedIn Search Bar */}
          <form onSubmit={handleSearchProfile} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search LinkedIn profiles by name or role (e.g. Vijay Sharma, React Developer)..."
              className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-650 font-semibold shadow-sm"
            />
            <button
              type="submit"
              disabled={searching || !searchQuery.trim()}
              className="bg-indigo-600 hover:bg-indigo-505 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
            >
              {searching ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  🔍 Search Profile
                </>
              )}
            </button>
          </form>

          {/* Profile Card Mock */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            {/* Header banner */}
            <div className="h-32 bg-slate-100 dark:bg-slate-800 flex items-center justify-end p-4">
              <Linkedin className="w-8 h-8 text-indigo-600 opacity-20" />
            </div>
            
            {/* Profile Info */}
            <div className="p-6 relative">
              {/* Photo circle */}
              <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-4xl absolute -top-12 left-6 select-none shadow-md">
                {profile.photo}
              </div>

              <div className="pt-12 space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    {profile.name}
                    <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-500 px-2 py-0.5 rounded border border-indigo-500/20 uppercase">
                      1st Connection
                    </span>
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-350 font-semibold mt-1">{profile.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">San Francisco, California • Contact Info</p>
                </div>

                {/* About section */}
                <div className="space-y-1.5 text-xs border-t border-slate-200/50 dark:border-slate-850 pt-4 leading-relaxed font-sans font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider mb-1">About Profile</span>
                  <p>{profile.summary}</p>
                </div>

                {/* Experience section */}
                <div className="space-y-2 border-t border-slate-200/50 dark:border-slate-850 pt-4 text-xs">
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider mb-2">Work Experience</span>
                  <div className="flex gap-3">
                    <Briefcase className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-slate-700 dark:text-slate-200">Senior Lead Developer</h4>
                      <p className="text-[10px] text-slate-400">DevCorp Solutions • Full-time • {profile.experienceYears} Years</p>
                    </div>
                  </div>
                </div>

                {/* Skills section */}
                <div className="space-y-2 border-t border-slate-200/50 dark:border-slate-850 pt-4 text-xs">
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider mb-2">Skills & Endorsements</span>
                  <div className="flex flex-wrap gap-1.5 font-semibold">
                    {profile.skills.split(', ').map((s: string, i: number) => (
                      <span key={i} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-lg text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Mocked Chrome Extension Panel widget overlay */}
        <div className="lg:col-span-4 space-y-4">
          <div className="text-xs font-semibold text-slate-500">
            HireFlow AI Chrome Extension Simulator
          </div>

          <div className="glass-card p-6 rounded-2xl border-2 border-indigo-600 shadow-xl space-y-6 flex flex-col justify-between h-[550px]">
            <div className="space-y-4 flex-1 overflow-y-auto pr-1">
              {/* Header inside extension */}
              <div className="flex items-center justify-between border-b border-slate-250 dark:border-slate-900 pb-3">
                <div className="flex items-center gap-2">
                  <Chrome className="w-5 h-5 text-indigo-500" />
                  <span className="font-bold text-xs tracking-tight text-slate-800 dark:text-white">HireFlow Extension</span>
                </div>
                <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded text-[8px] font-bold">V1.2</span>
              </div>

              {/* Scraped details form */}
              <div className="space-y-3.5 text-[11px] font-semibold text-slate-400">
                <div className="bg-slate-900/10 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-200 dark:border-slate-850 space-y-2">
                  <span className="text-[9px] uppercase font-bold text-indigo-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto-Detected Candidate Data
                  </span>
                  
                  <div className="text-slate-850 dark:text-slate-200 space-y-1 font-medium">
                    <div>Name: <span className="font-bold">{profile.name}</span></div>
                    <div>Experience: <span className="font-bold">{profile.experienceYears} Years</span></div>
                    <div>Education: <span className="font-bold">{profile.education}</span></div>
                    <div className="truncate">LinkedIn: <span className="font-mono text-[9px] truncate">{profile.linkedinUrl}</span></div>
                  </div>
                </div>

                {/* Select Job connection */}
                <div>
                  <label className="block text-slate-400 mb-1.5">Link Candidate to vacancy</label>
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                  >
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Actions button */}
            <div className="space-y-3">
              {importedStatus ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 p-3.5 rounded-xl text-center text-xs font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" />
                  Candidate Successfully Sourced!
                </div>
              ) : (
                <button
                  onClick={handleImportProfile}
                  disabled={importing || !selectedJobId}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-505 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5 transition-all"
                >
                  {importing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Parsing Profile Sourcing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 fill-current" />
                      Import to CRM Autopilot
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleNextProfile}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 text-xs font-semibold"
              >
                Skip Profile / Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
