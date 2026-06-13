import { describe, it, expect, beforeEach } from 'vitest';
import { generateCode, createLink, findByCode, incrementClicks, getAllLinks } from './links';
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

describe('incrementClicks', () => {
  it('increments click count for an existing code', () => {
    const code = createLink('https://example.com');
    incrementClicks(code);
    incrementClicks(code);
    const links = getAllLinks();
    const entry = links.find((l) => l.code === code);
    expect(entry?.clicks).toBe(2);
  });

  it('does nothing for an unknown code', () => {
    expect(() => incrementClicks('xxxxxx')).not.toThrow();
  });
});

describe('getAllLinks', () => {
  it('returns all links sorted by clicks descending', () => {
    const a = createLink('https://a.com');
    const b = createLink('https://b.com');
    const c = createLink('https://c.com');
    incrementClicks(b);
    incrementClicks(b);
    incrementClicks(c);

    const links = getAllLinks();
    expect(links[0].code).toBe(b);
    expect(links[0].clicks).toBe(2);
    expect(links[1].code).toBe(c);
    expect(links[1].clicks).toBe(1);
    expect(links[2].code).toBe(a);
    expect(links[2].clicks).toBe(0);
  });

  it('returns empty array when no links exist', () => {
    expect(getAllLinks()).toEqual([]);
  });
});
