'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import FormControlLabel from '@mui/material/FormControlLabel';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { useEffect, useMemo, useState } from 'react';
import DefinitionButton from '@/components/DefinitionButton';
import GuessGrid from '@/components/GuessGrid';
import WinSnackbar, {
  IOS_STANDALONE_MIN_INSET_PX,
} from '@/components/WinSnackbar';
import { MAX_GUESSES, WIN_ANIMATION_DURATION_MS } from '@/constants';
import { getWinCongratulationsMessage } from '@/utils/winCongratulations';

const TEST_SOLUTION = 'CRANE';
const FILLER_GUESSES = ['WORDS', 'PLANT', 'STARE', 'CLOUD', 'MIGHT'] as const;
const DEFAULT_ATTEMPT_COUNT = 3;
const ATTEMPT_COUNTS = Array.from({ length: MAX_GUESSES }, (_, i) => i + 1);
const SNACKBAR_EXTRA_PX = 8;
const DYNAMIC_ISLAND_PREVIEW_HEIGHT_PX = 59;
const DEFAULT_SIMULATED_INSET_PX = IOS_STANDALONE_MIN_INSET_PX;

const PAGE_ROOT_SX = { position: 'relative', minHeight: '100dvh' } as const;
const DYNAMIC_ISLAND_PREVIEW_SX = {
  position: 'fixed',
  top: 0,
  left: '50%',
  transform: 'translateX(-50%)',
  width: 126,
  height: DYNAMIC_ISLAND_PREVIEW_HEIGHT_PX,
  borderRadius: '0 0 20px 20px',
  bgcolor: '#000',
  opacity: 0.92,
  zIndex: 1401,
  pointerEvents: 'none',
} as const;
const MAIN_SX = {
  mt: 4,
  textAlign: 'center',
  position: 'relative',
} as const;
const DESCRIPTION_SX = { mb: 2 } as const;
const CONTROLS_SX = {
  maxWidth: 420,
  mx: 'auto',
  mt: 3,
  px: 2,
  textAlign: 'left' as const,
};
const ATTEMPT_LABEL_SX = { mb: 1, textAlign: 'center' as const };
const ATTEMPT_ROW_SX = {
  flexDirection: 'row' as const,
  gap: 1,
  justifyContent: 'center',
  flexWrap: 'wrap' as const,
};
const ATTEMPT_BUTTON_SX = { minWidth: 40, px: 1 } as const;
const BUTTON_ROW_SX = {
  flexDirection: 'row' as const,
  gap: 1,
  justifyContent: 'center',
  flexWrap: 'wrap' as const,
  mt: 2,
  alignItems: 'center' as const,
};
const DEFINITION_ROW_SX = {
  flexDirection: 'row' as const,
  justifyContent: 'center',
  mt: 2,
} as const;
const SIMULATOR_SX = {
  maxWidth: 420,
  mx: 'auto',
  mt: 2,
  px: 2,
  py: 1.5,
  borderRadius: 1,
  bgcolor: 'action.hover',
  textAlign: 'left' as const,
} as const;
const SIMULATOR_TITLE_SX = { mb: 0.5 } as const;
const SIMULATOR_HINT_SX = { display: 'block', mb: 1.5 } as const;
const OFFSET_READOUT_SX = { mt: 1 } as const;
const IOS_SWITCH_SLOT_PROPS = {
  input: { 'aria-label': 'Simulate iOS PWA' },
} as const;

type PreviewFlags = {
  ios: boolean;
  snackbar: boolean;
};

function readPreviewFlags(): PreviewFlags {
  if (typeof window === 'undefined') {
    return { ios: false, snackbar: false };
  }

  const query = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#/, '');
  const hashFlags = new Set(hash.split(/[,&]/).filter(Boolean));

  return {
    ios: query.get('ios') === '1' || hashFlags.has('ios'),
    snackbar: query.get('snackbar') === '1' || hashFlags.has('snackbar'),
  };
}

type WinPreviewPhase =
  | 'ready'
  | 'replaying'
  | 'animating'
  | 'showSnackbar'
  | 'dismissed';

/**
 * Replayable harness for the win celebration (green reveal + count-up settle)
 * and the attempt-based congratulations snackbar.
 *
 * Visit `/test/win` — no database writes.
 * Quick preview: `https://localhost:3000/test/win#snackbar,ios`
 */
