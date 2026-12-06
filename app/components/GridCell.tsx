import { memo, useMemo } from 'react';
import LetterBox from '@/components/LetterBox';
import SplitFlapLetterBox from '@/components/SplitFlapLetterBox';
import {
  LOSS_FLIP_COL_STAGGER_MS,
  LOSS_FLIP_ROW_STAGGER_MS,
  PLACEHOLDER_CHAR,
  PLACEHOLDER_DISPLAY,
  WIN_COUNT_UP_STEPS,
} from '@/constants';
import type { CellAnimation, LetterStatus } from '@/types';
import {
  type LossRowFlags,
  lossRowHasPhase2SplitFlap,
} from '@/utils/guessGridLossCells';
import {
  getSplitFlapCountUpPath,
  getSplitFlapCountUpStartChar,
  getSplitFlapLetterEnterPath,
} from '@/utils/splitFlapDrum';

const LETTER_ENTER_ANIMATION = {
  type: 'letterEnter' as const,
  delay: 0,
};

function isSplitFlapAnimation(animation: CellAnimation): boolean {
  return (
    animation.type === 'reveal' ||
    animation.type === 'winning' ||
    animation.type === 'losing' ||
    animation.type === 'lossFlipToEmpty' ||
    animation.type === 'restartFlipToEmpty' ||
    animation.type === 'letterEnter' ||
    animation.type === 'lossReveal' ||
    animation.type === 'lossPhase2Reveal'
  );
}

type GridCellProps = {
  ariaLabel: string;
  colIndex: number;
  disabled?: boolean;
  isCurrentRow: boolean;
  isFocused: boolean;
  isLossFlipToEmpty: boolean;
  isRestartFlipToEmpty: boolean;
  isRevealingRow: boolean;
  isWinningRow: boolean;
  letter: string;
  lossFlags: LossRowFlags;
  rowIndex: number;
  status: LetterStatus;
};

function getCellDelay(
  rowIndex: number,
  colIndex: number,
  shouldAnimate: boolean,
): number {
  if (!shouldAnimate) return 0;
  return (
    rowIndex * LOSS_FLIP_ROW_STAGGER_MS + colIndex * LOSS_FLIP_COL_STAGGER_MS
  );
}

function getCellAnimation(
  rowIndex: number,
  colIndex: number,
  isWinningRow: boolean,
  isRevealingRow: boolean,
  isLossFlipToEmpty: boolean,
  isRestartFlipToEmpty: boolean,
  lossFlags: LossRowFlags,
  isCurrentRow: boolean,
  letter: string,
  status: LetterStatus,
): CellAnimation {
  const isRevealCell = lossFlags.isLossRevealRow;
  const isPhase2SplitFlap = lossRowHasPhase2SplitFlap(lossFlags);
  const delay = getCellDelay(
    rowIndex,
    colIndex,
    isLossFlipToEmpty || isRestartFlipToEmpty || isPhase2SplitFlap,
  );

  // Play Again takes priority over any reveal still mounted on the board,
  // including the settled red answer row.
  if (isRestartFlipToEmpty) return { type: 'restartFlipToEmpty', delay };
  if (isWinningRow) return { type: 'winning', index: colIndex };
  // Enter reveal flips every evaluated tile in column order, left to right.
  if (isRevealingRow && status !== 'empty') {
    return { type: 'reveal', index: colIndex };
  }
  if (isLossFlipToEmpty) return { type: 'lossFlipToEmpty', delay };
  if (isRevealCell) return { type: 'losing', index: colIndex };
  if (isPhase2SplitFlap) return { type: 'lossPhase2Reveal', delay };
  // Typed guess letter — same `letterEnter` drum as `/test/click-clack-lab`.
  if (isCurrentRow && letter && letter !== PLACEHOLDER_CHAR) {
    return LETTER_ENTER_ANIMATION;
  }
  return { type: 'none' };
}

export default memo(function GridCell({
  ariaLabel,
  colIndex,
  disabled,
  isCurrentRow,
  isFocused,
  isLossFlipToEmpty,
  isRestartFlipToEmpty,
  isRevealingRow,
  isWinningRow,
  letter,
  lossFlags,
  rowIndex,
  status,
}: GridCellProps) {
  const isRevealCell = lossFlags.isLossRevealRow;
  const animation = getCellAnimation(
    rowIndex,
    colIndex,
    isWinningRow,
    isRevealingRow,
    isLossFlipToEmpty,
    isRestartFlipToEmpty,
    lossFlags,
    isCurrentRow,
    letter,
    status,
  );

  const cellIsPlaceholder = isCurrentRow && letter === PLACEHOLDER_CHAR;
  const displayLetter = cellIsPlaceholder ? PLACEHOLDER_DISPLAY : letter;
  const cellStatus = isRevealCell ? undefined : status;

  const drumPath = useMemo(() => {
    if (
      (animation.type === 'winning' || animation.type === 'losing') &&
      displayLetter
    ) {
      return getSplitFlapCountUpPath(displayLetter, WIN_COUNT_UP_STEPS);
    }
    if (animation.type !== 'letterEnter' || !displayLetter) return undefined;
    return getSplitFlapLetterEnterPath(displayLetter);
  }, [animation.type, displayLetter]);

  if (isSplitFlapAnimation(animation)) {
    const isCountUp =
      animation.type === 'winning' || animation.type === 'losing';
    return (
      <SplitFlapLetterBox
        // Remount on letter change; stable across letterEnter → status reveal.
        // Remount on count-up and on each loss phase so CSS flaps restart.
        key={
          animation.type === 'letterEnter' || animation.type === 'reveal'
            ? `typed-${displayLetter}`
            : isCountUp
              ? `${animation.type}-${displayLetter}`
              : animation.type
        }
        aria-label={ariaLabel}
        animation={animation}
        disabled={disabled}
        letter={displayLetter}
        status={cellStatus}
        drumPath={drumPath}
        drumStartChar={
          animation.type === 'letterEnter'
            ? ''
            : isCountUp
              ? getSplitFlapCountUpStartChar(displayLetter, WIN_COUNT_UP_STEPS)
              : undefined
        }
      >
        {displayLetter}
      </SplitFlapLetterBox>
    );
  }

  return (
    <LetterBox
      aria-label={ariaLabel}
      disabled={disabled}
      isFocused={isFocused}
      isPlaceholder={cellIsPlaceholder}
      role="img"
      status={cellStatus}
    >
      {displayLetter}
    </LetterBox>
  );
});
