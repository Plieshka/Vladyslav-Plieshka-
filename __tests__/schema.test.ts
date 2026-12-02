import { carSchema, templateSchema } from '@/domain/schema';
import { checkBodyRules } from '@/domain/bodyRules';

import { addPart, fixtures, removePart } from './helpers/fixtures';

const messages = (data: unknown) => {
  const r = carSchema.safeParse(data);
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe('carSchema — valid records', () => {
  it.each(Object.entries(fixtures))('%s fixture is valid', (_name, make) => {
    expect(messages(make())).toEqual([]);
  });
});

describe('carSchema — required fields and numbers', () => {
  it('rejects missing make', () => {
    const car = fixtures.sedan() as Record<string, unknown>;
    delete car.make;
    expect(carSchema.safeParse(car).success).toBe(false);
  });

  it('rejects coef <= 0 and area_m2 <= 0', () => {
    const car = fixtures.sedan();
    car.groups[0]!.parts[0]!.coef = 0;
    car.groups[0]!.parts[1]!.area_m2 = -1;
    const r = carSchema.safeParse(car);
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(
      expect.arrayContaining(['groups.0.parts.0.coef', 'groups.0.parts.1.area_m2']),
    );
  });

  it('rejects non-snake_case ids', () => {
    const car = fixtures.sedan();
    car.groups[0]!.parts[0]!.id = 'Front-Hood';
    expect(messages(car)).toContain('part id must be snake_case');
  });

  it('rejects duplicate part ids', () => {
    const car = addPart(fixtures.sedan(), 'mirrors_trim', 'hood');
    expect(messages(car)).toContain('duplicate part id "hood"');
  });

  it('rejects unknown body style and class', () => {
    expect(messages({ ...fixtures.sedan(), bodyStyle: 'hatchback' }).length).toBeGreaterThan(0);
    expect(messages({ ...fixtures.sedan(), class: 'supercar' }).length).toBeGreaterThan(0);
  });

  it('rejects year outside range and inverted range', () => {
    expect(messages({ ...fixtures.sedan(), year: 2030 })).toContain(
      'year outside yearFrom..yearTo',
    );
    expect(messages({ ...fixtures.sedan(), yearFrom: 2025, yearTo: 2019 })).toContain(
      'yearFrom > yearTo',
    );
  });

  it('rejects unknown fields (typos)', () => {
    expect(carSchema.safeParse({ ...fixtures.sedan(), bodystyle: 'sedan' }).success).toBe(false);
  });
});

describe('body rules', () => {
  it('coupe must not have rear doors', () => {
    const car = addPart(fixtures.coupe(), 'body_panels', 'rear_door_left');
    expect(messages({ ...car, doors: 3 })).toContain('coupe must not have rear doors');
  });

  it('coupe must have both quarter panels', () => {
    const car = removePart(fixtures.coupe(), 'quarter_panel_right');
    expect(messages(car)).toContain('coupe: needs quarter_panel_left/right');
  });

  it('door count must match the record', () => {
    expect(messages({ ...fixtures.coupe(), doors: 4 })).toContain(
      'doors=4, but record has 2 side door(s)',
    );
  });

  it('pickup needs tailgate and bed sides, no trunk lid or quarters', () => {
    const noTailgate = removePart(fixtures.pickup(), 'tailgate');
    expect(messages(noTailgate)).toContain('pickup: needs tailgate');

    const noBed = removePart(fixtures.pickup(), 'bed_side_left');
    expect(messages(noBed)).toContain('pickup: needs bed_side_left/right');

    const withTrunk = addPart(fixtures.pickup(), 'body_panels', 'trunk_lid');
    expect(messages(withTrunk)).toContain('pickup must not have trunk_lid');
  });

  it('sedan needs trunk lid and quarter panels', () => {
    expect(messages(removePart(fixtures.sedan(), 'trunk_lid'))).toContain('sedan: needs trunk_lid');
  });

  it('suv needs a liftgate, which counts as a door', () => {
    const base = {
      doors: 5,
      groups: [
        {
          parts: [
            'front_door_left',
            'front_door_right',
            'rear_door_left',
            'rear_door_right',
            'quarter_panel_left',
            'quarter_panel_right',
            'liftgate',
          ].map((id) => ({ id })),
        },
      ],
    };
    expect(checkBodyRules({ ...base, bodyStyle: 'suv' })).toEqual([]);
    expect(checkBodyRules({ ...base, doors: 4, bodyStyle: 'suv' }).map((i) => i.message)).toEqual([
      'doors=4, but record has 4 side door(s) + liftgate',
    ]);
  });

  it('templates are checked by the same rules', () => {
    const tpl = {
      id: 'coupe_compact',
      bodyStyle: 'coupe',
      doors: 2,
      class: 'compact',
      groups: addPart(fixtures.coupe(), 'body_panels', 'rear_door_left').groups,
    };
    expect(templateSchema.safeParse(tpl).success).toBe(false);
  });
});
