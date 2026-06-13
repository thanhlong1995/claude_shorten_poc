# URL Shortener — Design Spec

**Date:** 2026-06-13  
**Stack:** NextJS (App Router) + `better-sqlite3`  
**Scope:** Personal use, local only

---

## 1. Overview

A minimal personal URL shortener built with NextJS. Users paste a long URL into a form, receive a short link (`localhost:3000/{code}`), and anyone visiting the short link is redirected to the original URL.

**Non-goals:**
- Analytics / click tracking
- Custom aliases
- Authentication
- Public deployment

---

## 2. Architecture

```
url-shortener/
├── app/
│   ├── page.tsx                  # UI: form + result display
│   ├── [code]/
│   │   └── route.ts              # GET /:code → 301 redirect
│   └── api/
│       └── shorten/
│           └── route.ts          # POST /api/shorten → create short link
├── lib/
│   ├── db.ts                     # SQLite singleton connection
│   └── links.ts                  # createLink(), findByCode(), generateCode()
├── data/
│   └── links.db                  # SQLite file (gitignored)
└── vitest.config.ts
```

---

## 3. Data Model

**Database:** SQLite via `better-sqlite3`  
**File:** `data/links.db` (created automatically on first run)

**Table: `links`**

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `code` | TEXT | UNIQUE NOT NULL |
| `url` | TEXT | NOT NULL |
| `created_at` | INTEGER | NOT NULL (Unix timestamp) |

**Schema SQL:**
```sql
CREATE TABLE IF NOT EXISTS links (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  code       TEXT    UNIQUE NOT NULL,
  url        TEXT    NOT NULL,
  created_at INTEGER NOT NULL
);
```

---

## 4. API

### `POST /api/shorten`

Create a new short link.

**Request body:**
```json
{ "url": "https://example.com/very/long/path" }
```

**Validation:**
- `url` must be non-empty
- Must be a valid URL (parseable by `new URL()`)

**Success response — 200:**
```json
{ "shortUrl": "http://localhost:3000/aB3xZ9" }
```

> Base URL được derive từ `request.headers.get('host')` thay vì hardcode, để đúng với bất kỳ port nào đang chạy.

**Error response — 400:**
```json
{ "error": "Invalid URL" }
```

**Logic:**
1. Validate `url`
2. Generate a unique 6-character code (retry on collision, max 5 attempts)
3. Insert `(code, url, created_at)` into DB
4. Return `{ shortUrl: "http://localhost:3000/{code}" }`

---

### `GET /[code]`

Resolve a short code and redirect.

**Success:** `301 Redirect` to original URL  
**Not found:** `404` plain text response `"Not found"`

---

## 5. Core Library (`lib/`)

### `lib/db.ts`
- Exports a singleton `better-sqlite3` `Database` instance
- Runs `CREATE TABLE IF NOT EXISTS` on initialization
- Uses `:memory:` when `NODE_ENV=test`

### `lib/links.ts`

```ts
generateCode(): string
// Returns a random 6-char string from [a-zA-Z0-9]

createLink(url: string): string
// Generates code, inserts row, returns code
// Throws if 5 collision retries exhausted

findByCode(code: string): string | null
// Returns url if found, null otherwise
```

---

## 6. UI (`app/page.tsx`)

Single page, no routing needed beyond the root.

**Elements:**
- Text input for URL
- "Shorten" button
- Result display: full short URL + copy-to-clipboard button
- Error display: inline message if API returns 400

**Behavior:**
- Submit via button click or Enter key
- On success: show short URL, clear input
- On error: show error message inline
- No page reload (client-side fetch)

---

## 7. Testing

**Framework:** Vitest  
**DB in tests:** `better-sqlite3` with `:memory:` (controlled via `NODE_ENV=test`)

### Unit tests (`lib/links.test.ts`)

| Test | Assertion |
|------|-----------|
| `generateCode()` returns 6-char string | `code.length === 6` |
| `generateCode()` uses only `[a-zA-Z0-9]` | regex match |
| `createLink()` inserts and returns code | code findable via `findByCode` |
| `findByCode()` returns URL for existing code | equals inserted URL |
| `findByCode()` returns null for unknown code | `=== null` |

### Integration tests (`app/api/shorten/route.test.ts`)

| Test | Expected |
|------|----------|
| `POST` with valid URL | 200 + `{ shortUrl }` |
| `POST` with empty body | 400 + `{ error }` |
| `POST` with invalid URL string | 400 + `{ error }` |

### Route tests (`app/[code]/route.test.ts`)

| Test | Expected |
|------|----------|
| `GET` existing code | 301 + `Location` header = original URL |
| `GET` unknown code | 404 |

---

## 8. Environment & Setup

```bash
npm install next react react-dom better-sqlite3
npm install -D vitest @vitejs/plugin-react typescript @types/better-sqlite3
```

**`.gitignore` additions:**
```
data/links.db
```

**`package.json` scripts:**
```json
{
  "dev": "next dev",
  "build": "next build",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

No `.env` required — all config is hardcoded for local use.
