'use client';

import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Plus, 
  Trash2, 
  Zap, 
  ArrowUpRight, 
  TrendingUp, 
  Check, 
  Play, 
  Square,
  Sparkles,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

interface Job {
  id: string;
  title: string;
  department: string;
  description: string;
  requirements: string;
  skills: string;
  experienceMin: number;
  salaryMin: number | null;
  salaryMax: number | null;
  status: string;
  aiSummary: string | null;
  createdAt: string;
  candidateCounts: {
    APPLIED: number;
    SCREENING: number;
    INTERVIEW: number;
    SELECTED: number;
    REJECTED: number;
  };
  totalCandidates: number;
  activeCampaign?: { id: string; status: string; isSdrMode: boolean } | null;
}

export default function JobsPage() {
  const { addNotification } = useNotification();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [skills, setSkills] = useState('');
  const [experienceMin, setExperienceMin] = useState('3');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      setJobs(data);
    } catch (e) {
      console.error('Failed to load jobs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          department,
          description,
          requirements,
          skills,
          experienceMin,
          salaryMin: salaryMin || undefined,
          salaryMax: salaryMax || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create job');
      }

      addNotification('Job Vacancy Created', `Successfully posted job '${title}' and generated AI Summary!`, 'success');
      
      // Reset
      setTitle('');
      setDescription('');
      setRequirements('');
      setSkills('');
      setSalaryMin('');
      setSalaryMax('');
      setShowModal(false);
      
      // Refresh list
      fetchJobs();
    } catch (err: any) {
      addNotification('Job Creation Failed', err.message || 'Error occurred', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteJob = async (id: string, jobTitle: string) => {
    if (!confirm(`Are you sure you want to delete the job vacancy: ${jobTitle}?`)) return;

    try {
      const res = await fetch(`/api/jobs?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');

      addNotification('Job Deleted', `Job vacancy '${jobTitle}' removed.`, 'success');
      fetchJobs();
    } catch (err) {
      addNotification('Delete Failed', 'Could not remove job.', 'error');
    }
  };

  const toggleSdrMode = async (jobId: string, currentSdrState: boolean) => {
    try {
      // Mock toggling autopilot SDR mode on the vacancy
      const updatedJobs = jobs.map(j => {
        if (j.id === jobId) {
          const isSdrMode = !currentSdrState;
          return {
            ...j,
            activeCampaign: isSdrMode ? { id: 'campaign-1', status: 'RUNNING', isSdrMode: true } : null
          };
        }
        return j;
      });
      setJobs(updatedJobs);

      addNotification(
        !currentSdrState ? 'AI SDR Autopilot ACTIVE' : 'AI SDR Autopilot DEACTIVATED',
        !currentSdrState 
          ? 'Autopilot will now screen new resumes, send WhatsApp intro, and queue voice calls!'
          : 'Autopilot campaign turned off.',
        !currentSdrState ? 'success' : 'info'
      );
    } catch (err) {
      addNotification('Error', 'Failed to toggle SDR campaign.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[500px]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">Active Job Openings</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Create job vacancies, review AI summaries, and configure outbound SDR Autopilot mode.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-505 text-white font-semibold text-xs px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Create Job vacancy
        </button>
      </div>

      {/* Jobs Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jobs.map(job => {
          const isAutopilotActive = !!job.activeCampaign;

          return (
            <div 
              key={job.id} 
              className={`glass-card p-6 rounded-2xl border transition-all shadow-sm flex flex-col justify-between gap-6 ${
                isAutopilotActive ? 'border-indigo-550/40 ring-1 ring-indigo-500/20' : 'hover:border-indigo-500/20'
              }`}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{job.department}</span>
                    <h3 className="text-lg font-bold font-outfit text-slate-800 dark:text-white mt-0.5">{job.title}</h3>
                  </div>
                  
                  {/* Delete button */}
                  <button 
                    onClick={() => handleDeleteJob(job.id, job.title)}
                    className="text-slate-400 hover:text-rose-500 p-1.5 rounded transition-colors"
                    title="Delete Job"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Details strip */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>💼 Min Experience: {job.experienceMin} yrs</span>
                  {job.salaryMin && (
                    <span>💰 Salary: ${job.salaryMin.toLocaleString()} - ${job.salaryMax?.toLocaleString()}</span>
                  )}
                  <span>👥 Applicants: {job.totalCandidates}</span>
                </div>

                {/* AI Summary Card */}
                {job.aiSummary && (
                  <div className="bg-indigo-950/20 border border-indigo-500/10 p-3 rounded-xl space-y-1.5">
                    <span className="text-[9px] uppercase font-bold text-indigo-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 animate-pulse" />
                      AI Recruiter Summary
                    </span>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans font-medium">
                      {job.aiSummary}
                    </p>
                  </div>
                )}

                {/* Stage Progress summary */}
                <div className="grid grid-cols-5 gap-1.5 bg-slate-900/10 dark:bg-slate-900/30 p-2.5 rounded-xl text-center text-[10px] font-bold">
                  <div>
                    <span className="text-slate-500 block">Applied</span>
                    <span className="text-slate-700 dark:text-slate-300 block mt-1">{job.candidateCounts.APPLIED}</span>
                  </div>
                  <div>
                    <span className="text-amber-500 block">Screening</span>
                    <span className="text-slate-700 dark:text-slate-300 block mt-1">{job.candidateCounts.SCREENING}</span>
                  </div>
                  <div>
                    <span className="text-indigo-400 block">Interview</span>
                    <span className="text-slate-700 dark:text-slate-300 block mt-1">{job.candidateCounts.INTERVIEW}</span>
                  </div>
                  <div>
                    <span className="text-emerald-500 block">Hired</span>
                    <span className="text-slate-700 dark:text-slate-300 block mt-1">{job.candidateCounts.SELECTED}</span>
                  </div>
                  <div>
                    <span className="text-rose-500 block">Reject</span>
                    <span className="text-slate-700 dark:text-slate-300 block mt-1">{job.candidateCounts.REJECTED}</span>
                  </div>
                </div>
              </div>

              {/* SDR Autopilot controllers */}
              <div className="border-t border-slate-200/60 dark:border-slate-900 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${isAutopilotActive ? 'bg-indigo-500 animate-ping' : 'bg-slate-550'}`} />
                  <span className="text-[10px] uppercase font-bold text-slate-500">
                    SDR AUTOPILOT: <span className={isAutopilotActive ? 'text-indigo-500' : 'text-slate-500'}>{isAutopilotActive ? 'RUNNING' : 'INACTIVE'}</span>
                  </span>
                </div>

                <button
                  onClick={() => toggleSdrMode(job.id, isAutopilotActive)}
                  className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold transition-all shadow flex items-center justify-center gap-1.5 ${
                    isAutopilotActive 
                      ? 'bg-rose-550/20 border border-rose-500/30 text-rose-500 hover:bg-rose-550/30'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                  }`}
                >
                  {isAutopilotActive ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Deactivate SDR
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Activate SDR Autopilot
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {jobs.length === 0 && (
          <div className="col-span-2 border border-dashed border-slate-350 dark:border-slate-800 rounded-2xl p-12 text-center">
            <Briefcase className="w-10 h-10 text-slate-500 mx-auto mb-4" />
            <h3 className="text-sm font-bold">No active job listings</h3>
            <p className="text-xs text-slate-500 mt-1">Create your first vacancy to start sourcing candidates.</p>
          </div>
        )}
      </div>

      {/* Create Job Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold font-outfit text-slate-800 dark:text-slate-100 mb-2">Create New Vacancy</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              Fill in the job details. Our AI will automatically parse parameters, compile title embeddings, and write a summary.
            </p>

            <form onSubmit={handleCreateJob} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Job Title</label>
                  <input 
                    type="text" 
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                    placeholder="Senior React Developer"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Department</label>
                  <select 
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="AI & Core Sourcing">AI & Core Sourcing</option>
                    <option value="Design">Design</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Job Description</label>
                <textarea 
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-850 dark:text-slate-100 font-medium leading-relaxed"
                  placeholder="Describe the main operations and responsibilities for this role..."
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Requirements (one per line)</label>
                <textarea 
                  required
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-850 dark:text-slate-100 font-medium leading-relaxed"
                  placeholder="- 5+ years of software design&#10;- Knowledge of CSS/HTML"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Required Skills (comma-separated)</label>
                <input 
                  type="text" 
                  required
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                  placeholder="React, TypeScript, Next.js, CSS"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Min Exp (Years)</label>
                  <input 
                    type="number" 
                    required
                    value={experienceMin}
                    onChange={(e) => setExperienceMin(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                    placeholder="3"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Min Salary ($)</label>
                  <input 
                    type="number" 
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                    placeholder="70000"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Max Salary ($)</label>
                  <input 
                    type="number" 
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded-xl px-3 py-2.5 text-slate-850 dark:text-slate-100 font-medium"
                    placeholder="120000"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={creating}
                className="w-full mt-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-505 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5"
              >
                {creating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating AI Summary & Indexing...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Publish Vacancy
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
