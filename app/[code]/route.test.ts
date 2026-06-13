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
