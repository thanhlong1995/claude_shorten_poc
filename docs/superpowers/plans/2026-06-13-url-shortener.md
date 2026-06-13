# URL Shortener Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal URL shortener with Next.js App Router that generates 6-char random short links backed by SQLite.

**Architecture:** Two route handlers (`POST /api/shorten`, `GET /[code]`) for API and redirect. Core logic lives in `lib/links.ts` with a SQLite singleton in `lib/db.ts`. The UI in `app/page.tsx` is a client component that calls the API via fetch — it never imports DB or lib code directly.

**Tech Stack:** Next.js 15, React 19, `better-sqlite3` 11, Vitest 2, TypeScript 5

---

## File Map

| File | Role |
|------|------|
| `package.json` | Dependencies and npm scripts |
| `tsconfig.json` | TypeScript config with `@` path alias |
| `next.config.ts` | Externalizes `better-sqlite3` from server bundle |
| `vitest.config.ts` | Node environment + `@` alias for tests |
| `.gitignore` | Excludes `data/`, `.next/`, `node_modules/` |
| `app/layout.tsx` | Root HTML shell required by App Router |
| `lib/db.ts` | SQLite singleton, schema init, `resetDb()` for tests |
| `lib/links.ts` | `generateCode()`, `createLink()`, `findByCode()` |
| `lib/links.test.ts` | Unit tests for all three lib functions |
| `app/api/shorten/route.ts` | `POST /api/shorten` handler |
| `app/api/shorten/route.test.ts` | Integration tests for POST handler |
| `app/[code]/route.ts` | `GET /[code]` — 301 redirect or 404 |
| `app/[code]/route.test.ts` | Integration tests for redirect handler |
| `app/page.tsx` | Client UI: form + result display + copy button |

---

## Task 1: Project Scaffold

**Files:** `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.gitignore`, `app/layout.tsx`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "url-shortener",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "better-sqlite3": "^11.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/better-sqlite3": "^7.6.0",
    "vitest": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `next.config.ts`**

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
```

- [ ] **Step 4: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
```

- [ ] **Step 5: Create `.gitignore`**

```
node_modules/
.next/
data/
*.db
```

- [ ] **Step 6: Create `app/layout.tsx`**

```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'URL Shortener',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 7: Install dependencies**

Run:
```bash
npm install
```

Expected: `node_modules/` created, no errors. `better-sqlite3` compiles a native addon — may take ~30 seconds.

- [ ] **Step 8: Verify Next.js starts**

Run:
```bash
npx next dev --port 3000
```

Expected: `▲ Next.js 15.x.x` — server starts at `http://localhost:3000`. Stop with `Ctrl+C`.

- [ ] **Step 9: Commit**

```bash
git init
git add package.json tsconfig.json next.config.ts vitest.config.ts .gitignore app/layout.tsx
git commit -m "feat: scaffold Next.js 15 project with Vitest config"
```

---

## Task 2: Database Layer

**Files:** `lib/db.ts`

- [ ] **Step 1: Create `lib/db.ts`**

```ts
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let instance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!instance) {
    if (process.env.NODE_ENV === 'test') {
      instance = new Database(':memory:');
    } else {
      const dataDir = path.join(process.cwd(), 'data');
      fs.mkdirSync(dataDir, { recursive: true });
      instance = new Database(path.join(dataDir, 'links.db'));
    }
    instance.exec(`
      CREATE TABLE IF NOT EXISTS links (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        code       TEXT    UNIQUE NOT NULL,
        url        TEXT    NOT NULL,
        created_at INTEGER NOT NULL
      )
    `);
  }
  return instance;
}

export function resetDb(): void {
  if (instance) {
    instance.close();
    instance = null;
  }
}
```

> `NODE_ENV` is set to `"test"` automatically by Vitest — no extra config needed. `resetDb()` closes and nulls the singleton so the next `getDb()` call opens a fresh `:memory:` DB.

- [ ] **Step 2: Commit**

```bash
git add lib/db.ts
git commit -m "feat: add SQLite singleton with auto schema init and test reset"
```

---

## Task 3: Core Library (TDD)

**Files:** `lib/links.test.ts`, `lib/links.ts`

- [ ] **Step 1: Write failing tests — `lib/links.test.ts`**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { generateCode, createLink, findByCode } from './links';
import { resetDb } from './db';

beforeEach(() => resetDb());

describe('generateCode', () => {
  it('returns a 6-character string', () => {
    expect(generateCode()).toHaveLength(6);
  });

  it('uses only alphanumeric characters', () => {
    for (let i = 0; i < 20; i++) {
      expect(generateCode()).toMatch(/^[a-zA-Z0-9]{6}$/);
    }
  });
});

