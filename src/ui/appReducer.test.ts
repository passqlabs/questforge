import { describe, it, expect } from 'vitest';
import { appReducer, initialUiState, type AppUiState } from './appReducer';
import { SPECIES } from '../domain';

const starter = SPECIES.find((s) => s.species === 'sparkpup')!;
const TODAY = '2026-06-07';

function setup(): AppUiState {
  return appReducer(initialUiState(), {
    type: 'SETUP', playerName: 'Alex', starterSpecies: starter,
    creatureName: 'Sparky', creatureId: 'c1', today: TODAY,
  });
}

describe('SETUP', () => {
  it('seeds profile name, quest pool, and an active starter creature', () => {
    const s = setup();
    expect(s.phase).toBe('ready');
    expect(s.app.profile.name).toBe('Alex');
    expect(s.app.quests).toHaveLength(6);
    expect(s.app.collection.creatures).toHaveLength(1);
    expect(s.app.collection.creatures[0].name).toBe('Sparky');
    expect(s.app.collection.activeChampionId).toBe('c1');
    expect(s.dayDate).toBe(TODAY);
  });
});

describe('TOGGLE_QUEST_DONE', () => {
  it('adds then removes a quest id for today', () => {
    const a = appReducer(setup(), { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: TODAY });
    expect(a.doneToday).toEqual(['read-together']);
    const b = appReducer(a, { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: TODAY });
    expect(b.doneToday).toEqual([]);
  });

  it('resets the done-set when the day rolls over', () => {
    const a = appReducer(setup(), { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: TODAY });
    const b = appReducer(a, { type: 'TOGGLE_QUEST_DONE', questId: 'tidy-up', today: '2026-06-08' });
    expect(b.doneToday).toEqual(['tidy-up']);
    expect(b.dayDate).toBe('2026-06-08');
  });
});

describe('FINISH_DAY', () => {
  it('awards engagement-XP (1 per done quest) to the active champion, plus coins', () => {
    let s = setup();
    s = appReducer(s, { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: TODAY }); // 10 coins
    s = appReducer(s, { type: 'TOGGLE_QUEST_DONE', questId: 'naming-sprint', today: TODAY }); // 15 coins
    s = appReducer(s, { type: 'FINISH_DAY', today: TODAY });
    expect(s.app.collection.creatures[0].xp).toBe(2);
    expect(s.app.profile.coins).toBe(25);
    expect(s.app.profile.totalQuestsCompleted).toBe(2);
    expect(s.app.streak.lastActiveDate).toBe(TODAY);
  });

  it('is idempotent across a re-finish on the same day (no double award)', () => {
    let s = setup();
    s = appReducer(s, { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: TODAY });
    s = appReducer(s, { type: 'FINISH_DAY', today: TODAY });
    const xpAfterFirst = s.app.collection.creatures[0].xp;
    s = appReducer(s, { type: 'TOGGLE_QUEST_DONE', questId: 'tidy-up', today: TODAY });
    s = appReducer(s, { type: 'FINISH_DAY', today: TODAY });
    expect(s.app.collection.creatures[0].xp).toBe(xpAfterFirst);
  });

  it('does nothing when no quests are done', () => {
    const s = appReducer(setup(), { type: 'FINISH_DAY', today: TODAY });
    expect(s.app.collection.creatures[0].xp).toBe(0);
    expect(s.app.streak.lastActiveDate).toBeNull();
  });

  it('does nothing when FINISH_DAY is called on a new day with no new quests toggled', () => {
    let s = setup();
    s = appReducer(s, { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: TODAY });
    s = appReducer(s, { type: 'FINISH_DAY', today: TODAY });
    const xpAfter = s.app.collection.creatures[0].xp;
    s = appReducer(s, { type: 'FINISH_DAY', today: '2026-06-08' }); // new day, no toggles
    expect(s.app.collection.creatures[0].xp).toBe(xpAfter);
  });
});

describe('SET_ACTIVE_CHAMPION', () => {
  it('switches the active champion to an owned creature', () => {
    const s0 = setup();
    const withSecond: AppUiState = {
      ...s0,
      app: {
        ...s0.app,
        collection: {
          creatures: [...s0.app.collection.creatures, { id: 'c2', species: 'pebbling', season: 'evergreen', name: 'Rocky', xp: 0, level: 1, stage: 0, artKey: 'pebbling/0', obtainedDate: TODAY }],
          activeChampionId: 'c1',
        },
      },
    };
    const s = appReducer(withSecond, { type: 'SET_ACTIVE_CHAMPION', creatureId: 'c2' });
    expect(s.app.collection.activeChampionId).toBe('c2');
  });
});
