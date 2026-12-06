'use client';

import { Container, Stack } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import DefinitionButton from '@/components/DefinitionButton';
import GameTitle from '@/components/GameTitle';
import GuessGrid from '@/components/GuessGrid';
import Keyboard from '@/components/Keyboard';
import PlayAgainButton from '@/components/PlayAgainButton';
import { GAME_STATE } from '@/constants';
import { useDeferredLetterStatuses } from '@/hooks/useDeferredLetterStatuses';
import { useGameRestartFlow } from '@/hooks/useGameRestartFlow';
import { rebuildLetterStatuses } from '@/utils/gameLogic';

const TEST_SOLUTION = 'CRANE';
const PREVIOUS_GUESSES = ['WORDS', 'PLANT', 'STARE', 'CRATE', 'CLOUD'];
const LOSING_GUESSES = [...PREVIOUS_GUESSES, 'BRAVE'];
const PREVIOUS_STATUSES = rebuildLetterStatuses(
  PREVIOUS_GUESSES,
  TEST_SOLUTION,
);
const LOSING_STATUSES = rebuildLetterStatuses(LOSING_GUESSES, TEST_SOLUTION);
const NOOP = () => {};

const MAIN_SX = { mt: 4, textAlign: 'center' } as const;

const ACTION_STACK_SX = {
  alignItems: 'center',
  justifyContent: 'center',
} as const;

function LossPreview({ onReplay }: { onReplay: () => void }) {
  const [isLost, setIsLost] = useState(false);
  const guesses = isLost ? LOSING_GUESSES : PREVIOUS_GUESSES;
  const displayedLetterStatuses = useDeferredLetterStatuses(
    isLost ? LOSING_STATUSES : PREVIOUS_STATUSES,
    guesses,
    TEST_SOLUTION,
  );
  const { restartPhase, startRestartExit, markRestarting } = useGameRestartFlow(
    {
      gameState: isLost ? GAME_STATE.LOST : GAME_STATE.PLAYING,
      onRestart: onReplay,
    },
  );
  const showEndActions = restartPhase === 'showButton';

  // Commit the starting board first so the final guess enters through the
  // same reveal transition as it does in the game.
  useEffect(() => {
    setIsLost(true);
  }, []);

  return (
    <>
      <GuessGrid
        currentGuess=""
        gameOver={isLost}
        guesses={guesses}
        isLost={isLost}
        isRestarting={restartPhase === 'restarting'}
        shakeToken={0}
        solution={TEST_SOLUTION}
      />
      <Stack direction="row" spacing={1.5} sx={ACTION_STACK_SX}>
        <PlayAgainButton
          visible={showEndActions}
          onClick={startRestartExit}
          onExited={markRestarting}
        />
        <DefinitionButton visible={showEndActions} word={TEST_SOLUTION} />
      </Stack>
      <Keyboard
        disabled
        visuallyDisabled={restartPhase !== 'idle'}
        letterStatuses={displayedLetterStatuses}
        onKeyPress={NOOP}
      />
    </>
  );
}

export default function TestLosePage() {
  const [replayKey, setReplayKey] = useState(0);
  const replay = useCallback(() => setReplayKey((key) => key + 1), []);

  return (
    <Container component="main" id="main-content" sx={MAIN_SX}>
      <GameTitle />
      <LossPreview key={replayKey} onReplay={replay} />
    </Container>
  );
}
