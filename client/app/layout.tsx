import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI YouTube Summarizer — Get Video Summaries Instantly',
  description:
    'Paste any YouTube URL and get an AI-powered summary in seconds. Free, fast, and powered by Google Gemini.',
  keywords: 'youtube summarizer, AI video summary, youtube AI, free summarizer',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e1b2e',
              color: '#e2e8f0',
              border: '1px solid rgba(139, 92, 246, 0.3)',
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
