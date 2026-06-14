/** XP needed per level. Engagement-XP (1 per completed quest) makes this many quests = 1 level. Tunable. */
export const XP_PER_LEVEL = 3;

/** Levels at which a creature evolves to the next stage. Length === number of stages above base. */
export const EVOLUTION_LEVELS = [5, 10, 15] as const;

/** Highest evolution stage (0-based). Bounded by available sprite frames per creature. */
export const MAX_STAGE = EVOLUTION_LEVELS.length;

/** Level from cumulative engagement-XP. Level 1 at 0 xp; rises one level every XP_PER_LEVEL. */
export function levelForXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

/** Evolution stage for a level: one stage per evolution milestone reached, capped at MAX_STAGE. */
export function stageForLevel(level: number): number {
  let stage = 0;
  for (const milestone of EVOLUTION_LEVELS) {
    if (level >= milestone) stage += 1;
  }
  return stage;
}
