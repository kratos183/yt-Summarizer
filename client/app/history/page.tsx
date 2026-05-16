'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface HistoryItem {
  _id: string;
  videoId: string;
  videoUrl: string;
  title: string;
  thumbnail: string;
  mainTopic?: string;
  createdAt: string;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/api/history`);
      const json = await res.json();
      setItems(json.data || []);
    } catch {
      toast.error('Could not load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await fetch(`${API_URL}/api/history/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success('Deleted!');
    } catch {
      toast.error('Failed to delete.');
    }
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
            <Link href="/" className="nav-link">Summarize</Link>
            <Link href="/history" className="nav-link active">History</Link>
          </div>
        </div>
      </nav>

      <div className="container-wide">
        <div className="page-header">
          <h1>
            Summary{' '}
            <span style={{
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              History
            </span>
          </h1>
          <p>All your previously summarized videos</p>
        </div>

        {loading && (
          <div className="loading-wrapper">
            <div className="spinner" />
            <p className="loading-text">Loading history...</p>
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No summaries yet</h3>
            <p>Go summarize a YouTube video first!</p>
            <br />
            <Link href="/" className="btn-primary" style={{ display: 'inline-flex' }}>
              ✨ Get Started
            </Link>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="history-grid">
            {items.map((item) => (
              <Link
                key={item._id}
                href={`/summary/${item._id}`}
                className="history-card"
                id={`history-card-${item._id}`}
              >
                {item.thumbnail ? (
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="history-thumb"
                    onError={(e) => {
                      const parent = (e.target as HTMLImageElement).parentElement;
                      if (parent) {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }
                    }}
                  />
                ) : (
                  <div className="history-thumb-fallback">🎬</div>
                )}

                <div className="history-card-body">
                  <div className="history-card-title">{item.title}</div>
                  {item.mainTopic && (
                    <div className="history-card-topic">{item.mainTopic}</div>
                  )}
                  <div className="history-card-date">
                    <span>📅</span>
                    {formatDate(item.createdAt)}
                    <button
                      onClick={(e) => handleDelete(item._id, e)}
                      style={{
                        marginLeft: 'auto',
                        background: 'transparent',
                        border: 'none',
                        color: '#6b6888',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = '#ec4899')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = '#6b6888')}
                      title="Delete"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <footer className="footer">
        <p>Built with <span>♥</span> using Next.js + Express + MongoDB + Google Gemini</p>
      </footer>
    </>
  );
}
