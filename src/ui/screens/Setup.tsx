import { useState } from 'react';
import { SPECIES, EVERGREEN_SEASON_ID, type SpeciesDef } from '../../domain';
import { Sprite } from '../Sprite';

export interface SetupResult {
  playerName: string;
  starterSpecies: SpeciesDef;
  creatureName: string;
}

const STARTERS = SPECIES.filter((s) => s.season === EVERGREEN_SEASON_ID);

export function Setup({ onComplete }: { onComplete: (r: SetupResult) => void }) {
  const [playerName, setPlayerName] = useState('');
  const [starter, setStarter] = useState<SpeciesDef>(STARTERS[0]);
  const [creatureName, setCreatureName] = useState('');

  return (
    <div className="screen setup-wrap">
      <h1 className="title">Welcome, adventurer!</h1>
      <p className="sub">Let's set up your world.</p>

      <div className="field">
        <label htmlFor="player-name">What's your name?</label>
        <input id="player-name" value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
      </div>

      <div className="field">
        <label>Choose your first creature</label>
        <div className="pick">
          {STARTERS.map((s) => (
            <button
              key={s.species}
              type="button"
              aria-pressed={starter.species === s.species}
              className={`tile${starter.species === s.species ? ' sel' : ''}`}
              onClick={() => setStarter(s)}
            >
              <Sprite species={s.species} stage={0} rarity={s.rarity} name={s.displayName} size={56} />
              <span className="cname">{s.displayName}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="creature-name">Name your creature</label>
        <input id="creature-name" value={creatureName} onChange={(e) => setCreatureName(e.target.value)} />
      </div>

      <button
        type="button"
        className="start"
        onClick={() => onComplete({ playerName, starterSpecies: starter, creatureName })}
      >
        Start my quest! →
      </button>
    </div>
  );
}
