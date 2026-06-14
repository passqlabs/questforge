import { defaultAppState, type AppState } from '../storage';
import {
  addCreature, awardChampionXp, setActiveChampion, createCreatureFromSpecies,
  recordDailyCompletion, coinsForQuest, type SpeciesDef,
} from '../domain';
import { defaultQuestPool } from './seedQuests';

/** Engagement-XP awarded per completed quest. Tunable. */
const XP_PER_QUEST = 1;

export type Phase = 'setup' | 'ready';

export interface AppUiState {
  phase: Phase;
  app: AppState;       // the persisted snapshot (autosaved by the hook)
  doneToday: string[]; // quest ids checked today — session state, not persisted
  dayDate: string;     // the date doneToday refers to ('' before any toggle)
}

export type AppAction =
  | { type: 'HYDRATE'; app: AppState }
  | { type: 'SETUP'; playerName: string; starterSpecies: SpeciesDef; creatureName: string; creatureId: string; today: string }
  | { type: 'TOGGLE_QUEST_DONE'; questId: string; today: string }
  | { type: 'FINISH_DAY'; today: string }
  | { type: 'SET_ACTIVE_CHAMPION'; creatureId: string };

export function initialUiState(): AppUiState {
  return { phase: 'setup', app: defaultAppState(), doneToday: [], dayDate: '' };
}

export function appReducer(state: AppUiState, action: AppAction): AppUiState {
  switch (action.type) {
    case 'HYDRATE':
      return { phase: 'ready', app: action.app, doneToday: [], dayDate: '' };

    case 'SETUP': {
      const base = defaultAppState();
      const creature = createCreatureFromSpecies(action.starterSpecies, {
        id: action.creatureId, name: action.creatureName, date: action.today,
      });
      const app: AppState = {
        ...base,
        profile: { ...base.profile, name: action.playerName },
        quests: defaultQuestPool(),
        collection: addCreature(base.collection, creature),
      };
      return { phase: 'ready', app, doneToday: [], dayDate: action.today };
    }

    case 'TOGGLE_QUEST_DONE': {
      const fresh = state.dayDate === action.today ? state.doneToday : [];
      const doneToday = fresh.includes(action.questId)
        ? fresh.filter((id) => id !== action.questId)
        : [...fresh, action.questId];
      return { ...state, doneToday, dayDate: action.today };
    }

    case 'FINISH_DAY': {
      // Idempotent across reloads: if the streak already advanced today, do nothing.
      if (state.app.streak.lastActiveDate === action.today) return state;
      const doneIds = state.dayDate === action.today ? state.doneToday : [];
      if (doneIds.length === 0) return state;

      const doneQuests = state.app.quests.filter((q) => doneIds.includes(q.id));
      const coins = doneQuests.reduce((sum, q) => sum + coinsForQuest(q), 0);
      // awardChampionXp also returns leveledUp/evolved flags — available for celebration UI, not yet consumed.
      const { collection } = awardChampionXp(state.app.collection, doneIds.length * XP_PER_QUEST);
      const streak = recordDailyCompletion(state.app.streak, action.today);
      const profile = {
        ...state.app.profile,
        coins: state.app.profile.coins + coins,
        totalQuestsCompleted: state.app.profile.totalQuestsCompleted + doneIds.length,
      };
      return { ...state, app: { ...state.app, collection, streak, profile } };
    }

    case 'SET_ACTIVE_CHAMPION':
      return {
        ...state,
        app: { ...state.app, collection: setActiveChampion(state.app.collection, action.creatureId) },
      };
  }
}
