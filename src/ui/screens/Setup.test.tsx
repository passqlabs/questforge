// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Setup } from './Setup';

afterEach(cleanup);

describe('Setup', () => {
  it('collects a name, a chosen starter, and a creature name on Start', () => {
    const onComplete = vi.fn();
    render(<Setup onComplete={onComplete} />);

    fireEvent.change(screen.getByLabelText(/your name/i), { target: { value: 'Alex' } });
    fireEvent.click(screen.getByRole('button', { name: /pebbling/i }));
    fireEvent.change(screen.getByLabelText(/name your creature/i), { target: { value: 'Rocky' } });
    fireEvent.click(screen.getByRole('button', { name: /start/i }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    const arg = onComplete.mock.calls[0][0];
    expect(arg.playerName).toBe('Alex');
    expect(arg.starterSpecies.species).toBe('pebbling');
    expect(arg.creatureName).toBe('Rocky');
  });
});
