'use client';

import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GuessGrid from '@/components/GuessGrid';
import {
  getRevealFlipDelayMs,
  LOSS_PHASE2_DELAY_MS,
  RESTART_SPLIT_FLAP_DURATION_MS,
  REVEAL_TOTAL_DURATION_MS,
} from '@/constants';
import { useI18nStore } from '@/store/i18nStore';
import { renderWithTheme } from '@/testUtils/renderWithTheme';
import { lightTheme } from '@/themes';

describe('GuessGrid', () => {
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
    vi.useRealTimers();
    act(() => {
      useI18nStore.setState({ locale: 'en-US', translations: {} });
    });
  });

  it('flips a submitted row left to right, including absent tiles', () => {
    vi.useFakeTimers();
    const { rerender } = renderWithTheme(
      <GuessGrid
        currentGuess=""
        gameOver={false}
        guesses={[]}
        isLost={false}
        shakeToken={0}
        solution="CRANE"
      />,
    );

    rerender(
      <GuessGrid
        currentGuess=""
        gameOver={false}
        guesses={['COVER']}
        isLost={false}
        shakeToken={0}
        solution="CRANE"
      />,
    );

    const cells = [
      ['Row 1, Letter 1: C, correct', 'correct'],
      ['Row 1, Letter 2: O, not in word', 'absent'],
      ['Row 1, Letter 3: V, not in word', 'absent'],
      ['Row 1, Letter 4: E, in wrong position', 'present'],
      ['Row 1, Letter 5: R, in wrong position', 'present'],
    ] as const;

    cells.forEach(([label, status], index) => {
      const tile = screen.getByLabelText(label);
      expect(tile.querySelector('[data-split-flap-front]')).toBeTruthy();
      expect(tile.style.getPropertyValue('--split-flap-end-bg')).toBe(
        lightTheme.palette.game[status],
      );
      const delay = getRevealFlipDelayMs(index);
      expect([`${delay}ms`, `${delay / 1000}s`]).toContain(
        getComputedStyle(tile).animationDelay,
      );
    });

    act(() => vi.advanceTimersByTime(REVEAL_TOTAL_DURATION_MS));
    for (const [label] of cells) {
      expect(
        screen.getByLabelText(label).querySelector('[data-split-flap-front]'),
      ).toBeNull();
    }
  });

  it('does not animate a restored board or carry a reveal into a replacement', () => {
    const grid = (guesses: string[], solution: string) => (
      <GuessGrid
        currentGuess=""
        gameOver={false}
        guesses={guesses}
        isLost={false}
        shakeToken={0}
        solution={solution}
      />
    );
    const { container, rerender } = renderWithTheme(grid([], ''));

    rerender(grid(['WORDS'], 'CRANE'));
    expect(container.querySelector('[data-split-flap-front]')).toBeNull();

    rerender(grid(['WORDS', 'COVER'], 'CRANE'));
    expect(container.querySelectorAll('[data-split-flap-front]')).toHaveLength(
      5,
    );

    rerender(grid(['CLOUD', 'BRAVE'], 'CRANE'));
    expect(container.querySelector('[data-split-flap-front]')).toBeNull();
  });

  it('finishes the final guess reveal before starting the loss clear', () => {
    vi.useFakeTimers();
    const guesses = ['WORDS', 'PLANT', 'STARE', 'CRATE', 'CLOUD'];
    const grid = (lost: boolean) => (
      <GuessGrid
        currentGuess=""
        gameOver={lost}
        guesses={lost ? [...guesses, 'BRAVE'] : guesses}
        isLost={lost}
        shakeToken={0}
        solution="CRANE"
      />
    );
    const { rerender } = renderWithTheme(grid(false));
    rerender(grid(true));

    const first = 'Row 1, Letter 1: W, not in word';
    const last = 'Row 6, Letter 5: E, correct';
    const answer = 'Row 4, Letter 1: C, revealed answer';
    act(() => vi.advanceTimersByTime(REVEAL_TOTAL_DURATION_MS - 1));
    expect(
      screen.getByLabelText(first).querySelector('[data-split-flap-front]'),
    ).toBeNull();
    expect(
      screen.getByLabelText(last).style.getPropertyValue('--split-flap-end-bg'),
    ).toBe(lightTheme.palette.game.correct);

    act(() => vi.advanceTimersByTime(1));
    expect(
      screen.getByLabelText(first).querySelector('[data-split-flap-front]'),
    ).not.toBeNull();
    expect(
      screen.getByLabelText(last).style.getPropertyValue('--split-flap-end-bg'),
    ).toBe('');

    act(() => vi.advanceTimersByTime(LOSS_PHASE2_DELAY_MS - 1));
    expect(screen.queryByLabelText(answer)).toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByLabelText(answer)).toBeTruthy();
  });

  it('does not flip the last row of a board loaded after a refresh', () => {
    const { rerender } = renderWithTheme(
      <GuessGrid
        currentGuess=""
        gameOver={false}
        guesses={[]}
        isLost={false}
        shakeToken={0}
        solution=""
      />,
    );

    rerender(
      <GuessGrid
        currentGuess=""
        gameOver={false}
        guesses={['WORDS']}
        isLost={false}
        shakeToken={0}
        solution="CRANE"
      />,
    );

    const tile = screen.getByLabelText('Row 1, Letter 3: R, in wrong position');
    expect(tile.querySelector('[data-split-flap-front]')).toBeNull();
  });

  it('renders localized aria labels for filled cells', () => {
    renderWithTheme(
      <GuessGrid
        currentGuess=""
        gameOver={false}
        guesses={['CRANE']}
        isLost={false}
        shakeToken={0}
        solution="REACT"
      />,
    );

    expect(
      screen.getByLabelText('Row 1, Letter 1: C, in wrong position'),
    ).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Guess grid' })).toBeTruthy();
  });

  it('when isLost, after phase 2 the 4th row announces the revealed answer', () => {
    vi.useFakeTimers();
    renderWithTheme(
      <GuessGrid
        currentGuess=""
        gameOver={true}
        guesses={['CRANE', 'ROAST']}
        isLost={true}
        shakeToken={0}
        solution="REACT"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(LOSS_PHASE2_DELAY_MS);
    });

    expect(
      screen.getByLabelText('Row 4, Letter 1: R, revealed answer'),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('Row 4, Letter 2: E, revealed answer'),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('Row 4, Letter 3: A, revealed answer'),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('Row 4, Letter 4: C, revealed answer'),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('Row 4, Letter 5: T, revealed answer'),
    ).toBeTruthy();

    vi.useRealTimers();
  });

  it('plays a count-up on the revealed solution row after a loss', () => {
    vi.useFakeTimers();
    renderWithTheme(
      <GuessGrid
        currentGuess=""
        gameOver={true}
        guesses={['CRANE', 'ROAST']}
        isLost={true}
        shakeToken={0}
        solution="REACT"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(LOSS_PHASE2_DELAY_MS);
    });

    const first = screen.getByLabelText('Row 4, Letter 1: R, revealed answer');
    expect(first.querySelector('[data-split-flap-front]')).toBeTruthy();

    vi.useRealTimers();
  });

  it('clears the red solution row with split-flap when restarting', () => {
    vi.useFakeTimers();
    const { rerender } = renderWithTheme(
      <GuessGrid
        currentGuess=""
        gameOver={true}
        guesses={['CRANE', 'ROAST']}
        isLost={true}
        shakeToken={0}
        solution="REACT"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(LOSS_PHASE2_DELAY_MS);
    });

    expect(
      screen
        .getByLabelText('Row 4, Letter 1: R, revealed answer')
        .querySelector('[data-split-flap-front]'),
    ).toBeTruthy();

    rerender(
      <GuessGrid
        currentGuess=""
        gameOver={true}
        guesses={['CRANE', 'ROAST']}
        isLost={true}
        isRestarting={true}
        shakeToken={0}
        solution="REACT"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(RESTART_SPLIT_FLAP_DURATION_MS);
    });

    const cleared = screen.getByLabelText(
      'Row 4, Letter 1: R, revealed answer',
    );
    expect(cleared.querySelector('[data-split-flap-front]')).toBeTruthy();
    expect(cleared.textContent?.trim()).toBe('');

    vi.useRealTimers();
  });
});