describe('createLink', () => {
  it('inserts a link and returns a 6-char code', () => {
    const code = createLink('https://example.com');
    expect(code).toMatch(/^[a-zA-Z0-9]{6}$/);
  });

  it('inserted link is retrievable by code', () => {
    const code = createLink('https://example.com');
    expect(findByCode(code)).toBe('https://example.com');
  });
});

describe('findByCode', () => {
  it('returns the URL for an existing code', () => {
    const code = createLink('https://example.com/page');
    expect(findByCode(code)).toBe('https://example.com/page');
  });

  it('returns null for an unknown code', () => {
    expect(findByCode('xxxxxx')).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests — verify they fail**

Run:
```bash
npx vitest run lib/links.test.ts
```

Expected: FAIL — `Cannot find module './links'`

- [ ] **Step 3: Implement `lib/links.ts`**

```ts
import { getDb } from './db';

const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function generateCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

export function createLink(url: string): string {
  const db = getDb();
  const insert = db.prepare(
    'INSERT INTO links (code, url, created_at) VALUES (?, ?, ?)'
  );
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    try {
      insert.run(code, url, Date.now());
      return code;
    } catch {
      // UNIQUE constraint violation — retry with a new code
    }
  }
  throw new Error('Failed to generate unique code after 5 attempts');
}

export function findByCode(code: string): string | null {
  const db = getDb();
  const row = db
    .prepare('SELECT url FROM links WHERE code = ?')
    .get(code) as { url: string } | undefined;
  return row?.url ?? null;
}
```

- [ ] **Step 4: Run tests — verify they pass**

Run:
```bash
npx vitest run lib/links.test.ts
```

Expected:
```
✓ lib/links.test.ts (6)
  ✓ generateCode > returns a 6-character string
  ✓ generateCode > uses only alphanumeric characters
  ✓ createLink > inserts a link and returns a 6-char code
  ✓ createLink > inserted link is retrievable by code
  ✓ findByCode > returns the URL for an existing code
  ✓ findByCode > returns null for an unknown code

Test Files  1 passed (1)
```

- [ ] **Step 5: Commit**

```bash
git add lib/links.ts lib/links.test.ts
git commit -m "feat: add generateCode, createLink, findByCode with passing tests"
```

---

## Task 4: API Route — POST /api/shorten (TDD)

**Files:** `app/api/shorten/route.test.ts`, `app/api/shorten/route.ts`

- [ ] **Step 1: Write failing tests — `app/api/shorten/route.test.ts`**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { POST } from './route';
import { resetDb } from '@/lib/db';

beforeEach(() => resetDb());

function makeRequest(body: unknown): Request {
  return new Request('http://localhost:3000/api/shorten', {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: 'localhost:3000' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/shorten', () => {
  it('returns 200 and a shortUrl for a valid URL', async () => {
    const res = await POST(makeRequest({ url: 'https://example.com' }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.shortUrl).toMatch(/^http:\/\/localhost:3000\/[a-zA-Z0-9]{6}$/);
  });

  it('returns 400 when url field is missing', async () => {
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Invalid URL');
  });

  it('returns 400 for a non-URL string', async () => {
    const res = await POST(makeRequest({ url: 'not-a-url' }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Invalid URL');
  });
});
```

- [ ] **Step 2: Run tests — verify they fail**

Run:
```bash
npx vitest run app/api/shorten/route.test.ts
```

Expected: FAIL — `Cannot find module './route'`

- [ ] **Step 3: Implement `app/api/shorten/route.ts`**

```ts
import { NextResponse } from 'next/server';
import { createLink } from '@/lib/links';

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  const url: unknown = body?.url;

  if (!url || typeof url !== 'string') {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  try {
    new URL(url);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  const code = createLink(url);
  const host = request.headers.get('host') ?? 'localhost:3000';
  const protocol = host.startsWith('localhost') ? 'http' : 'https';

  return NextResponse.json({ shortUrl: `${protocol}://${host}/${code}` });
}
```

- [ ] **Step 4: Run tests — verify they pass**

Run:
```bash
npx vitest run app/api/shorten/route.test.ts
```

Expected:
```
✓ app/api/shorten/route.test.ts (3)
  ✓ POST /api/shorten > returns 200 and a shortUrl for a valid URL
  ✓ POST /api/shorten > returns 400 when url field is missing
  ✓ POST /api/shorten > returns 400 for a non-URL string

Test Files  1 passed (1)
```

- [ ] **Step 5: Commit**

```bash
git add app/api/shorten/route.ts app/api/shorten/route.test.ts
git commit -m "feat: add POST /api/shorten with URL validation and tests"
```

---

## Task 5: Redirect Route — GET /[code] (TDD)

**Files:** `app/[code]/route.test.ts`, `app/[code]/route.ts`

- [ ] **Step 1: Write failing tests — `app/[code]/route.test.ts`**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { GET } from './route';
import { resetDb } from '@/lib/db';
import { createLink } from '@/lib/links';

beforeEach(() => resetDb());

describe('GET /[code]', () => {
  it('returns 301 and Location header for an existing code', async () => {
    const code = createLink('https://example.com/original');
    const req = new Request(`http://localhost:3000/${code}`);
    const res = await GET(req, { params: Promise.resolve({ code }) });
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://example.com/original');
  });

  it('returns 404 for an unknown code', async () => {
    const req = new Request('http://localhost:3000/xxxxxx');
    const res = await GET(req, { params: Promise.resolve({ code: 'xxxxxx' }) });
    expect(res.status).toBe(404);
  });
});
```

- [ ] **Step 2: Run tests — verify they fail**

Run:
```bash
npx vitest run "app/[code]/route.test.ts"
```

Expected: FAIL — `Cannot find module './route'`

- [ ] **Step 3: Implement `app/[code]/route.ts`**

```ts
import { NextResponse } from 'next/server';
import { findByCode } from '@/lib/links';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
): Promise<NextResponse> {
  const { code } = await params;
  const url = findByCode(code);

  if (!url) {
    return new NextResponse('Not found', { status: 404 });
  }

  return NextResponse.redirect(url, { status: 301 });
}
```

> `params` is a `Promise` in Next.js 15 — always `await` it before reading properties.

- [ ] **Step 4: Run tests — verify they pass**

Run:
```bash
npx vitest run "app/[code]/route.test.ts"
```

Expected:
```
✓ app/[code]/route.test.ts (2)
  ✓ GET /[code] > returns 301 and Location header for an existing code
  ✓ GET /[code] > returns 404 for an unknown code

Test Files  1 passed (1)
```

- [ ] **Step 5: Run full test suite**

Run:
```bash
npx vitest run
```

Expected:
```
✓ lib/links.test.ts (6)
✓ app/api/shorten/route.test.ts (3)
✓ app/[code]/route.test.ts (2)

Test Files  3 passed (3)
Tests       11 passed (11)
```

- [ ] **Step 6: Commit**

```bash
git add "app/[code]/route.ts" "app/[code]/route.test.ts"
git commit -m "feat: add GET /[code] redirect route with tests"
```

---

## Task 6: UI

**Files:** `app/page.tsx`

- [ ] **Step 1: Implement `app/page.tsx`**

```tsx
'use client';

import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setShortUrl('');
    setCopied(false);

    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? 'Something went wrong');
      return;
    }

    setShortUrl(data.shortUrl);
    setUrl('');
  }

  async function copyToClipboard() {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main style={{ maxWidth: 480, margin: '80px auto', padding: '0 16px', fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: 24 }}>URL Shortener</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/long/url"
          style={{
            flex: 1,
            padding: '8px 12px',
            fontSize: 14,
            border: '1px solid #ccc',
            borderRadius: 4,
          }}
        />
        <button
          type="submit"
          style={{
            padding: '8px 16px',
            fontSize: 14,
            cursor: 'pointer',
            borderRadius: 4,
            border: 'none',
            background: '#0070f3',
            color: '#fff',
          }}
        >
          Shorten
        </button>
      </form>

      {error && (
        <p style={{ color: '#e00', marginTop: 12, fontSize: 14 }}>{error}</p>
      )}

      {shortUrl && (
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <a href={shortUrl} target="_blank" rel="noreferrer" style={{ fontSize: 14 }}>
            {shortUrl}
          </a>
          <button
            onClick={copyToClipboard}
            style={{
              padding: '4px 10px',
              fontSize: 12,
              cursor: 'pointer',
              borderRadius: 4,
              border: '1px solid #ccc',
            }}
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}
    </main>
  );
}
```

- [ ] **Step 2: Start dev server and verify manually**

Run:
```bash
npm run dev
```

Open `http://localhost:3000`. Verify these scenarios:

1. Paste `https://www.google.com/search?q=hello+world` → click **Shorten** → short link appears (e.g. `http://localhost:3000/aB3xZ9`)
2. Click **Copy** → button shows "Copied!" for 2 seconds
3. Open the short link in a new tab → redirects to the Google search page
4. Submit an empty input → red error message `"Invalid URL"` appears
5. Submit `not-a-url` → red error message `"Invalid URL"` appears

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: add URL shortener UI with form, result display, and copy button"
```
