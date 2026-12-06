'use client';

import { useEffect, useRef, useState } from 'react';
import { getRevealColorSwapDelayMs } from '@/constants';
import type { LetterStatus } from '@/types';
import {
  checkGuess,
  getGuessHistoryChange,
  promoteLetterStatus,
  rebuildLetterStatuses,
} from '@/utils/gameLogic';

/**
 * Defers keyboard letter-status coloring until each matching tile’s reveal
 * fold has finished (not mid-flip), so key recolors don’t fight the flap.
 */
export function useDeferredLetterStatuses(
  letterStatuses: Record<string, LetterStatus>,
  guesses: readonly string[],
  solution: string,
): Record<string, LetterStatus> {
  const [displayed, setDisplayed] = useState(letterStatuses);
  const prevBoard = useRef({ guesses, solution });

  useEffect(() => {
    const previousBoard = prevBoard.current;
    const nextBoard = { guesses, solution };
    prevBoard.current = nextBoard;
    const latestGuess = guesses.at(-1);
    if (
      !latestGuess ||
      getGuessHistoryChange(previousBoard, nextBoard) !== 'append'
    ) {
      setDisplayed(letterStatuses);
      return;
    }

    const priorStatuses = rebuildLetterStatuses(
      previousBoard.guesses,
      solution,
    );
    setDisplayed(priorStatuses);

    const guessStatuses = checkGuess(latestGuess, solution);
    const working = { ...priorStatuses };
    const revealLength = Math.min(latestGuess.length, guessStatuses.length);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < revealLength; i++) {
      const letter = latestGuess[i];
      const incoming = guessStatuses[i];
      if (!letter || !incoming) continue;

      const isLast = i === revealLength - 1;
      timers.push(
        setTimeout(() => {
          working[letter] = promoteLetterStatus(working[letter], incoming);
          setDisplayed(isLast ? letterStatuses : { ...working });
        }, getRevealColorSwapDelayMs(i)),
      );
    }

    return () => {
      for (const timer of timers) clearTimeout(timer);
    };
  }, [letterStatuses, guesses, solution]);

  return displayed;
}
