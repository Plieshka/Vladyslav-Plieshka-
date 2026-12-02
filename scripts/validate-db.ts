/**
 * npm run validate-db — validates seed/, data/cars/ and data/templates/.
 * Exit code 1 on any error. Warnings do not fail the run.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { validateDatabase } from '../src/domain/validateDb';
import { CARS_DIR, readDbFiles, ROOT, SEED_DIR, TEMPLATES_DIR } from './lib/fs-db';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const glyphs =
  require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json') as Record<
    string,
    number
  >;

const cars = readDbFiles(CARS_DIR);
const templates = readDbFiles(TEMPLATES_DIR);
const seed = readDbFiles(SEED_DIR);

const { errors, warnings } = validateDatabase({
  cars,
  templates,
  seed,
  iconNames: new Set(Object.keys(glyphs)),
});

for (const w of warnings) console.warn(`⚠ ${w}`);
for (const e of errors) console.error(`✗ ${e}`);

let indexOk = true;
try {
  execFileSync(
    process.execPath,
    [require.resolve('tsx/cli'), join(ROOT, 'scripts/build-index.ts'), '--check'],
    {
      stdio: 'inherit',
    },
  );
} catch {
  indexOk = false;
}

console.log(
  `\n${cars.length} car(s), ${templates.length} template(s), ${seed.length} seed file(s): ` +
    `${errors.length} error(s), ${warnings.length} warning(s)`,
);
process.exit(errors.length > 0 || !indexOk ? 1 : 0);
