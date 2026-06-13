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
    expect(data.error).toBe("That doesn't look like a valid URL.");
  });

  it('returns 400 for a non-URL string', async () => {
    const res = await POST(makeRequest({ url: 'not-a-url' }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("That doesn't look like a valid URL.");
  });
});
