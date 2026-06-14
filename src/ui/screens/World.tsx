import { groupBySeason, seasonProgress, SPECIES, type Creature } from '../../domain';
import type { AppUiState } from '../appReducer';
import { Sprite } from '../Sprite';

export function World({
  state, onSetActive, onGoBoard,
}: {
  state: AppUiState;
  onSetActive: (creatureId: string) => void;
  onGoBoard: () => void;
}) {
  const groups = groupBySeason(state.app.collection);
  const activeId = state.app.collection.activeChampionId;

  return (
    <div className="screen">
      <div className="scroll">
        <h1 className="title">Your World</h1>
        <p className="sub">Tap a creature to make it today's champion.</p>

        {groups.map(({ season, creatures }) => {
          const { owned, total } = seasonProgress(state.app.collection, season.id);
          const ownedSpecies = new Set(creatures.map((c) => c.species));
          const lockedSpecies = SPECIES.filter((s) => s.season === season.id && !ownedSpecies.has(s.species));
          return (
            <section key={season.id}>
              <div className="seasonhead">
                <span className="sn">{season.displayName}</span>
                <span className="sp">{owned} / {total}</span>
              </div>
              <div className="grid">
                {creatures.map((c: Creature) => (
                  <button
                    key={c.id}
                    type="button"
                    data-creature-id={c.id}
                    className={`tile${c.id === activeId ? ' active-ring' : ''}`}
                    onClick={() => onSetActive(c.id)}
                  >
                    <Sprite species={c.species} stage={c.stage} name={c.name} size={64} />
                    <span className="cname">{c.name}</span>
                    <span className="clvl">Lv {c.level}</span>
                  </button>
                ))}
                {lockedSpecies.map((s) => (
                  <div key={s.species} className="tile locked">
                    <Sprite species={s.species} stage={0} name={s.displayName} locked size={64} />
                    <span className="cname">{s.displayName}</span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <nav className="nav">
        <button onClick={onGoBoard}><span className="ni">📜</span>Quests</button>
        <button className="on"><span className="ni">🌍</span>World</button>
      </nav>
    </div>
  );
}
