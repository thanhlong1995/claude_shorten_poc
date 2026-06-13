import path from 'path';
import fs from 'fs';

export type LinkEntry = {
  url: string;
  clicks: number;
  createdAt: number;
};

export type LinksRecord = Record<string, LinkEntry>;

let memStore: LinksRecord = {};

const dbPath = path.join(process.cwd(), 'data', 'links.json');

export function readLinks(): LinksRecord {
  if (process.env.NODE_ENV === 'test') return { ...memStore };
  try {
    const raw = JSON.parse(fs.readFileSync(dbPath, 'utf8')) as Record<string, unknown>;
    const result: LinksRecord = {};
    for (const [code, value] of Object.entries(raw)) {
      if (typeof value === 'string') {
        // migrate old format { code: "url" } → new format
        result[code] = { url: value, clicks: 0, createdAt: 0 };
      } else {
        result[code] = value as LinkEntry;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function writeLinks(records: LinksRecord): void {
  if (process.env.NODE_ENV === 'test') {
    memStore = { ...records };
    return;
  }
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(records, null, 2));
}

export function resetDb(): void {
  memStore = {};
}
