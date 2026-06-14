import { selectDailyQuests, XP_PER_LEVEL, type Quest, type Creature } from '../../domain';
import type { AppUiState } from '../appReducer';
import { Sprite } from '../Sprite';

const DAILY_COUNT = 4;

function activeChampion(state: AppUiState): Creature | null {
  const { creatures, activeChampionId } = state.app.collection;
  return creatures.find((c) => c.id === activeChampionId) ?? null;
}

function ChampionHeader({ champ }: { champ: Creature | null }) {
  if (!champ) return null;
  const level = champ.level;
  const xpIntoLevel = champ.xp - (level - 1) * XP_PER_LEVEL;
  const remaining = XP_PER_LEVEL - xpIntoLevel;
  const pct = Math.max(0, Math.min(100, (xpIntoLevel / XP_PER_LEVEL) * 100));
  return (
    <div className="champ">
      <Sprite species={champ.species} stage={champ.stage} name={champ.name} size={78} />
      <div className="meta">
        <div className="name">{champ.name}</div>
        <div className="lvl">Level {level} · Stage {champ.stage} · your champion today</div>
        <div className="xpbar"><i style={{ width: `${pct}%` }} /></div>
        <div className="xp-cap">{remaining} more {remaining === 1 ? 'quest' : 'quests'} to Level {level + 1}</div>
      </div>
    </div>
  );
}

function QuestCard({ quest, done, onToggle }: { quest: Quest; done: boolean; onToggle: (id: string) => void }) {
  return (
    <div
      className={`quest${done ? ' done' : ''}`}
      data-quest-id={quest.id}
      role="button"
      tabIndex={0}
      onClick={() => onToggle(quest.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(quest.id);
        }
      }}
    >
      <div className="qicon">{quest.icon}</div>
      <div className="qbody">
        <div className="qtitle">{quest.title}</div>
        <div className="qrow">
          {quest.withParent && <span className="pill dad">with Dad</span>}
          {quest.type === 'game' && <span className="pill game">mini-game</span>}
          <span className="pill coin">🪙 {quest.coinReward}</span>
        </div>
      </div>
      <div className="check">✓</div>
    </div>
  );
}

export function QuestBoard({
  state, today, onToggle, onFinish, onGoWorld,
}: {
  state: AppUiState;
  today: string;
  onToggle: (questId: string) => void;
  onFinish: () => void;
  onGoWorld: () => void;
}) {
  const quests = selectDailyQuests(state.app.quests, DAILY_COUNT, today);
  const doneIds = state.dayDate === today ? state.doneToday : [];
  const anyDone = doneIds.length > 0;

  return (
    <div className="screen">
      <div className="scroll">
        <h1 className="title">Today's Quests</h1>
        <p className="sub">Streak: {state.app.streak.streak} 🔥</p>
        <ChampionHeader champ={activeChampion(state)} />
        {quests.map((q) => (
          <QuestCard key={q.id} quest={q} done={doneIds.includes(q.id)} onToggle={onToggle} />
        ))}
      </div>
      <button className="finish" disabled={!anyDone} onClick={onFinish}>Finish the day 🌙</button>
      <nav className="nav">
        <button className="on"><span className="ni">📜</span>Quests</button>
        <button onClick={onGoWorld}><span className="ni">🌍</span>World</button>
      </nav>
    </div>
  );
}
