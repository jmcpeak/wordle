import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import TestPageList from '@/test/TestPageList';

export const metadata: Metadata = {
  title: 'Test pages - Wordle Clone',
  description: 'Index of manual test and preview pages.',
};

const MAIN_SX = { py: 6 } as const;

export default function TestIndexPage() {
  return (
    <Container component="main" id="main-content" maxWidth="md" sx={MAIN_SX}>
      <Typography variant="h4" component="h1" gutterBottom>
        Test pages
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Manual previews for animations and UI states. None of these affect real
        game data.
      </Typography>
      <nav aria-label="Manual previews">
        <TestPageList />
      </nav>
    </Container>
  );
}
