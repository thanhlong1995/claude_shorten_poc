'use client';

import { useCallback, useRef, useState } from 'react';

type Status = 'idle' | 'loading' | 'success' | 'error';

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

.sh-root {
  --paper: #F2EEE4;
  --paper-2: #ECE7DA;
  --card: #FFFFFF;
  --ink: #16140E;
  --ink-soft: #56503F;
  --muted: #8B8474;
  --hairline: #E4DECF;
  --accent: #3A3DF0;
  --accent-press: #2D30CC;
  --accent-tint: rgba(58, 61, 240, 0.10);
  --danger: #D63A24;
  --danger-tint: rgba(214, 58, 36, 0.08);
  --ok: #1E8A4C;

  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 22px;
  background: var(--paper);
  background-image:
    radial-gradient(circle at 12% 18%, var(--paper-2) 0, transparent 45%),
    radial-gradient(circle at 88% 82%, var(--paper-2) 0, transparent 42%);
  color: var(--ink);
  font-family: "Space Grotesk", system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.sh-root * { box-sizing: border-box; }

.sh-card {
  width: 100%;
  max-width: 540px;
  background: var(--card);
  border: 1px solid var(--hairline);
  border-radius: 22px;
  padding: 40px 40px 34px;
  box-shadow: 0 1px 0 rgba(22,20,14,0.04), 0 18px 44px -22px rgba(22,20,14,0.28);
}
.sh-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: "IBM Plex Mono", monospace;
  font-size: 12.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 28px;
}
.sh-brand .sh-glyph {
  display: grid;
  place-items: center;
  width: 22px; height: 22px;
  border-radius: 7px;
  background: var(--ink);
  color: var(--paper);
}
.sh-title {
  margin: 0;
  font-size: clamp(30px, 6vw, 40px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.04;
}
.sh-sub {
  margin: 12px 0 28px;
  font-size: 16px;
  line-height: 1.5;
  color: var(--ink-soft);
  max-width: 38ch;
}

.sh-form { display: flex; gap: 10px; align-items: stretch; }
.sh-field { position: relative; flex: 1; }
.sh-input {
  width: 100%;
  height: 56px;
  padding: 0 16px;
  font-family: "IBM Plex Mono", monospace;
  font-size: 15px;
  color: var(--ink);
  background: var(--paper);
  border: 1.5px solid var(--hairline);
  border-radius: 13px;
  outline: none;
  transition: border-color .16s ease, box-shadow .16s ease, background .16s ease;
}
.sh-input::placeholder { color: var(--muted); }
.sh-input:focus {
  background: var(--card);
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-tint);
}
.sh-input.sh-err {
  border-color: var(--danger);
  box-shadow: 0 0 0 4px var(--danger-tint);
}

.sh-btn {
  flex: 0 0 auto;
  height: 56px;
  padding: 0 24px;
  font-family: inherit;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #fff;
  background: var(--accent);
  border: none;
  border-radius: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  transition: background .16s ease, transform .08s ease, opacity .16s ease;
}
.sh-btn:hover { background: var(--accent-press); }
.sh-btn:active { transform: scale(0.975); }
.sh-btn:disabled { opacity: 0.55; cursor: default; transform: none; }
.sh-spin {
  width: 16px; height: 16px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: sh-spin .7s linear infinite;
}
@keyframes sh-spin { to { transform: rotate(360deg); } }

.sh-error {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  font-size: 14px;
  color: var(--danger);
  animation: sh-rise .2s ease;
}

.sh-result {
  margin-top: 22px;
  border: 1.5px solid var(--hairline);
  border-radius: 15px;
  background: var(--paper);
  padding: 8px 8px 8px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  animation: sh-rise .26s cubic-bezier(.2,.8,.2,1);
}
.sh-result-meta { flex: 1; min-width: 0; }
.sh-result-label {
  font-family: "IBM Plex Mono", monospace;
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 3px;
}
.sh-result-url {
  font-family: "IBM Plex Mono", monospace;
  font-size: 16px;
  font-weight: 500;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sh-copy {
  flex: 0 0 auto;
  height: 44px;
  padding: 0 16px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  background: var(--card);
  border: 1.5px solid var(--hairline);
  border-radius: 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: border-color .16s ease, color .16s ease, background .16s ease;
}
.sh-copy:hover { border-color: var(--ink-soft); }
.sh-copy.sh-copied {
  color: var(--ok);
  border-color: var(--ok);
  background: rgba(30,138,76,0.06);
}

@keyframes sh-rise {
  from { transform: translateY(9px); }
  to   { transform: translateY(0); }
}

.sh-stats-link {
  display: block;
  margin-top: 22px;
  font-family: "IBM Plex Mono", monospace;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--muted);
  text-decoration: none;
  text-align: right;
}
.sh-stats-link:hover { color: var(--ink-soft); }

@media (max-width: 520px) {
  .sh-card { padding: 30px 22px 26px; border-radius: 18px; }
  .sh-form { flex-direction: column; }
  .sh-btn { width: 100%; justify-content: center; }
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
function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2.5" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export default function Page() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const value = url.trim();
      if (!value || status === 'loading') return;

      setStatus('loading');
      setError('');
      setCopied(false);

      try {
        const res = await fetch('/api/shorten', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: value }),
        });
        const data: { shortUrl?: string; error?: string } = await res
          .json()
          .catch(() => ({}));

        if (!res.ok || data.error || !data.shortUrl) {
          setError(data.error || 'Something went wrong. Please try again.');
          setStatus('error');
          return;
        }

        setShortUrl(data.shortUrl);
        setStatus('success');
      } catch {
        setError('Network error. Check your connection and try again.');
        setStatus('error');
      }
    },
    [url, status],
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
    } catch {
      /* clipboard unavailable — ignore */
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  }, [shortUrl]);

  return (
    <main className="sh-root">
      <style>{STYLES}</style>

      <div className="sh-card">
        <div className="sh-brand">
          <span className="sh-glyph">
            <LinkGlyph />
          </span>
          snip
        </div>

        <h1 className="sh-title">Shorten a link.</h1>
        <p className="sh-sub">
          Paste a long URL and get a clean, shareable short link in a click.
        </p>

        <form className="sh-form" onSubmit={submit} noValidate>
          <div className="sh-field">
            <input
              className={'sh-input' + (status === 'error' ? ' sh-err' : '')}
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="https://example.com/very/long/link"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              aria-label="Long URL"
              aria-invalid={status === 'error'}
            />
          </div>
          <button
            className="sh-btn"
            type="submit"
            disabled={status === 'loading' || !url.trim()}
          >
            {status === 'loading' && <span className="sh-spin" aria-hidden="true" />}
            {status === 'loading' ? 'Shortening' : 'Shorten'}
          </button>
        </form>

        {status === 'error' && (
          <div className="sh-error" role="alert">
            <AlertIcon />
            {error}
          </div>
        )}

        {status === 'success' && (
          <div className="sh-result">
            <div className="sh-result-meta">
              <div className="sh-result-label">Your short link</div>
              <a
                className="sh-result-url"
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'block', textDecoration: 'none' }}
              >
                {shortUrl.replace(/^https?:\/\//, '')}
              </a>
            </div>
            <button
              className={'sh-copy' + (copied ? ' sh-copied' : '')}
              onClick={copy}
              type="button"
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}

        <a href="/stats" className="sh-stats-link">Stats →</a>
      </div>
    </main>
  );
}
