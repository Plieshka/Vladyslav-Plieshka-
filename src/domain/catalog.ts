/**
 * Known part groups. `kind` drives quick presets:
 *  - panel: outer body panels (incl. bumpers, sills, pickup bed)
 *  - trim:  mirrors, spoilers, small parts
 *  - inner: under-hood and jamb areas
 * Display names live in i18n under `groups.<key>`.
 */
export const GROUP_KINDS = {
  body_panels: 'panel',
  bed: 'panel',
  bumpers: 'panel',
  sills_pillars: 'panel',
  mirrors_trim: 'trim',
  underhood_inner: 'inner',
} as const satisfies Record<string, 'panel' | 'trim' | 'inner'>;

export type GroupKey = keyof typeof GROUP_KINDS;
export type GroupKind = (typeof GROUP_KINDS)[GroupKey];

export function isKnownGroup(key: string): key is GroupKey {
  return Object.prototype.hasOwnProperty.call(GROUP_KINDS, key);
}

/**
 * Standard part ids that have translations in i18n (`parts.<id>`).
 * Parts with other ids still work — the UI falls back to `name` / `name_en` from the record.
 */
export const KNOWN_PART_IDS = [
  'hood',
  'roof',
  'front_fender_left',
  'front_fender_right',
  'front_door_left',
  'front_door_right',
  'rear_door_left',
  'rear_door_right',
  'sliding_door_left',
  'sliding_door_right',
  'quarter_panel_left',
  'quarter_panel_right',
  'trunk_lid',
  'liftgate',
  'rear_panel',
  'cab_back_panel',
  'bed_side_left',
  'bed_side_right',
  'tailgate',
  'front_bumper',
  'rear_bumper',
  'front_valance',
  'rear_valance',
  'rocker_left',
  'rocker_right',
  'a_pillar_left',
  'a_pillar_right',
  'b_pillar_left',
  'b_pillar_right',
  'side_cladding_left',
  'side_cladding_right',
  'mirror_left',
  'mirror_right',
  'spoiler',
  'cowl_panel',
  'fuel_door',
  'hood_underside',
  'engine_bay',
  'radiator_support',
  'door_jambs',
  'trunk_opening',
] as const;
