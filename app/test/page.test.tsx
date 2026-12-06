import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TestIndexPage from '@/test/page';
import { TEST_PAGES } from '@/test/testPages';
import { renderWithTheme } from '@/testUtils/renderWithTheme';

describe('TestIndexPage', () => {
  it('links to each preview with a distinct accessible name and description', () => {
    renderWithTheme(<TestIndexPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Test pages' }),
    ).toBeTruthy();
    for (const { href, title, description } of TEST_PAGES) {
      const link = screen.getByRole('link', { name: title, description });
      expect(link.getAttribute('href')).toBe(href);
    }
  });

  it('lists every preview route and does not link to missing pages', () => {
    const routeDir = join(process.cwd(), 'app/test');
    const routes = readdirSync(routeDir, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() &&
          existsSync(join(routeDir, entry.name, 'page.tsx')),
      )
      .map((entry) => `/test/${entry.name}`);

    expect(TEST_PAGES.map(({ href }) => href).sort()).toEqual(routes.sort());
  });
});
