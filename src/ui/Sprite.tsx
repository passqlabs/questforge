import { useState } from 'react';
import type { Rarity } from '../domain';

/** Placeholder glyphs by species — used until real pixel sprites exist at /sprites/{species}/{stage}.png. */
const EMOJI: Record<string, string> = {
  sparkpup: '🐶', pebbling: '🪨', skeleton: '💀', 'mage-cat': '🐱',
  'fox-ranger': '🦊', vampire: '🧛', witch: '🧙', dragon: '🐲',
};

export function Sprite({
  species, stage, rarity = 'common', name, locked = false, size = 64,
}: {
  species: string;
  stage: number;
  rarity?: Rarity;
  name?: string;
  locked?: boolean;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const label = name ?? species;

  if (!locked && !failed) {
    return (
      <img
        className="sprite-img"
        width={size}
        height={size}
        src={`/sprites/${species}/${stage}.png`}
        alt={label}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className={`sprite-ph ${rarity}${locked ? ' locked' : ''}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <span className="sprite-emoji">{locked ? '❔' : EMOJI[species] ?? '✨'}</span>
    </div>
  );
}
