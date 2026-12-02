/**
 * Whole-database validation (pure — no fs). Used by `npm run validate-db` and tests.
 */
import type { z } from 'zod';

import { isKnownGroup, KNOWN_PART_IDS } from './catalog';
import { carSchema, templateSchema, type Car } from './schema';
import { carId } from './vehicle';

/** `parseError` is set when the file is not valid JSON. */
export type DbFile = { file: string; data: unknown; parseError?: string };

export type DbInput = {
  /** data/cars/*.json — one car per file, file name must equal carId. */
  cars: DbFile[];
  /** data/templates/*.json — file name must equal template id. */
  templates: DbFile[];
  /** seed/*.json — a single car or an array of cars. */
  seed?: DbFile[];
  /** Known icon names (MaterialCommunityIcons glyph map). Skipped if omitted. */
  iconNames?: ReadonlySet<string>;
};

export type DbReport = { errors: string[]; warnings: string[] };

const known = new Set<string>(KNOWN_PART_IDS);

function zodIssues(file: string, error: z.ZodError): string[] {
  return error.issues.map((i) => `${file}: ${i.path.join('.') || '(root)'}: ${i.message}`);
}

function baseName(file: string): string {
  return file.split(/[\\/]/).pop() ?? file;
}

export function validateDatabase(input: DbInput): DbReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const checkCommon = (
    file: string,
    v: { groups: { group: string; icon: string; parts: { id: string }[] }[] },
  ) => {
    for (const g of v.groups) {
      if (!isKnownGroup(g.group)) errors.push(`${file}: unknown group "${g.group}"`);
      if (input.iconNames && !input.iconNames.has(g.icon)) {
        errors.push(`${file}: unknown icon "${g.icon}" in group "${g.group}"`);
      }
      for (const p of g.parts) {
        if (!known.has(p.id)) {
          warnings.push(`${file}: part "${p.id}" has no i18n entry, record names will be used`);
        }
      }
    }
  };

  const isJson = (f: DbFile) => {
    if (f.parseError) errors.push(`${f.file}: invalid JSON: ${f.parseError}`);
    return !f.parseError;
  };

  const parsedCars: { file: string; car: Car }[] = [];
  const parseCar = (file: string, data: unknown) => {
    const r = carSchema.safeParse(data);
    if (!r.success) {
      errors.push(...zodIssues(file, r.error));
      return undefined;
    }
    checkCommon(file, r.data);
    return r.data;
  };

  for (const { file, data } of input.cars.filter(isJson)) {
    const car = parseCar(file, data);
    if (!car) continue;
    const expected = `${carId(car)}.json`;
    if (baseName(file) !== expected) errors.push(`${file}: file name must be "${expected}"`);
    parsedCars.push({ file, car });
  }

  // Duplicates / ambiguous ranges: same make+model+body with overlapping years.
  for (let i = 0; i < parsedCars.length; i++) {
    for (let j = i + 1; j < parsedCars.length; j++) {
      const a = parsedCars[i]!;
      const b = parsedCars[j]!;
      if (carId(a.car) === carId(b.car)) {
        errors.push(`${a.file} and ${b.file}: duplicate car id "${carId(a.car)}"`);
      } else if (
        a.car.make.toLowerCase() === b.car.make.toLowerCase() &&
        a.car.model.toLowerCase() === b.car.model.toLowerCase() &&
        a.car.bodyStyle === b.car.bodyStyle &&
        a.car.yearFrom <= b.car.yearTo &&
        b.car.yearFrom <= a.car.yearTo
      ) {
        errors.push(`${a.file} and ${b.file}: overlapping years for the same make/model/body`);
      }
    }
  }

  const templateIds = new Set<string>();
  for (const { file, data } of input.templates.filter(isJson)) {
    const r = templateSchema.safeParse(data);
    if (!r.success) {
      errors.push(...zodIssues(file, r.error));
      continue;
    }
    const t = r.data;
    checkCommon(file, t);
    if (t.id !== `${t.bodyStyle}_${t.class}`) {
      errors.push(`${file}: template id must be "${t.bodyStyle}_${t.class}"`);
    }
    if (baseName(file) !== `${t.id}.json`) errors.push(`${file}: file name must be "${t.id}.json"`);
    if (templateIds.has(t.id)) errors.push(`${file}: duplicate template id "${t.id}"`);
    templateIds.add(t.id);
  }

  for (const { file, data } of (input.seed ?? []).filter(isJson)) {
    const records = Array.isArray(data) ? data : [data];
    records.forEach((rec, i) => parseCar(Array.isArray(data) ? `${file}[${i}]` : file, rec));
  }

  return { errors, warnings };
}
