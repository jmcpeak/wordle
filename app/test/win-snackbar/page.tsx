'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useCallback, useState } from 'react';
import WinSnackbar from '@/components/WinSnackbar';
import { MAX_GUESSES } from '@/constants';
import { getWinCongratulationsMessage } from '@/utils/winCongratulations';

const ATTEMPT_COUNTS = Array.from({ length: MAX_GUESSES }, (_, i) => i + 1);

const PAGE_ROOT_SX = { position: 'relative', minHeight: '100dvh' } as const;
const MAIN_SX = {
  mt: 4,
  textAlign: 'center',
  position: 'relative',
} as const;
const DESCRIPTION_SX = { mb: 3 } as const;
const MESSAGE_ROW_SX = {
  flexDirection: 'row' as const,
  gap: 1,
  justifyContent: 'center',
  flexWrap: 'wrap' as const,
};
const ACTIONS_ROW_SX = {
  flexDirection: 'row' as const,
  gap: 1,
  justifyContent: 'center',
  mt: 2,
};
const STATUS_SX = { mt: 3, display: 'block' } as const;

export default function TestWinSnackbarPage() {
  const [message, setMessage] = useState(() => getWinCongratulationsMessage(4));

  const handleClose = useCallback(() => {
    setMessage('');
  }, []);

  return (
    <Box sx={PAGE_ROOT_SX}>
      <WinSnackbar message={message} onClose={handleClose} />

      <Container maxWidth="sm" sx={MAIN_SX}>
        <Typography variant="h5" component="h1" gutterBottom>
          Win snackbar preview
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={DESCRIPTION_SX}>
          Click any congratulations message to show the snackbar. Click the
          snackbar itself or wait 5 seconds to watch it slide out smoothly.
        </Typography>

        <Stack sx={MESSAGE_ROW_SX}>
          {ATTEMPT_COUNTS.map((count) => {
            const label = getWinCongratulationsMessage(count);
            return (
              <Button
                key={count}
                variant={message === label ? 'contained' : 'outlined'}
                size="small"
                onClick={() => setMessage(label)}
              >
                {label}
              </Button>
            );
          })}
        </Stack>

        <Stack sx={ACTIONS_ROW_SX}>
          <Button
            variant="outlined"
            size="small"
            disabled={!message}
            onClick={handleClose}
          >
            Dismiss
          </Button>
        </Stack>

        <Typography variant="caption" color="text.secondary" sx={STATUS_SX}>
          {message ? `Showing: ${message}` : 'Dismissed'}
        </Typography>
      </Container>
    </Box>
  );
}
