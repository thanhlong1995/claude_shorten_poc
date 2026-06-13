import path from 'path';
import fs from 'fs';

export type LinksRecord = Record<string, string>;

let memStore: LinksRecord = {};

const dbPath = path.join(process.cwd(), 'data', 'links.json');

export function readLinks(): LinksRecord {
  if (process.env.NODE_ENV === 'test') return { ...memStore };
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8')) as LinksRecord;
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
