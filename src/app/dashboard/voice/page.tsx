'use client';

import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  Play, 
  Volume2, 
  Activity, 
  ChevronRight, 
  Clock, 
  Check, 
  X, 
  Loader2,
  FileText,
  User,
  Zap,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

interface CallLog {
  id: string;
  candidateId: string;
  candidateName: string;
  phone: string;
  status: string;
  duration: number;
  recordingUrl: string | null;
  analysis: string | null;
  createdAt: string;
  transcript: { speaker: string; text: string }[];
}

export default function VoiceAIPage() {
  const { addNotification } = useNotification();
  const [logs, setLogs] = useState<CallLog[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialer States
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [callingState, setCallingState] = useState<'IDLE' | 'RINGING' | 'CONNECTED' | 'COMPLETED'>('IDLE');
  const [activeCallCandidate, setActiveCallCandidate] = useState<any>(null);
  const [liveTranscript, setLiveTranscript] = useState<{ speaker: string; text: string }[]>([]);
  const [activeTranscriptIdx, setActiveTranscriptIdx] = useState(0);

  // Playback State
  const [playingLog, setPlayingLog] = useState<CallLog | null>(null);

  // Interval Ref for Call Simulation Cleanup
  const callIntervalRef = React.useRef<any>(null);

  // Clear call interval on unmount
  useEffect(() => {
    return () => {
      if (callIntervalRef.current) {
        clearInterval(callIntervalRef.current);
      }
    };
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/voice');
      const data = await res.json();
      setLogs(data);
    } catch (e) {
      console.error('Error fetching voice logs:', e);
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await fetch('/api/candidates');
      const data = await res.json();
      // Only show candidates who are in general pool or not already successfully placed
      setCandidates(data.filter((c: any) => c.stage !== 'SELECTED'));
    } catch (e) {
      console.error('Error fetching candidates:', e);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchLogs(), fetchCandidates()]);
      setLoading(false);
    };
    init();
  }, []);

  // Simulator sequence for live phone call transcription
  const simulateCallTranscript = (candidate: any) => {
    // Clear any previous running simulation interval first
    if (callIntervalRef.current) {
      clearInterval(callIntervalRef.current);
      callIntervalRef.current = null;
    }

    const dialogs = [
      { speaker: 'AI Agent', text: `Hello, am I speaking with ${candidate.firstName}?` },
      { speaker: 'Candidate', text: 'Yes, this is they. Who is calling?' },
      { speaker: 'AI Agent', text: `Hi ${candidate.firstName}, I'm the AI SDR recruiter from HireFlow. I saw your application for our open role. Are you free for a quick pre-screening chat?` },
      { speaker: 'Candidate', text: 'Yes, I have 5 minutes. Go ahead.' },
      { speaker: 'AI Agent', text: `Excellent. Your profile highlights expertise in ${candidate.skills || 'software engineering'}. Can you tell me about your experience managing production deployments?` },
      { speaker: 'Candidate', text: 'Sure. I lead our AWS deployments and set up CI/CD workflows using GitHub Actions.' },
      { speaker: 'AI Agent', text: 'That aligns perfectly. What are your salary expectations for this role?' },
      { speaker: 'Candidate', text: 'I am looking for around $95,000 annually.' },
      { speaker: 'AI Agent', text: 'Got it, we can work with that. I am confirming your next technical call with our hiring lead. Wednesday at 2:00 PM. I am sending Meet details right now.' },
      { speaker: 'Candidate', text: 'Perfect. Thank you!' }
    ];

    setLiveTranscript([]);
    setActiveTranscriptIdx(0);
    
    // Ring for 3 seconds, then connect
    setCallingState('RINGING');
    setTimeout(() => {
      setCallingState('CONNECTED');
      
      // Print dialogues one by one
      let currentIdx = 0;
      const interval = setInterval(() => {
        if (currentIdx < dialogs.length) {
          const nextDialogue = dialogs[currentIdx];
          if (nextDialogue) {
            setLiveTranscript(prev => [...prev, nextDialogue]);
          }
          currentIdx++;
          setActiveTranscriptIdx(currentIdx);
        } else {
          clearInterval(interval);
          if (callIntervalRef.current === interval) {
            callIntervalRef.current = null;
          }
          setCallingState('COMPLETED');
          addNotification('AI Call Completed', `Call with ${candidate.firstName} finished. Candidate successfully qualified!`, 'success');
          
          // Refresh logs
          setTimeout(() => {
            fetchLogs();
            fetchCandidates();
          }, 1000);
        }
      }, 2500); // dialogue bubble every 2.5s
      
      callIntervalRef.current = interval;
    }, 3000);
  };

  const handleStartCall = async () => {
    if (!selectedCandidateId) return;

    const cand = candidates.find(c => c.id === selectedCandidateId);
    if (!cand) return;

    setActiveCallCandidate(cand);
    
    try {
      // POST to backend API to register the call log and trigger outbound (real or sandbox)
      const res = await fetch('/api/voice/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: selectedCandidateId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to trigger call');

      // Start the interactive simulation sequence
      simulateCallTranscript(cand);
    } catch (err: any) {
      addNotification('Outbound Failed', err.message || 'Error occurred', 'error');
    }
  };

  const stopLiveCall = () => {
    if (callIntervalRef.current) {
      clearInterval(callIntervalRef.current);
      callIntervalRef.current = null;
    }
    setCallingState('IDLE');
    setActiveCallCandidate(null);
    setLiveTranscript([]);
    addNotification('Call Disconnected', 'Active call aborted by recruiter.', 'info');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight">AI Outbound Voice Center</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Review AI phone screening history, analyze candidate answers, and dial candidates directly.</p>
        </div>
      </div>

      {/* Main Grid: Dialer Console on Left, Call Logs on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Phone Console Dialer Widget */}
        <div className="lg:col-span-4 space-y-6">
          <h2 className="text-xl font-bold font-outfit tracking-tight">Voice Dialer Console</h2>
          
          <div className="glass-card p-6 rounded-2xl border shadow-sm flex flex-col justify-between h-[450px] relative overflow-hidden">
            {/* Dialer layout */}
            {callingState === 'IDLE' && (
              <div className="space-y-6 flex-1 flex flex-col justify-center">
                <div className="text-center">
                  <div className="w-14 h-14 rounded-full bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
                    <PhoneCall className="w-6 h-6 text-indigo-500" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Initiate AI Screening</h3>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed px-4">
                    Select a candidate from your CRM pool below to trigger an automated outbound pre-screening voice call.
                  </p>
                </div>

                <div className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="block text-slate-400 mb-1.5">Select CRM Candidate</label>
                    <select
                      value={selectedCandidateId}
                      onChange={(e) => setSelectedCandidateId(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-3 text-slate-850 dark:text-slate-100 font-medium"
                    >
                      <option value="">Choose candidate...</option>
                      {candidates.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName} ({c.job?.title || 'General Pool'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleStartCall}
                    disabled={!selectedCandidateId}
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-505 text-white font-bold shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Dial Screening Call
                  </button>
                </div>
              </div>
            )}

            {/* Ringing State */}
            {callingState === 'RINGING' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-full bg-indigo-600/20 flex items-center justify-center relative mb-6">
                  <span className="absolute inset-0 rounded-full bg-indigo-600/30 pulse-ring" />
                  <PhoneCall className="w-8 h-8 text-indigo-500" />
                </div>
                
                <h3 className="text-base font-extrabold text-white">Ringing Outbound...</h3>
                <span className="text-xs text-slate-400 mt-1">{activeCallCandidate?.firstName} {activeCallCandidate?.lastName}</span>
                <span className="text-[10px] text-slate-500 mt-0.5">{activeCallCandidate?.phone}</span>
                
                <button 
                  onClick={stopLiveCall}
                  className="mt-8 px-6 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-550/20 text-rose-500 text-xs font-bold transition-all"
                >
                  Cancel Call
                </button>
              </div>
            )}

            {/* Call Connected Active Transcription View */}
            {(callingState === 'CONNECTED' || callingState === 'COMPLETED') && (
              <div className="flex-1 flex flex-col justify-between min-h-0">
                <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-850 pb-2 mb-3">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-indigo-400">Live Call connected</span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                      {activeCallCandidate?.firstName} {activeCallCandidate?.lastName}
                    </h4>
                  </div>
                  
                  {/* Waveform indicator */}
                  {callingState === 'CONNECTED' && (
                    <div className="flex items-center gap-0.5 h-4">
                      {[1, 2, 3, 4, 5].map(w => (
                        <span key={w} className="w-0.5 bg-indigo-500 wave-bar rounded-full h-full" style={{ animationDelay: `${w * 0.15}s` }} />
                      ))}
                    </div>
                  )}
                  {callingState === 'COMPLETED' && (
                    <span className="bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded text-[8px] font-bold">COMPLETED</span>
                  )}
                </div>

                {/* Live Transcript scroll container */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-[11px] py-2">
                  {liveTranscript.map((t, idx) => {
                    if (!t) return null;
                    return (
                      <div key={idx} className={`p-2.5 rounded-xl border ${
                        t.speaker === 'AI Agent' 
                          ? 'bg-indigo-600/10 border-indigo-550/15 text-indigo-650 dark:text-indigo-400 mr-8 text-left' 
                          : 'bg-slate-900 border-slate-800 text-slate-350 ml-8 text-right'
                      }`}>
                        <span className="text-[8px] uppercase font-bold block opacity-60 mb-0.5">{t.speaker}</span>
                        <p className="leading-relaxed font-medium">{t.text}</p>
                      </div>
                    );
                  })}
                  {liveTranscript.length === 0 && (
                    <div className="text-center text-slate-500 py-12 italic">Connecting audio stream...</div>
                  )}
                </div>

                {/* Dialer footer action */}
                <div className="border-t border-slate-200/50 dark:border-slate-850 pt-3 flex gap-2">
                  {callingState === 'CONNECTED' ? (
                    <button
                      onClick={stopLiveCall}
                      className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-lg shadow-rose-500/20"
                    >
                      Disconnect Call
                    </button>
                  ) : (
                    <button
                      onClick={() => setCallingState('IDLE')}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                    >
                      Return to console
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Call History logs */}
        <div className="lg:col-span-8 space-y-6">
          <h2 className="text-xl font-bold font-outfit tracking-tight">Pre-Screening Call Logs</h2>
          
          <div className="glass-card rounded-2xl border overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-900 text-slate-500 font-bold">
                    <th className="p-4">Candidate name</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Duration</th>
                    <th className="p-4">Analysis summary</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-900/50 font-medium">
                  {logs.map((log) => (
                    <React.Fragment key={log.id}>
                      <tr 
                        className="hover:bg-slate-50 dark:hover:bg-slate-900/40 cursor-pointer"
                        onClick={() => setPlayingLog(playingLog?.id === log.id ? null : log)}
                      >
                        <td className="p-4">
                          <div className="font-bold text-slate-800 dark:text-slate-100">{log.candidateName}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{log.phone}</div>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            log.status === 'COMPLETED' 
                              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                              : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-4 text-center text-slate-500">{log.duration}s</td>
                        <td className="p-4 max-w-xs truncate text-slate-600 dark:text-slate-450">{log.analysis}</td>
                        <td className="p-4 text-right">
                          <button
                            className="p-2 bg-indigo-600/10 border border-indigo-500/20 text-indigo-500 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                            title="Play Transcript Dialogue"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>

                      {/* Expandable transcript playback view */}
                      {playingLog?.id === log.id && (
                        <tr>
                          <td colSpan={5} className="bg-slate-900/10 dark:bg-slate-900/30 p-4 border-t border-b border-slate-200/60 dark:border-slate-900">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between text-xs border-b border-slate-200/50 dark:border-slate-850 pb-2">
                                <span className="font-bold text-indigo-400">Pre-Screening Script Transcript Dialogue</span>
                                <span className="text-[10px] text-slate-500">Audio playback: 128kbps stereo source</span>
                              </div>

                              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 text-xs">
                                {log.transcript.map((dialogue, idx) => {
                                  if (!dialogue) return null;
                                  return (
                                    <div key={idx} className={`p-2.5 rounded-xl border max-w-md ${
                                      dialogue.speaker === 'AI Agent' 
                                        ? 'bg-indigo-600/10 border-indigo-550/15 text-indigo-650 dark:text-indigo-400 mr-12 text-left' 
                                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-350 ml-12 text-right'
                                    }`}>
                                      <span className="text-[8px] uppercase font-bold block opacity-60 mb-0.5">{dialogue.speaker}</span>
                                      <p className="leading-relaxed font-medium">{dialogue.text}</p>
                                    </div>
                                  );
                                })}
                                {log.transcript.length === 0 && (
                                  <div className="text-center text-slate-500 italic">No text transcript logs registered for this call.</div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}

                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-slate-500">
                        No voice screening call logs available. Dial a candidate to register logs.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
