// The configuration rules engine (docs/STEPS.md, configurator step).
// Pure functions, no React, no data fetching: the page, the share-link check and the
// tests all read the same rules from data/seed/configurator.json.
//
// Options are addressed by a stable key, "<type>:<slug of the English name>", so a rule
// survives a change of option id and applies to every trim that offers the same option.

import type { LocalText, Option } from "@/types/contract";

export type OptionType = Option["type"] | "accessory";

export const OPTION_TYPES: OptionType[] = ["colour", "wheels", "interior", "package", "accessory"];

/** Types where a build holds exactly one choice. Packages can stack. */
export const SINGLE_TYPES: OptionType[] = ["colour", "wheels", "interior"];

export type Rule = {
  id: string;
  type: "excludes" | "requires";
  /** For "excludes": the two options that cannot be ordered together.
   *  For "requires": `a` may not be ordered without `b`. */
  a: string;
  b: string;
  reason: LocalText;
  /** "requires" only: what the summary says when `b` is added automatically. */
  added?: LocalText;
};

export type StageCredit = {
  source: string;
  page: string;
  licence: string;
  licenceUrl: string;
};

export type ConfiguratorStage = {
  kind: "render" | "photo";
  aspect: number;
  photo?: string;
  credit: StageCredit;
};

export type ConfiguratorModel = {
  modelId: string;
  variantId: string;
  stage: ConfiguratorStage;
  /** Option key -> prepared image. Empty when the model has no renders yet. */
  renders: Record<string, string>;
  /** The paint the stage car is actually shown in; the page opens on it. */
  defaultPaint?: string;
  /** The build the page opens on, as option keys. Falls back to the first of each single type. */
  defaultSelection?: string[];
  /** The line under the options column: how this model's rules bear on a choice. */
  note?: LocalText;
};

export type ConfiguratorData = {
  models: ConfiguratorModel[];
  rules: Rule[];
};

export type Conflict = {
  /** The choice the visitor just made and that the rules refuse. */
  key: string;
  /** The choice already in the build that refuses it. */
  becauseKey: string;
  rule: Rule;
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function optionKey(option: Pick<Option, "type" | "name">): string {
  return `${option.type}:${slugify(option.name.en)}`;
}

export function typeOfKey(key: string): OptionType {
  return key.slice(0, key.indexOf(":")) as OptionType;
}

export function isSingleType(type: OptionType): boolean {
  return SINGLE_TYPES.includes(type);
}

/** The first rule the selection as a whole breaks, or null. Used to check a shared link. */
export function findConflict(selection: string[], rules: Rule[]): Conflict | null {
  const set = new Set(selection);
  for (const rule of rules) {
    if (rule.type === "excludes") {
      if (set.has(rule.a) && set.has(rule.b)) {
        return { key: rule.b, becauseKey: rule.a, rule };
      }
    } else if (set.has(rule.a) && !set.has(rule.b)) {
      return { key: rule.a, becauseKey: rule.b, rule };
    }
  }
  return null;
}

/**
 * What would happen if `candidate` were chosen now: a new selection, the options the
 * rules add with it, or the conflict that refuses it. The current selection is never
 * mutated and a refused choice changes nothing.
 */
export function applyChoice(
  selection: string[],
  candidate: string,
  rules: Rule[],
  available?: ReadonlySet<string>,
): { selection: string[]; added: string[]; conflict: Conflict | null } {
  const candidateType = typeOfKey(candidate);
  const kept = isSingleType(candidateType)
    ? selection.filter((key) => typeOfKey(key) !== candidateType)
    : selection.filter((key) => key !== candidate);

  // A required option cannot be swapped out while the option that requires it is in the build.
  for (const rule of rules) {
    if (rule.type !== "requires") continue;
    if (!kept.includes(rule.a)) continue;
    if (typeOfKey(rule.b) === candidateType && rule.b !== candidate) {
      return { selection, added: [], conflict: { key: candidate, becauseKey: rule.a, rule } };
    }
  }

  const next = [...kept, candidate];
  const added: string[] = [];

  // Close over "requires": choosing a package pulls in what it is built with.
  for (let pass = 0; pass < 8; pass += 1) {
    let grew = false;
    for (const rule of rules) {
      if (rule.type !== "requires") continue;
      if (!next.includes(rule.a) || next.includes(rule.b)) continue;
      if (available && !available.has(rule.b)) {
        return {
          selection,
          added: [],
          conflict: { key: candidate, becauseKey: rule.b, rule },
        };
      }
      // A required option replaces whatever held its slot: M Sport forces the M wheel,
      // it does not sit beside the 18-inch one.
      const requiredType = typeOfKey(rule.b);
      if (isSingleType(requiredType)) {
        for (let index = next.length - 1; index >= 0; index -= 1) {
          if (typeOfKey(next[index]) === requiredType && next[index] !== rule.b)
            next.splice(index, 1);
        }
      }
      next.push(rule.b);
      added.push(rule.b);
      grew = true;
    }
    if (!grew) break;
  }

  const conflict = findConflict(next, rules);
  if (conflict) {
    // Name the choice the visitor just made, and the option that refuses it.
    const because = conflict.becauseKey === candidate ? conflict.key : conflict.becauseKey;
    return {
      selection,
      added: [],
      conflict: { key: candidate, becauseKey: because, rule: conflict.rule },
    };
  }

  return { selection: next, added, conflict: null };
}

export function removeOption(selection: string[], key: string, rules: Rule[]): string[] {
  const next = selection.filter((item) => item !== key);
  // Dropping an option that something else requires would leave an impossible build,
  // so the required option stays until its package goes.
  const broken = rules.some(
    (rule) => rule.type === "requires" && rule.b === key && next.includes(rule.a),
  );
  return broken ? selection : next;
}

/**
 * Replay a list of choices in order, dropping any the rules refuse.
 * A shared link runs through this, so an edited or outdated link opens the last
 * build the rules allow instead of an impossible one.
 */
export function normaliseSelection(
  choices: string[],
  rules: Rule[],
  available?: ReadonlySet<string>,
): { selection: string[]; rejected: string[] } {
  let selection: string[] = [];
  const rejected: string[] = [];
  for (const key of choices) {
    if (selection.includes(key)) continue;
    if (available && !available.has(key)) {
      rejected.push(key);
      continue;
    }
    const result = applyChoice(selection, key, rules, available);
    if (result.conflict) {
      rejected.push(key);
    } else {
      selection = result.selection;
    }
  }
  return { selection, rejected };
}

/** Options in a build, in display order: paint, wheels, interior, then packages. */
export function sortByType<T extends { type: OptionType }>(items: T[]): T[] {
  return [...items].sort((a, b) => OPTION_TYPES.indexOf(a.type) - OPTION_TYPES.indexOf(b.type));
}
