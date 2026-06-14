import { useMemo, useState } from 'react';
import { createIdbRepository } from './storage';
import { useAppState } from './ui/useAppState';
import { todayIso } from './ui/today';
import { Setup } from './ui/screens/Setup';
import { QuestBoard } from './ui/screens/QuestBoard';
import { World } from './ui/screens/World';

export default function App() {
  const repo = useMemo(() => createIdbRepository(), []);
  const { state, dispatch, booted } = useAppState(repo);
  const [tab, setTab] = useState<'board' | 'world'>('board');

  if (!booted) {
    return <div className="screen"><div className="scroll"><p className="sub">Loading…</p></div></div>;
  }

  if (state.phase === 'setup') {
    return (
      <Setup
        onComplete={({ playerName, starterSpecies, creatureName }) =>
          dispatch({
            type: 'SETUP', playerName, starterSpecies, creatureName,
            creatureId: crypto.randomUUID(), today: todayIso(),
          })
        }
      />
    );
  }

  const today = todayIso();
  if (tab === 'world') {
    return (
      <World
        state={state}
        onSetActive={(creatureId) => dispatch({ type: 'SET_ACTIVE_CHAMPION', creatureId })}
        onGoBoard={() => setTab('board')}
      />
    );
  }
  return (
    <QuestBoard
      state={state}
      today={today}
      onToggle={(questId) => dispatch({ type: 'TOGGLE_QUEST_DONE', questId, today })}
      onFinish={() => dispatch({ type: 'FINISH_DAY', today })}
      onGoWorld={() => setTab('world')}
    />
  );
}
