import { getAllLinks } from '@/lib/links';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

.st-root {
  --paper: #F2EEE4;
  --paper-2: #ECE7DA;
  --card: #FFFFFF;
  --ink: #16140E;
  --ink-soft: #56503F;
  --muted: #8B8474;
  --hairline: #E4DECF;
  --accent: #3A3DF0;
  --ok: #1E8A4C;

  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 48px 22px 64px;
  background: var(--paper);
  background-image:
    radial-gradient(circle at 12% 18%, var(--paper-2) 0, transparent 45%),
    radial-gradient(circle at 88% 82%, var(--paper-2) 0, transparent 42%);
  color: var(--ink);
  font-family: "Space Grotesk", system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}
.st-root * { box-sizing: border-box; }

.st-card {
  width: 100%;
  max-width: 760px;
  background: var(--card);
  border: 1px solid var(--hairline);
  border-radius: 22px;
  padding: 40px 40px 36px;
  box-shadow: 0 1px 0 rgba(22,20,14,0.04), 0 18px 44px -22px rgba(22,20,14,0.28);
}

.st-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: "IBM Plex Mono", monospace;
  font-size: 12.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 28px;
  text-decoration: none;
}
.st-brand:hover { color: var(--ink-soft); }
.st-glyph {
  display: grid;
  place-items: center;
  width: 22px; height: 22px;
  border-radius: 7px;
  background: var(--ink);
  color: var(--paper);
}

.st-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 28px;
  flex-wrap: wrap;
  gap: 8px;
}
.st-title {
  margin: 0;
  font-size: clamp(24px, 5vw, 34px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
.st-count {
  font-family: "IBM Plex Mono", monospace;
  font-size: 13px;
  color: var(--muted);
}

.st-empty {
  padding: 48px 0;
  text-align: center;
  font-size: 15px;
  color: var(--muted);
}

.st-table {
  width: 100%;
  border-collapse: collapse;
}
.st-table th {
  font-family: "IBM Plex Mono", monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  text-align: left;
  padding: 0 12px 12px 0;
  border-bottom: 1.5px solid var(--hairline);
}
.st-table th:last-child { text-align: right; padding-right: 0; }

.st-table td {
  padding: 14px 12px 14px 0;
  border-bottom: 1px solid var(--hairline);
  vertical-align: middle;
  font-size: 14px;
}
.st-table td:last-child { text-align: right; padding-right: 0; }
.st-table tr:last-child td { border-bottom: none; }

.st-rank {
  font-family: "IBM Plex Mono", monospace;
  font-size: 12px;
  color: var(--muted);
  width: 32px;
}
.st-rank-top {
  color: var(--accent);
  font-weight: 600;
}

.st-code {
  font-family: "IBM Plex Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  color: var(--accent);
  text-decoration: none;
  white-space: nowrap;
}
.st-code:hover { text-decoration: underline; }

.st-url {
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink-soft);
  font-size: 13px;
}

.st-clicks {
  font-family: "IBM Plex Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink);
  white-space: nowrap;
}
.st-clicks-top { color: var(--ok); }

.st-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 28px;
  font-size: 14px;
  color: var(--muted);
  text-decoration: none;
  font-family: "IBM Plex Mono", monospace;
}
.st-back:hover { color: var(--ink-soft); }

@media (max-width: 560px) {
  .st-card { padding: 30px 22px 28px; border-radius: 18px; }
  .st-url { max-width: 160px; }
}
`;

function LinkGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function formatDate(ts: number): string {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function StatsPage() {
  const links = getAllLinks();

  return (
    <main className="st-root">
      <style>{STYLES}</style>
      <div className="st-card">
        <Link href="/" className="st-brand">
          <span className="st-glyph"><LinkGlyph /></span>
          snip
        </Link>

        <div className="st-header">
          <h1 className="st-title">Analytics</h1>
          <span className="st-count">{links.length} link{links.length !== 1 ? 's' : ''}</span>
        </div>

        {links.length === 0 ? (
          <div className="st-empty">No links yet. <Link href="/" style={{ color: 'var(--accent)' }}>Create one →</Link></div>
        ) : (
          <table className="st-table">
            <thead>
              <tr>
                <th style={{ width: 32 }}>#</th>
                <th>Short link</th>
                <th>Original URL</th>
                <th>Created</th>
                <th>Clicks</th>
              </tr>
            </thead>
            <tbody>
              {links.map((link, i) => (
                <tr key={link.code}>
                  <td className={`st-rank${i === 0 ? ' st-rank-top' : ''}`}>{i + 1}</td>
                  <td>
                    <a
                      href={`/${link.code}`}
                      className="st-code"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      /{link.code}
                    </a>
                  </td>
                  <td>
                    <span className="st-url" title={link.url}>{link.url}</span>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: 13, fontFamily: '"IBM Plex Mono", monospace', whiteSpace: 'nowrap' }}>
                    {formatDate(link.createdAt)}
                  </td>
                  <td>
                    <span className={`st-clicks${i === 0 && link.clicks > 0 ? ' st-clicks-top' : ''}`}>
                      {link.clicks}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <Link href="/" className="st-back">← Back to shortener</Link>
      </div>
    </main>
  );
}
