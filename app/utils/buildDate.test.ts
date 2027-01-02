import { describe, expect, it } from 'vitest';
import { formatBuildDate } from '@/utils/buildDate';

// 8:34 PM CST on Jan 1 in Chicago is 2:34 AM UTC on Jan 2.
const ISO = '2027-01-01T20:34:37-06:00';

describe('formatBuildDate', () => {
  it('formats in the requested timezone', () => {
    expect(formatBuildDate(ISO, 'America/Chicago')).toBe('Jan 1, 2027');
    expect(formatBuildDate(ISO, 'UTC')).toBe('Jan 2, 2027');
  });

  it('returns unparseable input unchanged', () => {
    expect(formatBuildDate('not-a-date')).toBe('not-a-date');
    expect(formatBuildDate('')).toBe('');
  });
});
