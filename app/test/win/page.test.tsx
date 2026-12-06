import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  REVEAL_TOTAL_DURATION_MS,
  WIN_ANIMATION_DURATION_MS,
} from '@/constants';
import { useGameStore } from '@/store/gameStore';
import { useI18nStore } from '@/store/i18nStore';
import TestWinPage from '@/test/win/page';
import { renderWithTheme } from '@/testUtils/renderWithTheme';

vi.mock('@/hooks/useStandaloneMode', () => ({
  useStandaloneMode: () => false,
  isIosDevice: () => false,
}));

vi.mock('@/hooks/useSafeAreaTopOffset', () => ({
  useSafeAreaTopOffset: () => 8,
}));

describe('TestWinPage', () => {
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

  it('shows congratulations after the win animation', () => {
    vi.useFakeTimers();
    const liveGame = useGameStore.getState();
    renderWithTheme(<TestWinPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Play win' }));
    expect(screen.queryByText('Impressive!')).toBeNull();

    act(() => vi.advanceTimersByTime(REVEAL_TOTAL_DURATION_MS));
    act(() =>
      vi.advanceTimersByTime(
        WIN_ANIMATION_DURATION_MS - REVEAL_TOTAL_DURATION_MS,
      ),
    );

    expect(screen.getByText('Impressive!')).toBeTruthy();
    expect(useGameStore.getState()).toBe(liveGame);
  });

  it('starts a new reveal when replaying the win', () => {
    vi.useFakeTimers();
    renderWithTheme(<TestWinPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Show snackbar' }));

    fireEvent.click(screen.getByRole('button', { name: 'Replay' }));
    const winningCell = 'Row 3, Letter 1: C, correct';
    expect(screen.queryByLabelText(winningCell)).toBeNull();

    act(() => vi.advanceTimersToNextFrame());
    const tile = screen.getByLabelText(winningCell);
    expect(tile.style.getPropertyValue('--split-flap-start-border')).not.toBe(
      '',
    );
  });

  it('uses different copy for a first-guess win', () => {
    vi.useFakeTimers();
    renderWithTheme(<TestWinPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Win in 1 guess' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play win' }));

    act(() => {
      vi.advanceTimersByTime(WIN_ANIMATION_DURATION_MS);
    });

    expect(screen.getByText('Genius!')).toBeTruthy();
  });

  it('shows the snackbar immediately from the preview button', () => {
    renderWithTheme(<TestWinPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Show snackbar' }));

    expect(screen.getByText('Impressive!')).toBeTruthy();
  });

  it('exposes the definition button for the test solution', () => {
    renderWithTheme(<TestWinPage />);

    expect(screen.getByRole('button', { name: 'Definition' })).toBeTruthy();
  });

  it('loads snackbar and iOS simulation from query params', async () => {
    vi.stubGlobal('location', {
      ...window.location,
      search: '?snackbar=1&ios=1',
      hash: '',
    });

    renderWithTheme(<TestWinPage />);

    expect(await screen.findByText('Impressive!')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByLabelText('Simulate iOS PWA')).toHaveProperty(
        'checked',
        true,
      );
    });
  });

  it('loads preview flags from the URL hash', async () => {
    vi.stubGlobal('location', {
      ...window.location,
      search: '',
      hash: '#snackbar,ios',
    });

    renderWithTheme(<TestWinPage />);

    expect(await screen.findByText('Impressive!')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByLabelText('Simulate iOS PWA')).toHaveProperty(
        'checked',
        true,
      );
    });
  });
});
