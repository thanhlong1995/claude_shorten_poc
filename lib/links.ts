import { readLinks, writeLinks } from './db';

const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function generateCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

export function createLink(url: string): string {
  const links = readLinks();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    if (!links[code]) {
      links[code] = { url, clicks: 0, createdAt: Date.now() };
      writeLinks(links);
      return code;
    }
  }
  throw new Error('Failed to generate unique code after 5 attempts');
}

export function findByCode(code: string): string | null {
  const links = readLinks();
  return links[code]?.url ?? null;
}

export function incrementClicks(code: string): void {
  const links = readLinks();
  if (links[code]) {
    links[code].clicks += 1;
    writeLinks(links);
  }
}

export function getAllLinks(): Array<{ code: string; url: string; clicks: number; createdAt: number }> {
  const links = readLinks();
  return Object.entries(links)
    .map(([code, entry]) => ({ code, ...entry }))
    .sort((a, b) => b.clicks - a.clicks);
}
