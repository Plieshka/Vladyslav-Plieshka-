import en from '@/i18n/locales/en.json';
import ru from '@/i18n/locales/ru.json';
import uk from '@/i18n/locales/uk.json';
import i18n, { DEFAULT_LANGUAGE } from '@/i18n';

function flatKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flatKeys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('i18n', () => {
  const ukKeys = flatKeys(uk).sort();

  it.each([
    ['ru', ru],
    ['en', en],
  ])('%s has exactly the same keys as uk', (_lng, dict) => {
    expect(flatKeys(dict).sort()).toEqual(ukKeys);
  });

  it('has no empty strings', () => {
    for (const dict of [uk, ru, en]) {
      const values = flatKeys(dict).map((k) =>
        k.split('.').reduce<unknown>((o, part) => (o as Record<string, unknown>)[part], dict),
      );
      expect(values.every((v) => typeof v === 'string' && v.trim().length > 0)).toBe(true);
    }
  });

  it('defaults to Ukrainian', () => {
    expect(DEFAULT_LANGUAGE).toBe('uk');
    expect(i18n.language).toBe('uk');
    expect(i18n.t('home.newEstimate')).toBe('Новий розрахунок');
  });
});
