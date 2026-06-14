import { describe, it, expect } from 'vitest';
import { levelForXp, stageForLevel, XP_PER_LEVEL, EVOLUTION_LEVELS, MAX_STAGE } from './progression';

describe('levelForXp', () => {
  it('starts at level 1 with no xp', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(XP_PER_LEVEL - 1)).toBe(1);
  });

  it('gains a level every XP_PER_LEVEL xp', () => {
    expect(levelForXp(XP_PER_LEVEL)).toBe(2);
    expect(levelForXp(XP_PER_LEVEL * 4)).toBe(5);
    expect(levelForXp(XP_PER_LEVEL * 14)).toBe(15);
  });
});

describe('stageForLevel', () => {
  it('is stage 0 before the first evolution level', () => {
    expect(stageForLevel(1)).toBe(0);
    expect(stageForLevel(EVOLUTION_LEVELS[0] - 1)).toBe(0);
  });

  it('advances one stage at each evolution milestone', () => {
    expect(stageForLevel(EVOLUTION_LEVELS[0])).toBe(1); // 5 -> stage 1
    expect(stageForLevel(EVOLUTION_LEVELS[1])).toBe(2); // 10 -> stage 2
    expect(stageForLevel(EVOLUTION_LEVELS[2])).toBe(3); // 15 -> stage 3
  });

  it('never exceeds MAX_STAGE', () => {
    expect(stageForLevel(999)).toBe(MAX_STAGE);
    expect(MAX_STAGE).toBe(EVOLUTION_LEVELS.length);
  });
});
