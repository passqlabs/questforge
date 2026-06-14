// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { World } from './World';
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

describe('World', () => {
  it('shows season headers with owned/total progress', () => {
    render(<World state={readyState()} onSetActive={() => {}} onGoBoard={() => {}} />);
    expect(screen.getByText('Starters')).toBeTruthy();
    expect(screen.getByText('1 / 2')).toBeTruthy();   // owns Sparky, evergreen has 2
    expect(screen.getByText('Mythical')).toBeTruthy();
    expect(screen.getByText('0 / 6')).toBeTruthy();
  });

  it('calls onSetActive when an owned creature is tapped', () => {
    const onSetActive = vi.fn();
    render(<World state={readyState()} onSetActive={onSetActive} onGoBoard={() => {}} />);
    fireEvent.click(screen.getByText('Sparky').closest('[data-creature-id]')!);
    expect(onSetActive).toHaveBeenCalledWith('c1');
  });
});
