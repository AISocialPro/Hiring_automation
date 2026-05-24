'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowLeft, Mail, Lock, Loader2 } from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

export default function LoginPage() {
  const router = useRouter();
  const { addNotification, connectRealtime } = useNotification();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      addNotification('Welcome Back!', `Signed in successfully as ${data.user.name}`, 'success');
      
      // Connect to Server-Sent Events stream for real-time notifications
      connectRealtime(data.user.id);

      // Route to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
      addNotification('Sign In Failed', err.message || 'Invalid credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Back button */}
      <Link 
        href="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Home
      </Link>

      <div className="max-w-md w-full glass-card p-8 rounded-2xl border shadow-2xl relative">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-indigo-600 text-white p-2.5 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-600/20 mb-3">
            ⚡
          </div>
          <h2 className="text-2xl font-extrabold font-outfit tracking-tight">Sign In to HireFlow</h2>
          <p className="text-xs text-slate-400 mt-1">Enter your recruiter credentials to manage your agency</p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-xl mb-5 flex items-center gap-2">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600 transition-colors"
                placeholder="recruiter@agency.com"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Password</label>
            <div className="relative">
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-600 transition-colors"
                placeholder="••••••••"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex justify-between items-center text-xs font-medium mt-2">
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-slate-200">
              <input type="checkbox" className="rounded bg-slate-900 border-slate-850 text-indigo-600" />
              Remember me
            </label>
            <a href="#" onClick={() => alert('Forgot password simulator: In sandbox, use password "password123" with recruiter@hireflow.com')} className="text-indigo-400 hover:underline">
              Forgot password?
            </a>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 mt-6 pt-6 border-t border-slate-800/60">
          New to HireFlow?{' '}
          <Link href="/register" className="text-indigo-400 font-semibold hover:underline">
            Create Agency Workspace
          </Link>
        </div>

        {/* Demo login shortcuts */}
        <div className="mt-6 bg-indigo-950/20 border border-indigo-500/10 rounded-xl p-3.5 text-left text-xs">
          <span className="font-bold text-indigo-400 block mb-1">Sandbox Evaluation Credentials:</span>
          <div className="text-slate-400 space-y-1">
            <div>Email: <span className="text-slate-200 font-mono">recruiter@hireflow.com</span></div>
            <div>Password: <span className="text-slate-200 font-mono">password123</span></div>
          </div>
          <button 
            onClick={() => {
              setEmail('recruiter@hireflow.com');
              setPassword('password123');
            }}
            className="mt-2.5 text-[10px] bg-indigo-600/15 border border-indigo-500/25 text-indigo-300 font-bold px-2.5 py-1 rounded hover:bg-indigo-600/25 transition-colors"
          >
            Auto-fill Credentials
          </button>
        </div>
      </div>
    </div>
  );
}
