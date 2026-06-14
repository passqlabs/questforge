// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { QuestBoard } from './QuestBoard';
import { appReducer, initialUiState } from '../appReducer';
import { SPECIES } from '../../domain';

afterEach(cleanup);

const starter = SPECIES.find((s) => s.species === 'sparkpup')!;

function readyState() {
  return appReducer(initialUiState(), {
    type: 'SETUP', playerName: 'Alex', starterSpecies: starter,
    creatureName: 'Sparky', creatureId: 'c1', today: '2026-06-07',
  });
}

describe('QuestBoard', () => {
  it('shows the active champion name and the quest board', () => {
    render(
      <QuestBoard state={readyState()} today="2026-06-07"
        onToggle={() => {}} onFinish={() => {}} onGoWorld={() => {}} />,
    );
    expect(screen.getByText('Sparky')).toBeTruthy();
    expect(screen.getByRole('button', { name: /finish the day/i })).toBeTruthy();
  });

  it('disables Finish the day until at least one quest is done', () => {
    const done = appReducer(readyState(), { type: 'TOGGLE_QUEST_DONE', questId: 'read-together', today: '2026-06-07' });
    const { rerender } = render(
      <QuestBoard state={readyState()} today="2026-06-07"
        onToggle={() => {}} onFinish={() => {}} onGoWorld={() => {}} />,
    );
    expect((screen.getByRole('button', { name: /finish the day/i }) as HTMLButtonElement).disabled).toBe(true);
    rerender(
      <QuestBoard state={done} today="2026-06-07"
        onToggle={() => {}} onFinish={() => {}} onGoWorld={() => {}} />,
    );
    expect((screen.getByRole('button', { name: /finish the day/i }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('calls onToggle with the quest id when a quest card is tapped', () => {
    const onToggle = vi.fn();
    render(
      <QuestBoard state={readyState()} today="2026-06-07"
        onToggle={onToggle} onFinish={() => {}} onGoWorld={() => {}} />,
    );
    fireEvent.click(screen.getByText('Read together').closest('[data-quest-id]')!);
    expect(onToggle).toHaveBeenCalledWith('read-together');
  });

  it('toggles a quest card via the keyboard (Enter)', () => {
    const onToggle = vi.fn();
    render(
      <QuestBoard state={readyState()} today="2026-06-07"
        onToggle={onToggle} onFinish={() => {}} onGoWorld={() => {}} />,
    );
    fireEvent.keyDown(screen.getByText('Read together').closest('[data-quest-id]')!, { key: 'Enter' });
    expect(onToggle).toHaveBeenCalledWith('read-together');
  });
});
