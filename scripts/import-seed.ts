/**
 * npm run import-seed [-- path/to/file.json] [--force]
 * Splits seed JSON (one car or an array of cars) into data/cars/<make>_<model>_<year>.json,
 * then regenerates the index. Existing files with different content are NOT overwritten
 * unless --force is passed (so hand edits in data/cars are safe).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { carSchema } from '../src/domain/schema';
import { carId } from '../src/domain/vehicle';
import { CARS_DIR, jsonFiles, ROOT, SEED_DIR } from './lib/fs-db';

const args = process.argv.slice(2);
const force = args.includes('--force');
const explicit = args.filter((a) => !a.startsWith('--'));
const files =
  explicit.length > 0 ? explicit.map((f) => join(process.cwd(), f)) : jsonFiles(SEED_DIR);

let failed = false;
let written = 0;
for (const path of files) {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as unknown;
  const records = Array.isArray(raw) ? raw : [raw];
  records.forEach((rec, i) => {
    const r = carSchema.safeParse(rec);
    const where = `${relative(ROOT, path)}[${i}]`;
    if (!r.success) {
      failed = true;
      for (const issue of r.error.issues) {
        console.error(`✗ ${where}: ${issue.path.join('.')}: ${issue.message}`);
      }
      return;
    }
    // Write the record as given (not the zod output) to keep authoring order/fields.
    const out = JSON.stringify(rec, null, 2) + '\n';
    const target = join(CARS_DIR, `${carId(r.data)}.json`);
    if (existsSync(target) && readFileSync(target, 'utf8') !== out && !force) {
      console.warn(`⚠ ${relative(ROOT, target)} exists and differs — skipped (use --force)`);
      return;
    }
    writeFileSync(target, out);
    written++;
    console.log(`✓ ${where} → ${relative(ROOT, target)}`);
  });
}
console.log(`${written} file(s) written`);
if (failed) process.exit(1);
