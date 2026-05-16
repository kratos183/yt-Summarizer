'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface SummaryData {
  _id: string;
  videoUrl: string;
  videoId: string;
  title: string;
  thumbnail: string;
  summary: string;
  keyPoints: string[];
  takeaway?: string;
  mainTopic?: string;
  createdAt: string;
}

const LOADING_STEPS = [
  { label: 'Fetching YouTube transcript...', delay: 0 },
  { label: 'Cleaning transcript data...', delay: 3000 },
  { label: 'AI is reading & analyzing...', delay: 6000 },
  { label: 'Generating structured summary...', delay: 10000 },
];

export default function HomePage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<SummaryData | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!url.trim()) {
      toast.error('Please enter a YouTube URL');
      return;
    }

    if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
      toast.error('Please enter a valid YouTube URL');
      return;
    }

    setLoading(true);
    setResult(null);
    setLoadingStep(0);

    // Animate loading steps
    LOADING_STEPS.forEach((step, i) => {
      setTimeout(() => setLoadingStep(i), step.delay);
    });

    try {
      const res = await fetch(`${API_URL}/api/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoUrl: url.trim() }),
      });

      const json = await res.json();

      if (!res.ok) throw new Error(json.error || 'Something went wrong');

      setResult(json.data);
      toast.success(json.cached ? '⚡ Loaded from cache!' : '✅ Summary generated!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to summarize. Please try again.');
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    const text = `${result.title}\n\nSUMMARY:\n${result.summary}\n\nKEY POINTS:\n${result.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="logo">
            <div className="logo-icon">🎬</div>
            SummarizeAI
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-link active">Summarize</Link>
            <Link href="/history" className="nav-link">History</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div className="hero">
        <div className="container">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Powered by Google Gemini 1.5 Flash · 100% Free
          </div>

          <h1>
            Summarize Any{' '}
            <span className="gradient-text">YouTube Video</span>
            <br />
            in Seconds with AI
          </h1>

          <p className="hero-subtitle">
            Paste a YouTube URL and get an AI-powered summary, key points, and insights — instantly.
            No login required.
          </p>

          {/* INPUT CARD */}
          <div className="input-card">
            <div className="input-group">
              <input
                id="youtube-url-input"
                type="url"
                className="url-input"
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !loading && handleSummarize()}
                disabled={loading}
              />
              <button
                id="summarize-btn"
                className="btn-primary"
                onClick={handleSummarize}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    Analyzing...
                  </>
                ) : (
                  <>✨ Summarize</>
                )}
              </button>
            </div>
            <p className="input-hint">
              Works with YouTube videos that have captions/subtitles enabled
            </p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="container" style={{ paddingBottom: 80 }}>

        {/* LOADING STATE */}
        {loading && (
          <div className="loading-wrapper">
            <div className="spinner" />
            <p className="loading-text">AI is working its magic...</p>
            <div className="loading-steps">
              {LOADING_STEPS.map((step, i) => (
                <div key={i} className={`loading-step ${i <= loadingStep ? 'active' : ''}`}>
                  <span className="step-dot" />
                  {step.label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RESULT */}
        {result && !loading && (
          <div className="result-section">

            {/* Video Preview */}
            <div className="video-preview">
              <img
                src={result.thumbnail || `https://img.youtube.com/vi/${result.videoId}/hqdefault.jpg`}
                alt={result.title}
                className="video-thumbnail"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <div className="video-meta">
                <div className="video-title">{result.title}</div>
                {result.mainTopic && (
                  <div className="video-topic">📌 {result.mainTopic}</div>
                )}
                <a
                  href={result.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="video-link"
                >
                  ▶ Watch on YouTube
                </a>
              </div>
            </div>

            {/* Key Points */}
            {result.keyPoints && result.keyPoints.length > 0 && (
              <div className="summary-card">
                <div className="card-header">
                  <div className="card-icon">🔑</div>
                  <span className="card-title">Key Points</span>
                </div>
                <div className="card-body">
                  <ul className="key-points-list">
                    {result.keyPoints.map((point, i) => (
                      <li key={i} className="key-point-item">
                        <span className="key-point-num">{i + 1}</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Full Summary */}
            <div className="summary-card">
              <div className="card-header">
                <div className="card-icon">📄</div>
                <span className="card-title">Full Summary</span>
                <button
                  className="copy-btn"
                  onClick={handleCopy}
                  id="copy-summary-btn"
                >
                  {copied ? '✓ Copied' : '📋 Copy'}
                </button>
              </div>
              <div className="card-body">
                <div className="summary-text">
                  {result.summary.split('\n').filter(Boolean).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Key Takeaway */}
            {result.takeaway && (
              <div className="summary-card">
                <div className="card-header">
                  <div className="card-icon">💡</div>
                  <span className="card-title">Key Takeaway</span>
                </div>
                <div className="card-body">
                  <div className="takeaway-box">
                    "{result.takeaway}"
                  </div>
                </div>
              </div>
            )}

            {/* Try Another */}
            <div style={{ textAlign: 'center', marginTop: 32 }}>
              <button
                className="btn-primary"
                onClick={() => { setResult(null); setUrl(''); }}
                style={{ margin: '0 auto' }}
                id="try-another-btn"
              >
                ↩ Summarize Another Video
              </button>
            </div>
          </div>
        )}

        {/* FEATURES (shown when no result and not loading) */}
        {!result && !loading && (
          <div className="stats-bar" style={{ marginTop: 48 }}>
            <div className="stat-item">
              <div className="stat-number">⚡</div>
              <div className="stat-label">Under 30 seconds</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">🆓</div>
              <div className="stat-label">100% Free</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">🧠</div>
              <div className="stat-label">Gemini AI Powered</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">💾</div>
              <div className="stat-label">Results Cached</div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <p>Built with <span>♥</span> using Next.js + Express + MongoDB + Google Gemini</p>
      </footer>
    </>
  );
}