export default function TestWinPage() {
  const [attemptCount, setAttemptCount] = useState(DEFAULT_ATTEMPT_COUNT);
  const [phase, setPhase] = useState<WinPreviewPhase>('ready');
  const [simulateIosPwa, setSimulateIosPwa] = useState(false);
  const [simulatedInsetPx, setSimulatedInsetPx] = useState(
    DEFAULT_SIMULATED_INSET_PX,
  );

  useEffect(() => {
    const flags = readPreviewFlags();
    setSimulateIosPwa(flags.ios);
    if (flags.snackbar) setPhase('showSnackbar');
  }, []);

  useEffect(() => {
    if (phase === 'replaying') {
      // The setup board is now committed. Append the answer on the next
      // frame so GuessGrid sees a new submission, just like the first play.
      const frame = requestAnimationFrame(() => setPhase('animating'));
      return () => cancelAnimationFrame(frame);
    }
    if (phase !== 'animating') return;
    const timeoutId = setTimeout(() => {
      setPhase('showSnackbar');
    }, WIN_ANIMATION_DURATION_MS);
    return () => clearTimeout(timeoutId);
  }, [phase]);

  const selectAttemptCount = (nextCount: number) => {
    setAttemptCount(nextCount);
    setPhase('ready');
  };

  const gameOver = phase !== 'ready' && phase !== 'replaying';
  const guesses = useMemo(() => {
    const fillers = FILLER_GUESSES.slice(0, attemptCount - 1);
    return gameOver ? [...fillers, TEST_SOLUTION] : fillers;
  }, [attemptCount, gameOver]);
  const isPlaying = phase === 'animating' || phase === 'replaying';
  const snackbarMessage =
    phase === 'showSnackbar' ? getWinCongratulationsMessage(attemptCount) : '';
  const topPxOverride = simulateIosPwa
    ? simulatedInsetPx + SNACKBAR_EXTRA_PX
    : undefined;
  const resolvedTopPx = topPxOverride ?? SNACKBAR_EXTRA_PX;

  return (
    <Box sx={PAGE_ROOT_SX}>
      {simulateIosPwa ? (
        <Box aria-hidden sx={DYNAMIC_ISLAND_PREVIEW_SX} />
      ) : null}
      <Container component="main" id="main-content" sx={MAIN_SX}>
        <Typography variant="h5" component="h1" gutterBottom>
          Win animation
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={DESCRIPTION_SX}>
          Reveal to green, then each tile counts up and settles left to right.
          Use <strong>Show snackbar</strong> to preview the congratulations
          toast instantly. Toggle <strong>Simulate iOS PWA</strong> to show the
          Dynamic Island bar and safe-area offset. Use the book icon to open the
          local definition drawer for <strong>{TEST_SOLUTION}</strong>.
        </Typography>
        <GuessGrid
          currentGuess=""
          disabled
          gameOver={gameOver}
          guesses={guesses}
          isLost={false}
          shakeToken={0}
          solution={TEST_SOLUTION}
        />
        <Box sx={CONTROLS_SX}>
          <Typography variant="subtitle2" sx={ATTEMPT_LABEL_SX}>
            Guesses
          </Typography>
          <Stack sx={ATTEMPT_ROW_SX}>
            {ATTEMPT_COUNTS.map((count) => (
              <Button
                key={count}
                variant={attemptCount === count ? 'contained' : 'outlined'}
                sx={ATTEMPT_BUTTON_SX}
                onClick={() => selectAttemptCount(count)}
                disabled={isPlaying}
                aria-pressed={attemptCount === count}
                aria-label={`Win in ${count} ${count === 1 ? 'guess' : 'guesses'}`}
              >
                {count}
              </Button>
            ))}
          </Stack>
          <Stack sx={BUTTON_ROW_SX}>
            <Button
              variant="contained"
              onClick={() => setPhase('animating')}
              disabled={phase !== 'ready'}
            >
              Play win
            </Button>
            <Button variant="outlined" onClick={() => setPhase('showSnackbar')}>
              Show snackbar
            </Button>
            <Button
              variant="outlined"
              onClick={() => setPhase('replaying')}
              disabled={!gameOver || isPlaying}
            >
              Replay
            </Button>
          </Stack>
          <Stack sx={DEFINITION_ROW_SX}>
            <DefinitionButton visible word={TEST_SOLUTION} />
          </Stack>
        </Box>
        <Box sx={SIMULATOR_SX}>
          <Typography variant="subtitle2" sx={SIMULATOR_TITLE_SX}>
            Snackbar preview
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={SIMULATOR_HINT_SX}
          >
            Use HTTPS in dev:{' '}
            <code>https://localhost:3000/test/win#snackbar,ios</code>
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={simulateIosPwa}
                onChange={(_, checked) => setSimulateIosPwa(checked)}
                slotProps={IOS_SWITCH_SLOT_PROPS}
              />
            }
            label="Simulate iOS PWA"
          />
          {simulateIosPwa ? (
            <>
              <Typography id="safe-area-slider" gutterBottom>
                Safe area top: {simulatedInsetPx}px
              </Typography>
              <Slider
                aria-labelledby="safe-area-slider"
                value={simulatedInsetPx}
                min={0}
                max={80}
                step={1}
                onChange={(_, value) =>
                  setSimulatedInsetPx(
                    typeof value === 'number' ? value : value[0],
                  )
                }
              />
            </>
          ) : null}
          <Typography
            variant="caption"
            color="text.secondary"
            sx={OFFSET_READOUT_SX}
          >
            Snackbar top offset: {resolvedTopPx}px
            {snackbarMessage ? ` · showing “${snackbarMessage}”` : ''}
          </Typography>
        </Box>
      </Container>
      <WinSnackbar
        message={snackbarMessage}
        onClose={() =>
          setPhase((current) =>
            current === 'showSnackbar' ? 'dismissed' : current,
          )
        }
        simulateIosStandalone={simulateIosPwa}
        topPxOverride={topPxOverride}
      />
    </Box>
  );
}
