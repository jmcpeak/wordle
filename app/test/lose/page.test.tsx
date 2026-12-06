import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LOSS_ANIMATION_DURATION_MS,
  LOSS_PHASE2_DELAY_MS,
  RESTART_SPLIT_FLAP_DURATION_MS,
  REVEAL_TOTAL_DURATION_MS,
} from '@/constants';
import { useGameStore } from '@/store/gameStore';
import { useI18nStore } from '@/store/i18nStore';
import TestLosePage from '@/test/lose/page';
import { renderWithTheme } from '@/testUtils/renderWithTheme';

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: { user: { name: 'Test User' } },
    status: 'authenticated',
  }),
  signOut: vi.fn(),
}));

vi.mock('@/hooks/useStandaloneMode', () => ({
  useStandaloneMode: () => false,
  isIosDevice: () => false,
}));

function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

describe('TestLosePage', () => {
  beforeEach(() => {
    act(() => {
      useI18nStore.setState({
        locale: 'en-US',
        translations: {
          'game.guessGrid': 'Guess grid',
          'game.status.correct': 'correct',
          'game.status.present': 'in wrong position',
          'game.status.absent': 'not in word',
          'game.status.empty': 'empty',
          'game.status.revealed': 'revealed answer',
          'game.lossReveal.the': 'THE',
          'game.lossReveal.word': 'WORD',
          'game.lossReveal.was': 'WAS',
          'game.gridCell.filled': 'Row {row}, Letter {col}: {letter}, {status}',
          'game.gridCell.empty': 'Row {row}, Letter {col}: empty',
          'game.playAgain': 'Play Again',
          'definition.tooltip': 'Definition',
        },
      });
    });
  });

  afterEach(() => {
    act(() => {
      useI18nStore.setState({ locale: 'en-US', translations: {} });
    });
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('exposes play again and definition only after the loss sequence', () => {
    vi.useFakeTimers();
    renderWithTheme(<TestLosePage />);

    expect(screen.queryByRole('button', { name: 'Definition' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Play Again' })).toBeNull();

    const revealAndClearMs = REVEAL_TOTAL_DURATION_MS + LOSS_PHASE2_DELAY_MS;
    advance(REVEAL_TOTAL_DURATION_MS);
    advance(LOSS_PHASE2_DELAY_MS);
    expect(
      screen.getByLabelText('Row 4, Letter 1: C, revealed answer'),
    ).toBeTruthy();
    advance(LOSS_ANIMATION_DURATION_MS - revealAndClearMs - 1);
    expect(screen.queryByRole('button', { name: 'Play Again' })).toBeNull();
    advance(1);

    expect(screen.getByRole('button', { name: 'Definition' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play Again' })).toBeTruthy();
  });

  it('replays the loss without touching the actual game or its API', () => {
    vi.useFakeTimers();
    const liveGame = useGameStore.getState();
    const fetchPreview = vi.fn();
    vi.stubGlobal('fetch', fetchPreview);
    renderWithTheme(<TestLosePage />);

    advance(REVEAL_TOTAL_DURATION_MS);
    advance(LOSS_PHASE2_DELAY_MS);
    advance(
      LOSS_ANIMATION_DURATION_MS -
        REVEAL_TOTAL_DURATION_MS -
        LOSS_PHASE2_DELAY_MS,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Play Again' }));
    advance(400);
    advance(RESTART_SPLIT_FLAP_DURATION_MS);

    expect(
      screen.getByLabelText('Row 6, Letter 1: B, not in word'),
    ).toBeTruthy();
    expect(
      screen.queryByLabelText('Row 4, Letter 1: C, revealed answer'),
    ).toBeNull();
    expect(useGameStore.getState()).toBe(liveGame);
    expect(fetchPreview).not.toHaveBeenCalled();
  });
});
