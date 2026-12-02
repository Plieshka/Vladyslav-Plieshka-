/**
 * Vehicle database schema (zod). Shared by the app (validation at load time)
 * and by `npm run validate-db`. Pure TypeScript — no React / RN imports.
 */
import { z } from 'zod';

import { checkBodyRules } from './bodyRules';

export const BODY_STYLES = [
  'sedan',
  'coupe',
  'suv',
  'pickup',
  'wagon',
  'minivan',
  'convertible',
] as const;
export type BodyStyle = (typeof BODY_STYLES)[number];

export const VEHICLE_CLASSES = [
  'micro',
  'compact',
  'midsize',
  'fullsize',
  'executive',
  'sportscoupe',
  'musclecar',
  'compactsuv',
  'midsuv',
  'largesuv',
  'pickup',
  'wagon',
  'minivan',
] as const;
export type VehicleClass = (typeof VEHICLE_CLASSES)[number];

/** snake_case: lowercase latin letters/digits separated by single underscores. */
export const SNAKE_CASE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;

export const partSchema = z
  .object({
    id: z.string().regex(SNAKE_CASE, 'part id must be snake_case'),
    name: z.string().trim().min(1),
    name_en: z.string().trim().min(1),
    /** Labour norm-hours per element: removal + prep + paint + refit. */
    coef: z.number().positive(),
    /** Panel area, m² — used by material calculation (phase 2). */
    area_m2: z.number().positive(),
    note: z.string().default(''),
  })
  .strict();

export const groupSchema = z
  .object({
    /** Group key (snake_case), translated via i18n `groups.<key>`. */
    group: z.string().regex(SNAKE_CASE, 'group key must be snake_case'),
    /** MaterialCommunityIcons glyph name. */
    icon: z.string().min(1),
    parts: z.array(partSchema).min(1),
  })
  .strict();

const vehicleBaseShape = {
  bodyStyle: z.enum(BODY_STYLES),
  doors: z.number().int().min(2).max(5),
  class: z.enum(VEHICLE_CLASSES),
  note: z.string().default(''),
  groups: z.array(groupSchema).min(1),
};

const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
const yearSchema = z.number().int().min(MIN_YEAR).max(MAX_YEAR);

/** One concrete vehicle (make + model + year range + body style). */
export const carSchema = z
  .object({
    make: z.string().trim().min(1),
    model: z.string().trim().min(1),
    /** Representative model year (used in the file name). */
    year: yearSchema,
    yearFrom: yearSchema,
    yearTo: yearSchema,
    ...vehicleBaseShape,
  })
  .strict()
  .superRefine((car, ctx) => {
    if (car.yearFrom > car.yearTo) {
      ctx.addIssue({ code: 'custom', path: ['yearFrom'], message: 'yearFrom > yearTo' });
    }
    if (car.year < car.yearFrom || car.year > car.yearTo) {
      ctx.addIssue({ code: 'custom', path: ['year'], message: 'year outside yearFrom..yearTo' });
    }
    for (const issue of checkBodyRules(car)) ctx.addIssue({ code: 'custom', ...issue });
  });

/**
 * Generic template used when a car is not in the database
 * ("approximate" estimate by body style + class).
 */
export const templateSchema = z
  .object({
    id: z.string().regex(SNAKE_CASE),
    ...vehicleBaseShape,
  })
  .strict()
  .superRefine((tpl, ctx) => {
    for (const issue of checkBodyRules(tpl)) ctx.addIssue({ code: 'custom', ...issue });
  });

export type Part = z.infer<typeof partSchema>;
export type PartGroup = z.infer<typeof groupSchema>;
export type Car = z.infer<typeof carSchema>;
export type VehicleTemplate = z.infer<typeof templateSchema>;
/** Anything that has a body and a list of parts — a real car or a template. */
export type Vehicle = Pick<Car, 'bodyStyle' | 'doors' | 'class' | 'groups'>;
