import type { Quest } from '../domain';

/** The starter quest pool seeded at first-run. The parent area will later edit this. */
export function defaultQuestPool(): Quest[] {
  return [
    { id: 'read-together', title: 'Read together', icon: '📖', type: 'offscreen', withParent: true, coinReward: 10, active: true, schedule: 'daily' },
    { id: 'handwriting', title: 'Handwriting practice', icon: '✏️', type: 'offscreen', withParent: true, coinReward: 10, active: true, schedule: 'daily' },
    { id: 'naming-sprint', title: 'Naming Sprint', icon: '⚡', type: 'game', gameKey: 'naming-sprint', withParent: false, coinReward: 15, active: true, schedule: 'daily' },
    { id: 'memory-flash', title: 'Memory Flash', icon: '🧠', type: 'game', gameKey: 'memory-flash', withParent: false, coinReward: 15, active: true, schedule: 'daily' },
    { id: 'tidy-up', title: 'Tidy your room', icon: '🧹', type: 'offscreen', withParent: false, coinReward: 5, active: true, schedule: 'daily' },
    { id: 'fresh-air', title: 'Get some fresh air', icon: '🌳', type: 'offscreen', withParent: false, coinReward: 5, active: true, schedule: 'daily' },
  ];
}
