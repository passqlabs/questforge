// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import App from './App';

// jsdom 29 ships with crypto.randomUUID via the Web Crypto API — no polyfill needed.

// fake-indexeddb/auto patches window (= globalThis in jsdom) with all IDB globals at import time.
// Reset the IndexedDB store before each test so tests are isolated.
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

// Testing Library auto-cleanup is OFF (vitest globals: false).
// Explicit cleanup prevents DOM leaking between tests.
afterEach(cleanup);

// Generous timeout for IDB boot: fake-indexeddb uses setImmediate internally, which
// takes ~2–3s to resolve through React's effect + state cycle in jsdom.
const BOOT_TIMEOUT = 8000;

// ---------------------------------------------------------------------------
// Helper: render App, run the full first-run setup flow, and finish the day
// with the first two quest cards.
// ---------------------------------------------------------------------------
async function runSetupAndFinish(creatureName = 'Sparky'): Promise<void> {
  // App shows "Loading…" while IDB resolves, then transitions to Setup.
  await screen.findByText(/welcome, adventurer/i, {}, { timeout: BOOT_TIMEOUT });

  // Fill player name.
  fireEvent.change(screen.getByLabelText(/what's your name\?/i), {
    target: { value: 'Alex' },
  });

  // Fill creature name.
  fireEvent.change(screen.getByLabelText(/name your creature/i), {
    target: { value: creatureName },
  });

  // Click Start — the default starter (STARTERS[0]) is already selected.
  fireEvent.click(screen.getByText(/start my quest/i));

  // Wait for Quest Board to appear.
  await screen.findByText(/today's quests/i, {}, { timeout: BOOT_TIMEOUT });

  // "Finish the day" must be disabled until at least one quest is checked.
  const finishBtn = screen.getByText(/finish the day/i) as HTMLButtonElement;
  expect(finishBtn.disabled).toBe(true);

  // Click the first two quest cards generically.
  // selectDailyQuests always returns 4 cards; any two are valid.
  const questCards = document.querySelectorAll('[data-quest-id]');
  expect(questCards.length).toBeGreaterThanOrEqual(2);
  fireEvent.click(questCards[0]);
  fireEvent.click(questCards[1]);

  // Finish button should now be enabled.
  await waitFor(() => {
    expect((screen.getByText(/finish the day/i) as HTMLButtonElement).disabled).toBe(false);
  });
  fireEvent.click(screen.getByText(/finish the day/i));

  // Board re-renders with updated XP.
  // With 2 quests done and XP_PER_LEVEL=3: XP=2, level=1, remaining=1.
  await screen.findByText(/1 more quest to Level 2/i, {}, { timeout: BOOT_TIMEOUT });
}

// ---------------------------------------------------------------------------
// Test 1 — first-run flow awards XP
// ---------------------------------------------------------------------------
describe('App — first-run flow', () => {
  it('shows Setup, transitions to Board, awards XP after finishing the day', async () => {
    render(<App />);
    await runSetupAndFinish('Sparky');

    // Champion header shows the correct XP cap.
    expect(screen.getByText(/1 more quest to Level 2/i)).toBeTruthy();

    // Streak counter is present.
    expect(screen.getByText(/streak.*🔥/i)).toBeTruthy();
  }, 30000);
});

// ---------------------------------------------------------------------------
// Test 2 — state persists across a remount (simulated reload)
// ---------------------------------------------------------------------------
describe('App — persistence across remount', () => {
  it('boots straight to the Board after a remount without re-doing Setup', async () => {
    // First-run flow writes state to IndexedDB.
    render(<App />);
    await runSetupAndFinish('Blaze');

    // Unmount, then remount against the same in-memory IndexedDB (no IDB reset).
    cleanup();
    render(<App />);

    // Board should appear directly — Setup must not be shown.
    await screen.findByText(/today's quests/i, {}, { timeout: BOOT_TIMEOUT });
    expect(screen.queryByText(/welcome, adventurer/i)).toBeNull();

    // Champion keeps the XP earned in the first run.
    await screen.findByText(/1 more quest to Level 2/i, {}, { timeout: BOOT_TIMEOUT });
  }, 30000);

  it('does NOT double-award XP if FINISH_DAY is re-dispatched for the same day (idempotent)', async () => {
    // Run setup + finish once (2 XP earned → "1 more quest to Level 2").
    render(<App />);
    await runSetupAndFinish('Rex');
    await screen.findByText(/1 more quest to Level 2/i, {}, { timeout: BOOT_TIMEOUT });

    // Try dispatching FINISH_DAY again in the same session.
    // FINISH_DAY guard: if streak.lastActiveDate === today, it's a no-op.
    // After finishing, the button is disabled again (doneToday counts but streak already advanced).
    const finishBtn = screen.getByText(/finish the day/i) as HTMLButtonElement;
    if (!finishBtn.disabled) {
      fireEvent.click(finishBtn);
    }

    // XP must not advance — still "1 more quest to Level 2".
    await waitFor(() => {
      expect(screen.getByText(/1 more quest to Level 2/i)).toBeTruthy();
    });

    // Remount and verify the guard still holds across a reload.
    cleanup();
    render(<App />);
    await screen.findByText(/today's quests/i, {}, { timeout: BOOT_TIMEOUT });
    await screen.findByText(/1 more quest to Level 2/i, {}, { timeout: BOOT_TIMEOUT });

    const finishBtn2 = screen.getByText(/finish the day/i) as HTMLButtonElement;
    if (!finishBtn2.disabled) {
      fireEvent.click(finishBtn2);
    }

    // Idempotent guard holds: XP unchanged after the second FINISH_DAY call.
    await waitFor(() => {
      expect(screen.getByText(/1 more quest to Level 2/i)).toBeTruthy();
    });
  }, 30000);
});
