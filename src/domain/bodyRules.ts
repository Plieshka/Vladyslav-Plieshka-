/**
 * Body-style rules. The body style ALWAYS comes from the database record —
 * these rules make sure the record's parts actually match that body.
 * (Historic bug: a coupe got sedan parts. Never again.)
 */
import type { BodyStyle } from './schema';

type RuleVehicle = {
  bodyStyle: BodyStyle;
  doors: number;
  groups: { parts: { id: string }[] }[];
};

export type BodyRuleIssue = { path: (string | number)[]; message: string };

/** Side doors a person walks through (front / rear / sliding). */
export const SIDE_DOOR = /^(front|rear|sliding)_door_(left|right)$/;
export const REAR_DOOR = /^rear_door_(left|right)$/;

export function checkBodyRules(v: RuleVehicle): BodyRuleIssue[] {
  const issues: BodyRuleIssue[] = [];
  const ids = new Set<string>();
  const seen = new Set<string>();

  v.groups.forEach((g, gi) =>
    g.parts.forEach((p, pi) => {
      if (seen.has(p.id)) {
        issues.push({
          path: ['groups', gi, 'parts', pi, 'id'],
          message: `duplicate part id "${p.id}"`,
        });
      }
      seen.add(p.id);
      ids.add(p.id);
    }),
  );

  const has = (id: string) => ids.has(id);
  const any = (re: RegExp) => [...ids].some((id) => re.test(id));
  const err = (message: string) => issues.push({ path: ['groups'], message });
  const requireBoth = (base: string, why: string) => {
    if (!has(`${base}_left`) || !has(`${base}_right`)) err(`${why}: needs ${base}_left/right`);
  };

  const sideDoors = [...ids].filter((id) => SIDE_DOOR.test(id)).length;
  // Hatch / liftgate counts as a door (5-door SUV), pickup tailgate does not.
  const hatch = has('liftgate') ? 1 : 0;
  if (sideDoors + hatch !== v.doors) {
    err(`doors=${v.doors}, but record has ${sideDoors} side door(s)${hatch ? ' + liftgate' : ''}`);
  }

  switch (v.bodyStyle) {
    case 'coupe':
    case 'convertible':
      if (any(REAR_DOOR)) err(`${v.bodyStyle} must not have rear doors`);
      requireBoth('quarter_panel', v.bodyStyle);
      break;
    case 'sedan':
      requireBoth('quarter_panel', 'sedan');
      if (!has('trunk_lid')) err('sedan: needs trunk_lid');
      break;
    case 'pickup':
      if (!has('tailgate')) err('pickup: needs tailgate');
      requireBoth('bed_side', 'pickup');
      if (has('trunk_lid')) err('pickup must not have trunk_lid');
      if (any(/^quarter_panel_/)) err('pickup has bed sides, not quarter panels');
      break;
    case 'suv':
    case 'wagon':
    case 'minivan':
      if (!has('liftgate')) err(`${v.bodyStyle}: needs liftgate`);
      if (has('trunk_lid')) err(`${v.bodyStyle} has a liftgate, not trunk_lid`);
      requireBoth('quarter_panel', v.bodyStyle);
      break;
  }
  return issues;
}
