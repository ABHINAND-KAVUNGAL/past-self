import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth/auth-context';
import { DecisionsProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'PAST SELF — AI Decision Journal',
  description: 'An AI Decision Journal that captures reasoning at the moment of decision-making, protects historical convictions from hindsight bias, and lets you interrogate your past self.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-[#FBFBFD] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] antialiased">
        <AuthProvider>
          <DecisionsProvider>
            {children}
          </DecisionsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
