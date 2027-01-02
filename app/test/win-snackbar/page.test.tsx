import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TestWinSnackbarPage from '@/test/win-snackbar/page';
import { renderWithTheme } from '@/testUtils/renderWithTheme';

describe('TestWinSnackbarPage', () => {
  it('shows a win snackbar and lets the user trigger and dismiss messages', () => {
    renderWithTheme(<TestWinSnackbarPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Win snackbar preview' }),
    ).toBeTruthy();
    expect(screen.getByText('Showing: Splendid!')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Phew!' }));
    expect(screen.getByText('Showing: Phew!')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.getByText('Dismissed')).toBeTruthy();
  });
});
