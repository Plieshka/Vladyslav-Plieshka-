import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { KNOWN_PART_IDS, GROUP_KINDS } from '@/domain/catalog';
import { loadBundled } from '@/data/localRepository';
import { carId } from '@/domain/vehicle';
import { partIds } from '@/domain/vehicle';
import { validateDatabase, type DbFile } from '@/domain/validateDb';
import en from '@/i18n/locales/en.json';
import ru from '@/i18n/locales/ru.json';
import uk from '@/i18n/locales/uk.json';
import { rawCars, rawTemplates } from '@data/index.generated';

import { addPart, fixtures } from './helpers/fixtures';

const ROOT = join(__dirname, '..');
const read = (dir: string): DbFile[] =>
  readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({
      file: `${dir}/${f}`,
      data: JSON.parse(readFileSync(join(ROOT, dir, f), 'utf8')),
    }));

describe('bundled database', () => {
  const loaded = loadBundled(rawCars, rawTemplates);

  it('loads every car and template without errors', () => {
    expect(loaded.errors).toEqual([]);
    expect(loaded.cars.map((c) => c.id).sort()).toEqual([
      'dodge_challenger_1970',
      'ford_f-150_2022',
      'mercedes-benz_300ce-e320-coupe-c124_1995',
      'toyota_camry_2020',
    ]);
    expect(loaded.templates.length).toBeGreaterThanOrEqual(14);
  });

  it('index is in sync with data/ folders', () => {
    expect(rawCars.map((c) => `${c.id}.json`).sort()).toEqual(
      readdirSync(join(ROOT, 'data/cars'))
        .filter((f) => f.endsWith('.json'))
        .sort(),
    );
  });

  it('passes full database validation (same as npm run validate-db)', () => {
    const report = validateDatabase({
      cars: read('data/cars'),
      templates: read('data/templates'),
      seed: read('seed'),
    });
    expect(report).toEqual({ errors: [], warnings: [] });
  });

  it('Mercedes 300CE C124 is a 2-door pillarless coupe', () => {
    const merc = loaded.cars.find((c) => c.make === 'Mercedes-Benz')!;
    const ids = partIds(merc);
    expect(merc.bodyStyle).toBe('coupe');
    expect(merc.doors).toBe(2);
    expect(ids).toEqual(expect.arrayContaining(['quarter_panel_left', 'quarter_panel_right']));
    expect(ids.filter((id) => /rear_door|b_pillar/.test(id))).toEqual([]);
  });

  it('F-150 is a pickup with bed and tailgate, no trunk lid', () => {
    const ids = partIds(loaded.cars.find((c) => c.model === 'F-150')!);
    expect(ids).toEqual(expect.arrayContaining(['tailgate', 'bed_side_left', 'bed_side_right']));
    expect(ids).not.toContain('trunk_lid');
  });

  it('every template has a translated name for each part, group, body and class', () => {
    for (const dict of [uk, ru, en]) {
      for (const id of KNOWN_PART_IDS) expect(dict.parts).toHaveProperty(id);
      for (const g of Object.keys(GROUP_KINDS)) expect(dict.groups).toHaveProperty(g);
    }
    expect(Object.keys(uk.parts).sort()).toEqual([...KNOWN_PART_IDS].sort());
  });
});

describe('validateDatabase — broken inputs', () => {
  const sedan = fixtures.sedan();
  const okFile = { file: `data/cars/${carId(sedan)}.json`, data: sedan };

  it('reports invalid JSON', () => {
    const r = validateDatabase({
      cars: [{ file: 'x.json', data: undefined, parseError: 'Unexpected token' }],
      templates: [],
    });
    expect(r.errors).toEqual(['x.json: invalid JSON: Unexpected token']);
  });

  it('reports wrong file name', () => {
    const r = validateDatabase({
      cars: [{ file: 'data/cars/camry.json', data: sedan }],
      templates: [],
    });
    expect(r.errors).toEqual(['data/cars/camry.json: file name must be "toyota_camry_2020.json"']);
  });

  it('reports duplicate cars and overlapping year ranges', () => {
    expect(validateDatabase({ cars: [okFile, okFile], templates: [] }).errors[0]).toMatch(
      /duplicate car id/,
    );

    const other = { ...fixtures.sedan(), year: 2022 };
    const r = validateDatabase({
      cars: [okFile, { file: `data/cars/${carId(other)}.json`, data: other }],
      templates: [],
    });
    expect(r.errors[0]).toMatch(/overlapping years/);
  });

  it('reports unknown group and icon, warns about untranslated part', () => {
    const car = addPart(fixtures.sedan(), 'mirrors_trim', 'custom_badge');
    car.groups[0]!.group = 'misc';
    const r = validateDatabase({
      cars: [{ file: `data/cars/${carId(car)}.json`, data: car }],
      templates: [],
      iconNames: new Set(['car-side']),
    });
    expect(r.errors).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/unknown group "misc"/),
        expect.stringMatching(/unknown icon "car-back"/),
      ]),
    );
    expect(r.warnings).toEqual([expect.stringMatching(/"custom_badge" has no i18n entry/)]);
  });

  it('reports template id / file mismatch and validates seed arrays', () => {
    const tpl = JSON.parse(readFileSync(join(ROOT, 'data/templates/sedan_midsize.json'), 'utf8'));
    const r = validateDatabase({
      cars: [],
      templates: [{ file: 'data/templates/foo.json', data: { ...tpl, id: 'sedan_compact' } }],
      seed: [{ file: 'seed/x.json', data: [sedan, { ...sedan, doors: 2 }] }],
    });
    expect(r.errors).toEqual(
      expect.arrayContaining([
        'data/templates/foo.json: template id must be "sedan_midsize"',
        expect.stringMatching(/^seed\/x\.json\[1\]: groups: doors=2/),
      ]),
    );
  });
});
