import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { DbFile } from '../../src/domain/validateDb';

export const ROOT = join(__dirname, '..', '..');
export const CARS_DIR = join(ROOT, 'data', 'cars');
export const TEMPLATES_DIR = join(ROOT, 'data', 'templates');
export const SEED_DIR = join(ROOT, 'seed');
export const INDEX_FILE = join(ROOT, 'data', 'index.generated.ts');

export function jsonFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => join(dir, f));
}

export function readDbFiles(dir: string): DbFile[] {
  return jsonFiles(dir).map((path) => {
    const file = relative(ROOT, path);
    try {
      return { file, data: JSON.parse(readFileSync(path, 'utf8')) as unknown };
    } catch (e) {
      return { file, data: undefined, parseError: (e as Error).message };
    }
  });
}
