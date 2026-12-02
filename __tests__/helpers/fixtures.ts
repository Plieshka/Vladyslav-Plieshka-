import mercedes from '@data/cars/mercedes-benz_300ce-e320-coupe-c124_1995.json';
import f150 from '@data/cars/ford_f-150_2022.json';
import camry from '@data/cars/toyota_camry_2020.json';

type Json = Record<string, unknown>;

export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export const fixtures = {
  coupe: () => clone(mercedes) as Json & typeof mercedes,
  sedan: () => clone(camry) as Json & typeof camry,
  pickup: () => clone(f150) as Json & typeof f150,
};

/** Adds a part to the given group of a raw record (mutates and returns it). */
export function addPart<T extends { groups: { group: string; parts: object[] }[] }>(
  rec: T,
  group: string,
  id: string,
): T {
  rec.groups
    .find((g) => g.group === group)!
    .parts.push({ id, name: id, name_en: id, coef: 1, area_m2: 0.5, note: '' });
  return rec;
}

export function removePart<T extends { groups: { parts: { id: string }[] }[] }>(
  rec: T,
  id: string,
): T {
  for (const g of rec.groups) g.parts = g.parts.filter((p) => p.id !== id);
  return rec;
}
