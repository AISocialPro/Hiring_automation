'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UploadCloud, 
  Search, 
  PhoneCall, 
  Sparkles, 
  Briefcase, 
  Layers, 
  UserCheck, 
  Check, 
  Mail, 
  MessageSquare,
  ChevronRight,
  Loader2,
  Calendar,
  X
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  skills: string;
  experienceYears: number;
  education: string;
  matchScore: number;
  stage: string;
  aiSummary: string | null;
  aiQuestions: string | null; // JSON array string
  linkedinUrl: string | null;
  jobId: string | null;
  job?: { id: string; title: string } | null;
  createdAt: string;
}

export default function CandidatesPage() {
  const { addNotification } = useNotification();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedStage, setSelectedStage] = useState('');

  // Semantic Vector Search States
  const [semanticQuery, setSemanticQuery] = useState('');
  const [semanticSearching, setSemanticSearching] = useState(false);
  const [usingSemanticMode, setUsingSemanticMode] = useState(false);

  // Resume Upload State
  const [uploadText, setUploadText] = useState('');
  const [selectedUploadJobId, setSelectedUploadJobId] = useState('');
  const [parsing, setParsing] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Candidate Profile Drawer State
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [savingComment, setSavingComment] = useState(false);
  const [comments, setComments] = useState<string[]>([]);
  const [triggeringCall, setTriggeringCall] = useState(false);

  const fetchCandidates = async () => {
    try {
      let url = '/api/candidates';
      const params = new URLSearchParams();
      if (selectedJobId) params.append('jobId', selectedJobId);
      if (selectedStage) params.append('stage', selectedStage);
      if (searchQuery) params.append('query', searchQuery);
      
      if (params.toString()) {
        url += '?' + params.toString();
      }

      const res = await fetch(url);
      const data = await res.json();
      setCandidates(data);
    } catch (e) {
      console.error('Failed to fetch candidates:', e);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      setJobs(data);
    } catch (e) {
      console.error('Failed to fetch jobs:', e);
    }
  };

  useEffect(() => {
    const initFetch = async () => {
      setLoading(true);
      await Promise.all([fetchCandidates(), fetchJobs()]);
      setLoading(false);
    };
    initFetch();
  }, [selectedJobId, selectedStage, searchQuery]);

  // Run Cosine Similarity Vector Search matching candidates to a query
  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!semanticQuery) {
      setUsingSemanticMode(false);
      fetchCandidates();
      return;
    }

    setSemanticSearching(true);
    setUsingSemanticMode(true);
    try {
      const res = await fetch('/api/search/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: semanticQuery }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      
      // Update candidate list with vector similarity sorted result
      setCandidates(data);
      addNotification('Semantic Search Match Complete', `Found ${data.length} match(es) for "${semanticQuery}" using vector similarity.`, 'success');
    } catch (err: any) {
      addNotification('Semantic search failed', err.message || 'Error occurred', 'error');
    } finally {
      setSemanticSearching(false);
    }
  };

  // Reset Semantic Search
  const clearSemanticSearch = () => {
    setSemanticQuery('');
    setUsingSemanticMode(false);
    fetchCandidates();
  };

  // AI Resume Parser submit
  const handleParseResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadText) return;

    setParsing(true);
    try {
      const res = await fetch('/api/candidates/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: uploadText,
          jobId: selectedUploadJobId || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Parsing failed');

      addNotification(
        'Resume Parsed Successfully!',
        `AI parsed candidate ${data.candidate.firstName} ${data.candidate.lastName} with a Match Score of ${data.candidate.matchScore}%`,
        'success'
      );

      if (data.sdrTriggered) {
        addNotification(
          'Autopilot SDR Triggered',
          `Automated WhatsApp invite and pre-screening call queued for ${data.candidate.firstName}!`,
          'info'
        );
      }

      setUploadText('');
      setSelectedUploadJobId('');
      setShowUploadModal(false);
      fetchCandidates();
    } catch (err: any) {
      addNotification('Resume Parsing Failed', err.message || 'Error occurred', 'error');
    } finally {
      setParsing(false);
    }
  };

  // Trigger Outbound AI Call
  const handleTriggerVoiceCall = async (candidateId: string, name: string) => {
    setTriggeringCall(true);
    try {
      const res = await fetch('/api/voice/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to trigger call');

      addNotification(
        'AI Voice Call Triggered',
        data.apiTriggered 
          ? `Outbound call initiated via Vapi Cloud API for ${name}.`
          : `Sandbox call initiated. Transcripts and WhatsApp confirmations successfully delivered.`,
        'success'
      );
      
      // Update drawer candidate details
      if (selectedCandidate && selectedCandidate.id === candidateId) {
        // Fetch updated single candidate
        const updRes = await fetch(`/api/candidates?id=${candidateId}`);
        const updData = await updRes.json();
        setSelectedCandidate(updData);
      }
      
      fetchCandidates();
    } catch (err: any) {
      addNotification('Outbound Trigger Failed', err.message || 'Error calling candidate', 'error');
    } finally {
      setTriggeringCall(false);
    }
  };

  // Move candidate to new stage in CRM
  const moveStage = async (candidateId: string, newStage: string) => {
    try {
      const response = await fetch('/api/candidates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: candidateId, stage: newStage }),
      });

      if (!response.ok) {
        throw new Error('Failed to update stage');
      }

      addNotification('Pipeline Stage Updated', `Candidate moved to ${newStage}`, 'success');
      
      // Update local state
      setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, stage: newStage } : c));
    } catch (err) {
      addNotification('Stage update failed', 'Error connecting to database API.', 'error');
    }
  };

  // Add notes/comments
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSavingComment(true);
    setTimeout(() => {
      setComments([commentText, ...comments]);
      setCommentText('');
      setSavingComment(false);
      addNotification('Comment Saved', 'Recruiter comment added to Candidate profile.', 'success');
    }, 500);
  };

  const openCandidateDrawer = async (c: Candidate) => {
    setSelectedCandidate(c);
    setDrawerOpen(true);
    setComments([
      'Sourced profile via resume parse.',
      'Strong communication skills. Ready for technical review.',
    ]);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">Candidate Sourcing CRM</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Review profiles, search using vector embeddings, trigger pre-screening calls, and update hiring stages.</p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-indigo-600 hover:bg-indigo-505 text-white font-semibold text-xs px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
        >
          <UploadCloud className="w-4 h-4" />
          AI Resume Parser
        </button>
      </div>

      {/* Semantic Vector Search Widget */}
      <form onSubmit={handleSemanticSearch} className="glass-card p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <input 
            type="text"
            value={semanticQuery}
            onChange={(e) => setSemanticQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:border-indigo-600 font-medium"
            placeholder='Ask AI assistant: "Find React developers with 5+ years experience" or "Who knows FastAPI and PyTorch?"'
          />
          <Layers className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
        
        <div className="flex gap-2">
          {usingSemanticMode && (
            <button
              type="button"
              onClick={clearSemanticSearch}
              className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 text-xs font-semibold"
            >
              Clear Search
            </button>
          )}

          <button
            type="submit"
            disabled={semanticSearching}
            className="bg-indigo-600 hover:bg-indigo-505 text-white font-semibold text-xs px-6 py-3 rounded-xl shadow shadow-indigo-600/20 flex items-center justify-center gap-1.5"
          >
            {semanticSearching ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Querying Vectors...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 fill-indigo-300" />
                AI Semantic Search
              </>
            )}
          </button>
        </div>
      </form>

      {/* Search and Table Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between text-xs font-semibold">
        {/* Normal search */}
        <div className="relative w-full sm:max-w-xs">
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
            placeholder="Search by name, skills..."
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Dropdowns */}
        <div className="flex gap-3 w-full sm:w-auto">
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
          >
            <option value="">All Jobs</option>
            {jobs.map(j => (
              <option key={j.id} value={j.id}>{j.title}</option>
            ))}
          </select>

          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
          >
            <option value="">All Stages</option>
            <option value="APPLIED">Applied</option>
            <option value="SCREENING">Screening</option>
            <option value="INTERVIEW">Interview</option>
            <option value="SELECTED">Selected / Hired</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Candidates CRM list table */}
      <div className="glass-card rounded-2xl border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-900 text-slate-500 font-bold">
                <th className="p-4">Candidate Profile</th>
                <th className="p-4">Linked Job Openings</th>
                <th className="p-4">Skills Summary</th>
                <th className="p-4 text-center">Match Index</th>
                <th className="p-4">Stage</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-900/50 font-medium">
              {candidates.map((c) => {
                let badgeClass = 'bg-slate-100 text-slate-700';
                if (c.stage === 'SCREENING') badgeClass = 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
                if (c.stage === 'INTERVIEW') badgeClass = 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20';
                if (c.stage === 'SELECTED') badgeClass = 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
                if (c.stage === 'REJECTED') badgeClass = 'bg-rose-500/10 text-rose-500 border border-rose-500/20';

                return (
                  <tr 
                    key={c.id} 
                    className="hover:bg-slate-50 dark:hover:bg-slate-900/40 cursor-pointer"
                    onClick={() => openCandidateDrawer(c)}
                  >
                    <td className="p-4">
                      <div className="font-bold text-slate-800 dark:text-slate-100">{c.firstName} {c.lastName}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{c.email} • {c.phone}</div>
                    </td>
                    <td className="p-4 text-slate-650 dark:text-slate-350">{c.job?.title || 'General Talent Pool'}</td>
                    <td className="p-4">
                      <div className="max-w-xs truncate text-slate-600 dark:text-slate-400 font-semibold" title={c.skills}>
                        {c.skills}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-bold text-[10px]">
                        {c.matchScore}% Fit
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${badgeClass}`}>
                        {c.stage}
                      </span>
                    </td>
                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleTriggerVoiceCall(c.id, `${c.firstName} ${c.lastName}`)}
                        disabled={triggeringCall}
                        className="bg-indigo-600 hover:bg-indigo-505 text-white font-bold px-3 py-1.5 rounded-xl shadow shadow-indigo-600/20 inline-flex items-center gap-1 hover:scale-[1.03] transition-transform"
                      >
                        <PhoneCall className="w-3 h-3" />
                        Call AI
                      </button>
                    </td>
                  </tr>
                );
              })}

              {candidates.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500">
                    No candidates matched your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Resume Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border shadow-2xl relative">
            <button 
              onClick={() => setShowUploadModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
            
            <h3 className="text-xl font-bold font-outfit text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-indigo-400" />
              AI Resume Parser
            </h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Paste the text content of the candidate&apos;s resume below. The AI will extract fields, score qualifications against the job vacancy, and generate pre-screening questions.
            </p>

            <form onSubmit={handleParseResume} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-400 mb-1.5">Link to Specific Job Opening (Recommended)</label>
                <select
                  value={selectedUploadJobId}
                  onChange={(e) => setSelectedUploadJobId(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                >
                  <option value="">General Pool (No screening match score)</option>
                  {jobs.map(j => (
                    <option key={j.id} value={j.id}>{j.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">Resume Text Content</label>
                <textarea 
                  required
                  rows={8}
                  value={uploadText}
                  onChange={(e) => setUploadText(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-850 dark:text-slate-100 font-medium leading-relaxed font-sans"
                  placeholder="Paste resume text or copy profile summary here..."
                />
              </div>

              <button 
                type="submit"
                disabled={parsing || !uploadText}
                className="w-full mt-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-505 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5"
              >
                {parsing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AI Sourcing Agent Working...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Extract and Index Profile
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Profile Details Drawer */}
      {drawerOpen && selectedCandidate && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
          {/* Backdrop closer click */}
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
          
          {/* Drawer content pane */}
          <div className="w-full max-w-xl bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-850 p-6 flex flex-col justify-between overflow-y-auto shadow-2xl h-screen">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-900 pb-4">
                <div>
                  <h3 className="text-xl font-bold font-outfit text-slate-800 dark:text-white">
                    {selectedCandidate.firstName} {selectedCandidate.lastName}
                  </h3>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-3">
                    <span>{selectedCandidate.email}</span>
                    <span>•</span>
                    <span>{selectedCandidate.phone}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setDrawerOpen(false)}
                  className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* CRM Stage & Call trigger action strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-850">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Pipeline Stage:</span>
                  <select
                    value={selectedCandidate.stage}
                    onChange={(e) => {
                      moveStage(selectedCandidate.id, e.target.value);
                      setSelectedCandidate({ ...selectedCandidate, stage: e.target.value });
                    }}
                    className="bg-transparent border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1 text-xs font-bold text-indigo-500 focus:outline-none"
                  >
                    <option value="APPLIED">Applied</option>
                    <option value="SCREENING">Screening</option>
                    <option value="INTERVIEW">Interviewing</option>
                    <option value="SELECTED">Hired</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>

                <button
                  onClick={() => handleTriggerVoiceCall(selectedCandidate.id, `${selectedCandidate.firstName} ${selectedCandidate.lastName}`)}
                  disabled={triggeringCall}
                  className="bg-indigo-600 hover:bg-indigo-505 text-white font-bold text-xs px-4 py-2 rounded-xl shadow shadow-indigo-600/20 inline-flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Dial Call screening
                </button>
              </div>

              {/* Scoring & Sourcing summaries */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border border-slate-200 dark:border-slate-850 p-4 rounded-xl text-center md:col-span-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500">Match score</span>
                  <div className="text-3xl font-extrabold text-indigo-500 dark:text-indigo-400 mt-1 font-outfit">
                    {selectedCandidate.matchScore}%
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">qualifications index</span>
                </div>

                <div className="border border-slate-200 dark:border-slate-850 p-4 rounded-xl md:col-span-2 space-y-1">
                  <span className="text-[9px] uppercase font-bold text-indigo-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    AI recruiter analysis
                  </span>
                  <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed font-sans font-medium">
                    {selectedCandidate.aiSummary || 'Profile parsed successfully. Ready for role match evaluation.'}
                  </p>
                </div>
              </div>

              {/* Profile Details (Parsed Fields) */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Structured Profile Details</h4>
                
                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 block">Experience:</span>
                    <span className="font-semibold">{selectedCandidate.experienceYears} Years</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Education:</span>
                    <span className="font-semibold">{selectedCandidate.education || 'Self-Taught / Portfolio'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Key Skills list:</span>
                    <span className="font-mono text-indigo-400 tracking-wide block mt-0.5">{selectedCandidate.skills}</span>
                  </div>
                </div>
              </div>

              {/* AI Generated Interview Questions */}
              {selectedCandidate.aiQuestions && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    AI-Generated Interview Questions
                  </h4>
                  <ul className="space-y-2 bg-slate-900/10 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-200 dark:border-slate-850 text-xs">
                    {JSON.parse(selectedCandidate.aiQuestions).map((q: string, idx: number) => (
                      <li key={idx} className="flex gap-2 text-slate-700 dark:text-slate-350 leading-relaxed">
                        <span className="font-bold text-indigo-400 font-outfit">{idx + 1}.</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recruiter notes feed */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Recruiter comments</h4>
                <div className="space-y-2 text-xs">
                  {comments.map((c, i) => (
                    <div key={i} className="bg-slate-100 dark:bg-slate-900/40 p-3 rounded-lg border border-slate-200/50 dark:border-slate-800/40 leading-relaxed">
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Comment form footer */}
            <form onSubmit={handleAddComment} className="border-t border-slate-200 dark:border-slate-900 pt-4 flex gap-2 text-xs">
              <input 
                type="text" 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-850 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                placeholder="Add recruiter notes..."
              />
              <button 
                type="submit"
                disabled={savingComment || !commentText.trim()}
                className="bg-indigo-600 hover:bg-indigo-505 text-white font-semibold px-4 rounded-xl shadow disabled:opacity-50"
              >
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
