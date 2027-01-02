type TestPageEntry = {
  href: `/test/${string}`;
  title: string;
  description: string;
};

export const TEST_PAGES = [
  {
    href: '/test/win',
    title: 'Win',
    description:
      'Win animation with a configurable number of attempts: green reveal, count-up and settle. Preview the congratulations snackbar, simulate the iOS PWA Dynamic Island inset, and open the definition drawer.',
  },
  {
    href: '/test/win-snackbar',
    title: 'Win snackbar',
    description:
      'Preview all win congratulations snackbar messages, click-to-dismiss, auto-hide timing, and smooth slide-out animation.',
  },
  {
    href: '/test/lose',
    title: 'Lose',
    description:
      'Reveal the final incorrect guess, clear the board, then reveal the answer. Play Again clears the board and replays the loss.',
  },
  {
    href: '/test/click-clack',
    title: 'Click-clack (Play Again)',
    description:
      'Split-flap board clear triggered by Play Again. Each tile takes a random 2–4 hop path to blank, and the board resets so you can run it repeatedly.',
  },
  {
    href: '/test/random-clear',
    title: 'Random clear',
    description:
      'Play Again random clear on a full board plus a single-tile demo that shows the exact hop path (e.g. D → R → clear) for any chosen letter.',
  },
  {
    href: '/test/click-clack-lab',
    title: 'Click-clack lab',
    description:
      'Single large split-flap tile playground: pick letters to flap in, loop clear, and adjust flip speed from slow to fast, with the enter and clear paths displayed.',
  },
] as const satisfies readonly TestPageEntry[];
