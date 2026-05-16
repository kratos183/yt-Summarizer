'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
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

export default function SummaryDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchSummary = async () => {
      try {
        const res = await fetch(`${API_URL}/api/history/${id}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setData(json.data);
      } catch (err: any) {
        toast.error(err.message || 'Failed to load summary');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [id]);

  const handleCopy = async () => {
    if (!data) return;
    const text = `${data.title}\n\nSUMMARY:\n${data.summary}\n\nKEY POINTS:\n${data.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="logo">
            <div className="logo-icon">🎬</div>
            SummarizeAI
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-link">Summarize</Link>
            <Link href="/history" className="nav-link">History</Link>
          </div>
        </div>
      </nav>

      <main className="container" style={{ paddingTop: 48, paddingBottom: 80 }}>
        {loading && (
          <div className="loading-wrapper">
            <div className="spinner" />
            <p className="loading-text">Loading summary...</p>
          </div>
        )}

        {!loading && !data && (
          <div className="empty-state">
            <div className="empty-icon">😕</div>
            <h3>Summary not found</h3>
            <p>It may have been deleted.</p>
            <br />
            <Link href="/history" className="btn-primary" style={{ display: 'inline-flex' }}>
              ← Back to History
            </Link>
          </div>
        )}

        {!loading && data && (
          <div className="result-section">
            {/* Back link */}
            <Link
              href="/history"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', marginBottom: 24, transition: 'color 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-purple)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              ← Back to History
            </Link>

            {/* Video Preview */}
            <div className="video-preview">
              <img
                src={data.thumbnail || `https://img.youtube.com/vi/${data.videoId}/hqdefault.jpg`}
                alt={data.title}
                className="video-thumbnail"
              />
              <div className="video-meta">
                <div className="video-title">{data.title}</div>
                {data.mainTopic && (
                  <div className="video-topic">📌 {data.mainTopic}</div>
                )}
                <a
                  href={data.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="video-link"
                >
                  ▶ Watch on YouTube
                </a>
              </div>
            </div>

            {/* Key Points */}
            {data.keyPoints?.length > 0 && (
              <div className="summary-card">
                <div className="card-header">
                  <div className="card-icon">🔑</div>
                  <span className="card-title">Key Points</span>
                </div>
                <div className="card-body">
                  <ul className="key-points-list">
                    {data.keyPoints.map((point, i) => (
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
                <button className="copy-btn" onClick={handleCopy} id="copy-btn">
                  {copied ? '✓ Copied' : '📋 Copy'}
                </button>
              </div>
              <div className="card-body">
                <div className="summary-text">
                  {data.summary.split('\n').filter(Boolean).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Takeaway */}
            {data.takeaway && (
              <div className="summary-card">
                <div className="card-header">
                  <div className="card-icon">💡</div>
                  <span className="card-title">Key Takeaway</span>
                </div>
                <div className="card-body">
                  <div className="takeaway-box">"{data.takeaway}"</div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Built with <span>♥</span> using Next.js + Express + MongoDB + Google Gemini</p>
      </footer>
    </>
  );
}
