'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface NotificationContextProps {
  notifications: ToastNotification[];
  addNotification: (title: string, message: string, type: ToastNotification['type']) => void;
  removeNotification: (id: string) => void;
  connectRealtime: (token: string) => void;
  disconnectRealtime: () => void;
}

const NotificationContext = createContext<NotificationContextProps | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);
  const [eventSource, setEventSource] = useState<EventSource | null>(null);

  const addNotification = (title: string, message: string, type: ToastNotification['type'] = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setNotifications(prev => [...prev, { id, title, message, type }]);

    // Auto remove after 5 seconds
    setTimeout(() => {
      removeNotification(id);
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const connectRealtime = (token: string) => {
    if (eventSource) return;

    try {
      const es = new EventSource(`/api/realtime/stream?token=${encodeURIComponent(token)}`);
      
      es.addEventListener('notification', (event: any) => {
        try {
          const data = JSON.parse(event.data);
          addNotification(data.title, data.message, data.type || 'info');
        } catch (e) {
          console.error('Error parsing SSE notification payload:', e);
        }
      });

      es.addEventListener('connected', (event: any) => {
        console.log('SSE Realtime Stream connected successfully.');
      });

      es.onerror = (err) => {
        console.error('SSE Connection error:', err);
        es.close();
        setEventSource(null);
      };

      setEventSource(es);
    } catch (e) {
      console.error('Failed to establish SSE stream:', e);
    }
  };

  const disconnectRealtime = () => {
    if (eventSource) {
      eventSource.close();
      setEventSource(null);
      console.log('SSE Stream disconnected.');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (eventSource) eventSource.close();
    };
  }, [eventSource]);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification, connectRealtime, disconnectRealtime }}>
      {children}
      
      {/* Realtime Toasts UI overlay */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
        {notifications.map(n => {
          let bgClass = 'border-blue-500/30 text-blue-500';
          let icon = 'ℹ️';

          if (n.type === 'success') {
            bgClass = 'border-emerald-500/30 text-emerald-500 dark:text-emerald-400';
            icon = '✅';
          } else if (n.type === 'error') {
            bgClass = 'border-rose-500/30 text-rose-500 dark:text-rose-400';
            icon = '❌';
          } else if (n.type === 'warning') {
            bgClass = 'border-amber-500/30 text-amber-500 dark:text-amber-400';
            icon = '⚠️';
          }

          return (
            <div
              key={n.id}
              className={`glass-card p-4 rounded-xl border flex gap-3 shadow-xl transition-all duration-300 transform translate-y-0 opacity-100`}
            >
              <div className="text-xl flex-shrink-0">{icon}</div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-100">{n.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{n.message}</p>
              </div>
              <button
                onClick={() => removeNotification(n.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs self-start"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
