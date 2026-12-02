import { carSchema, templateSchema, type VehicleTemplate } from '@/domain/schema';
import { carId } from '@/domain/vehicle';
import type { RawEntry } from '@data/index.generated';

import type { CarRecord, CarRepository } from './repository';

type Loaded = { cars: CarRecord[]; templates: VehicleTemplate[]; errors: string[] };

/** Validates every bundled record with zod; invalid records are skipped and reported. */
export function loadBundled(
  rawCars: readonly RawEntry[],
  rawTemplates: readonly RawEntry[],
): Loaded {
  const errors: string[] = [];
  const cars: CarRecord[] = [];
  for (const { id, data } of rawCars) {
    const r = carSchema.safeParse(data);
    if (!r.success) {
      errors.push(
        `car ${id}: ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`,
      );
      continue;
    }
    if (carId(r.data) !== id) {
      errors.push(`car ${id}: file name does not match "${carId(r.data)}"`);
      continue;
    }
    cars.push({ ...r.data, id });
  }
  const templates: VehicleTemplate[] = [];
  for (const { id, data } of rawTemplates) {
    const r = templateSchema.safeParse(data);
    if (!r.success) {
      errors.push(`template ${id}: ${r.error.issues.map((i) => i.message).join('; ')}`);
      continue;
    }
    templates.push(r.data);
  }
  if (errors.length > 0 && __DEV__) console.warn('[car database]', errors);
  return { cars, templates, errors };
}

export function createLocalRepository(
  rawCars: readonly RawEntry[],
  rawTemplates: readonly RawEntry[],
): CarRepository {
  let cache: Loaded | undefined;
  const load = () => (cache ??= loadBundled(rawCars, rawTemplates));
  return {
    listCars: async () => load().cars,
    getCar: async (id) => load().cars.find((c) => c.id === id),
    listTemplates: async () => load().templates,
    getTemplate: async (id) => load().templates.find((t) => t.id === id),
    loadErrors: async () => load().errors,
  };
}
