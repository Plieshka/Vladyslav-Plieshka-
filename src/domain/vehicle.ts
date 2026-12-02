import type { Part, Vehicle } from './schema';

export function allParts(vehicle: Pick<Vehicle, 'groups'>): Part[] {
  return vehicle.groups.flatMap((g) => g.parts);
}

export function partIds(vehicle: Pick<Vehicle, 'groups'>): string[] {
  return allParts(vehicle).map((p) => p.id);
}

/** URL/file-safe slug: lowercase latin + digits, words joined by "-". */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Stable car id, also the file name in data/cars: `<make>_<model>_<year>`. */
export function carId(car: { make: string; model: string; year: number }): string {
  return `${slugify(car.make)}_${slugify(car.model)}_${car.year}`;
}
