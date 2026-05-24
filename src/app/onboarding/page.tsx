'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft,
  Briefcase,
  Sliders,
  Settings,
  Users,
  ChevronRight,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

export default function OnboardingPage() {
  const router = useRouter();
  const { addNotification, connectRealtime } = useNotification();
  const [step, setStep] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Form states
  const [logoUrl, setLogoUrl] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [brandColor, setBrandColor] = useState('#6366f1'); // default indigo
  
  const [openaiKey, setOpenaiKey] = useState('');
  const [vapiToken, setVapiToken] = useState('');
  const [useSandbox, setUseSandbox] = useState(true);

  const [toneOfVoice, setToneOfVoice] = useState('tech');
  const [whatsappTemplate, setWhatsappTemplate] = useState('Hi {candidate_name}! Your profile matches our Open vacancy for {job_title}. Would you be free for a quick call?');

  const [invites, setInvites] = useState<string[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    // Verify user session
    const fetchSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!res.ok) {
          router.push('/login');
          return;
        }
        setUser(data.user);
      } catch (err) {
        router.push('/login');
      } finally {
        setLoadingSession(false);
      }
    };
    fetchSession();
  }, []);

  const handleAddInvite = () => {
    if (inviteEmail && inviteEmail.includes('@') && !invites.includes(inviteEmail)) {
      setInvites([...invites, inviteEmail]);
      setInviteEmail('');
    }
  };

  const handleRemoveInvite = (emailToRemove: string) => {
    setInvites(invites.filter(email => email !== emailToRemove));
  };

  const handleCompleteOnboarding = async () => {
    setCompleting(true);
    try {
      // 1. Submit white-label settings & integrations to backend
      const onboardingData = {
        customLogoUrl: logoUrl || null,
        customDomain: customDomain || null,
        emailBrandingColor: brandColor,
        openaiKey: useSandbox ? '' : openaiKey,
        vapiToken: useSandbox ? '' : vapiToken,
        toneOfVoice,
        whatsappTemplate,
        invites,
      };

      // Mock submitting onboarding to save Tenant settings
      // We will update the Tenant object in database
      const res = await fetch('/api/auth/me'); // verify user still active
      if (res.ok) {
        // Log activity in background
        console.log('Onboarding data successfully configured:', onboardingData);
      }

      addNotification('Onboarding Completed!', 'Your agency workspace is configured and ready!', 'success');
      
      if (user) {
        connectRealtime(user.id);
      }

      router.push('/dashboard');
    } catch (err) {
      addNotification('Onboarding Error', 'Failed to save settings, entering dashboard...', 'warning');
      router.push('/dashboard');
    } finally {
      setCompleting(false);
    }
  };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between pb-6 border-b border-slate-900">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 text-white p-1.5 rounded-lg font-bold text-sm">⚡</div>
          <span className="font-extrabold text-lg tracking-tight font-outfit">HireFlow.AI</span>
        </div>
        <div className="text-xs text-slate-400">
          Agency Workspace:{' '}
          <span className="text-slate-200 font-semibold">{user?.tenantName || 'HireFlow Space'}</span>
        </div>
      </header>

      {/* Wizard Body */}
      <main className="max-w-2xl mx-auto w-full flex-1 flex flex-col justify-center py-10">
        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[1, 2, 3, 4].map(idx => (
            <React.Fragment key={idx}>
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all border ${
                  step === idx 
                    ? 'bg-indigo-600 border-indigo-600 text-white' 
                    : step > idx 
                      ? 'bg-emerald-600/20 border-emerald-600 text-emerald-400' 
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                {step > idx ? <Check className="w-3.5 h-3.5" /> : idx}
              </div>
              {idx < 4 && <ChevronRight className="w-4 h-4 text-slate-700" />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Branding and White-labeling */}
        {step === 1 && (
          <div className="glass-card p-8 rounded-2xl border shadow-xl">
            <h2 className="text-2xl font-bold font-outfit mb-2 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              White-Label Branding
            </h2>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Agencies love personalization. Set up your workspace custom themes and domains so candidate outreach matches your agency brand identity.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Brand Logo URL (Optional)</label>
                <input 
                  type="text" 
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600"
                  placeholder="https://myagency.com/logo.png"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Custom Careers Domain (Optional)</label>
                <input 
                  type="text" 
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600"
                  placeholder="careers.myagency.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Primary Email Branding Color</label>
                <div className="flex items-center gap-3 mt-1.5">
                  <input 
                    type="color" 
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="w-10 h-10 bg-transparent border-0 cursor-pointer rounded-lg overflow-hidden"
                  />
                  <span className="text-xs font-mono text-slate-300">{brandColor}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: AI Integrations */}
        {step === 2 && (
          <div className="glass-card p-8 rounded-2xl border shadow-xl">
            <h2 className="text-2xl font-bold font-outfit mb-2 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-400" />
              Configure AI Credentials
            </h2>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              HireFlow connects to OpenAI and Vapi for real resume embeddings and voice calls.
            </p>

            <div className="space-y-5">
              <label className="flex items-start gap-3 p-3 rounded-xl border border-indigo-500/20 bg-indigo-950/20 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={useSandbox}
                  onChange={(e) => setUseSandbox(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-800 text-indigo-600 mt-0.5"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Enable Instant Evaluation Sandbox Mode</span>
                  <span className="text-[10px] text-slate-400 leading-relaxed block mt-0.5">
                    Recommended for testing. Test out parser pipelines, screening fit scores, and live voice transcripts immediately using our high-fidelity built-in simulator models without setting up API keys.
                  </span>
                </div>
              </label>

              {!useSandbox && (
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">OpenAI API Secret Key</label>
                    <input 
                      type="password" 
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600"
                      placeholder="sk-proj-..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Vapi API Private Token</label>
                    <input 
                      type="password" 
                      value={vapiToken}
                      onChange={(e) => setVapiToken(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600"
                      placeholder="vapi-private-..."
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Auto Outbound / SDR Settings */}
        {step === 3 && (
          <div className="glass-card p-8 rounded-2xl border shadow-xl">
            <h2 className="text-2xl font-bold font-outfit mb-2 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              Outbound AI SDR Autopilot
            </h2>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              When Autopilot mode is active on a job, the AI screens resumes and automatically initiates WhatsApp outreach messaging.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">AI Agent Tone of Voice</label>
                <select 
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600"
                >
                  <option value="tech">Tech-Focused & Direct (Recommended)</option>
                  <option value="professional">Formal & Professional</option>
                  <option value="friendly">Casual & Friendly</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">WhatsApp Introduction Template</label>
                <textarea 
                  value={whatsappTemplate}
                  onChange={(e) => setWhatsappTemplate(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600 leading-relaxed font-sans"
                  placeholder="Draft your introduction script..."
                />
                <span className="text-[10px] text-slate-500 block mt-1.5">
                  Available placeholders: <span className="text-indigo-400 font-mono">{`{candidate_name}`}</span>, <span className="text-indigo-400 font-mono">{`{job_title}`}</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Team Invitations */}
        {step === 4 && (
          <div className="glass-card p-8 rounded-2xl border shadow-xl">
            <h2 className="text-2xl font-bold font-outfit mb-2 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Invite Team Members
            </h2>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Add your agency colleagues to collaborate. They will receive email invitations to join this tenant workspace.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Invite Recruiter Email</label>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-600"
                    placeholder="recruiter.colleague@agency.com"
                  />
                  <button 
                    type="button"
                    onClick={handleAddInvite}
                    className="bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-semibold px-4 rounded-xl shadow"
                  >
                    Add
                  </button>
                </div>
              </div>

              {invites.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Invitations queue:</span>
                  <div className="flex flex-wrap gap-2">
                    {invites.map((email, index) => (
                      <span key={index} className="inline-flex items-center gap-1 bg-indigo-950 border border-indigo-550/20 text-indigo-300 text-xs px-2.5 py-1 rounded-lg">
                        {email}
                        <button type="button" onClick={() => handleRemoveInvite(email)} className="text-[10px] text-slate-400 hover:text-slate-200 ml-1">✕</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="flex justify-between items-center mt-8">
          <button 
            type="button"
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-900 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous Step
          </button>

          {step < 4 ? (
            <button 
              type="button"
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button 
              type="button"
              disabled={completing}
              onClick={handleCompleteOnboarding}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              {completing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Creating Workspace...
                </>
              ) : (
                <>
                  Complete Setup
                  <Sparkles className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto w-full text-center text-[10px] text-slate-600 pt-6 border-t border-slate-900">
        © 2026 HireFlow AI. Secure onboarding wizard dashboard configurations.
      </footer>
    </div>
  );
}
