'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Sparkles, 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  PhoneCall, 
  MessageSquare, 
  Settings, 
  LogOut,
  Bell,
  Menu,
  X,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

// Custom Chrome SVG Icon
const Chrome = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="21.17" x2="12" y1="8" y2="8" />
    <line x1="3.95" x2="8.54" y1="6.06" y2="14" />
    <line x1="10.88" x2="15.46" y1="21.94" y2="14" />
  </svg>
);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { connectRealtime, disconnectRealtime } = useNotification();
  
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        
        if (!res.ok || !data.authenticated) {
          router.push('/login');
          return;
        }

        setUser(data.user);
        
        // Connect to SSE realtime notification channel
        connectRealtime(data.user.id);
      } catch (err) {
        console.error('Session loading failed:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchSession();

    return () => {
      disconnectRealtime();
    };
  }, []);

  useEffect(() => {
    // Sync dark mode style classes
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      disconnectRealtime();
      router.push('/login');
    } catch (err) {
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          <span className="text-xs text-slate-400">Loading recruiter workspace...</span>
        </div>
      </div>
    );
  }

  const navLinks = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Job Board', href: '/dashboard/jobs', icon: Briefcase },
    { label: 'Candidate CRM', href: '/dashboard/candidates', icon: Users },
    { label: 'Voice AI Agent', href: '/dashboard/voice', icon: PhoneCall },
    { label: 'LinkedIn Sourcing', href: '/dashboard/extension', icon: Chrome },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex">
      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-950 transform lg:transform-none transition-transform duration-300 flex flex-col justify-between ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex flex-col flex-1">
          {/* Logo / Header */}
          <div className="h-16 border-b border-slate-200 dark:border-slate-900 px-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 text-white p-1.5 rounded-lg font-bold text-base shadow">⚡</div>
              <span className="font-extrabold text-lg tracking-tight font-outfit">HireFlow<span className="text-indigo-600 dark:text-indigo-400">.AI</span></span>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-6 space-y-1.5">
            {navLinks.map(link => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.label}
                  href={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
                    isActive 
                      ? 'bg-indigo-600/10 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border-l-2 border-indigo-600'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile / Logout bottom */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-900 flex flex-col gap-2">
          {/* Agency badge */}
          {user?.whiteLabel?.customLogoUrl ? (
            <div className="flex items-center gap-2 px-2 py-1 mb-2 bg-slate-900/30 rounded border border-slate-800">
              <img src={user.whiteLabel.customLogoUrl} alt="Logo" className="w-5 h-5 object-contain" />
              <span className="text-[10px] truncate text-slate-400 font-bold">{user.tenantName}</span>
            </div>
          ) : (
            <div className="text-[10px] px-2 text-slate-500 truncate mb-1">
              Organization: <span className="font-bold text-slate-600 dark:text-slate-300">{user?.tenantName}</span>
            </div>
          )}

          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-100 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40">
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{user?.name}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.role}</div>
            </div>
            
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-500 p-1.5 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-h-screen">
        {/* Top Header navbar */}
        <header className="h-16 sticky top-0 z-20 border-b border-slate-200/60 dark:border-slate-850 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md px-6 flex items-center justify-between transition-colors duration-200">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Path indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Workspace</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-slate-800 dark:text-slate-200 font-semibold uppercase">
                {pathname.split('/').pop() || 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Dark Mode Toggler */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {/* Simple notification bell icon */}
            <div className="relative">
              <button className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors relative">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-500" />
              </button>
            </div>

            {/* Custom branding indicator */}
            <div className="bg-indigo-600/10 border border-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
              Pro Account
            </div>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>
      </div>

      {/* Background slide-out sidebar overlay for mobile */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}
    </div>
  );
}
