/**
 * Format a raw ISO commit timestamp for display.
 *
 * Without `timeZone`, the viewer's local timezone is used. Pass an explicit
 * IANA zone (as the tests do) to pin the result regardless of where the
 * code runs. Unparseable input is returned unchanged.
 */
export function formatBuildDate(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  });
}
