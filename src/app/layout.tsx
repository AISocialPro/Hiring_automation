import type { Metadata } from 'next';
import './globals.css';
import { NotificationProvider } from '@/context/NotificationContext';

export const metadata: Metadata = {
  title: 'HireFlow AI - Recruitment Agency Sourcing & Calling Automation SaaS',
  description: 'Automate resume parsing, candidate scoring, email/WhatsApp outreach, and AI pre-screening voice calls in a simple Excel-like workflow.',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⚡</text></svg>" />
      </head>
      <body>
        <NotificationProvider>
          {children}
        </NotificationProvider>
      </body>
    </html>
  );
}
