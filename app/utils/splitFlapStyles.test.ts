import { describe, expect, it } from 'vitest';
import {
  getRevealFlipDelayMs,
  REVEAL_STATUS_FLIP_DURATION_MS,
} from '@/constants';
import { darkTheme, lightTheme } from '@/themes';
import {
  getDrumStepFaces,
  getSplitFlapAnimations,
  getSplitFlapFaces,
} from '@/utils/splitFlapStyles';

describe('getDrumStepFaces', () => {
  it('keeps evaluated blank-start faces opaque', () => {
    const faces = getDrumStepFaces(darkTheme, 'correct', '', 'A');

    expect(faces.startBackground).toBe(darkTheme.palette.game.correct);
    expect(faces.endBackground).toBe(darkTheme.palette.game.correct);
    expect(faces.startBorderColor).toBe(darkTheme.palette.game.correct);
    expect(faces.endBorderColor).toBe(darkTheme.palette.game.correct);
    expect(faces.startText).toBe(darkTheme.palette.common.white);
    expect(faces.endText).toBe(darkTheme.palette.common.white);
    expect(faces.fromBlank).toBe(false);
  });

  it('keeps unevaluated blank-start faces transparent', () => {
    const faces = getDrumStepFaces(darkTheme, 'empty', '', 'A');

    expect(faces.startBackground).toBe('transparent');
    expect(faces.startText).toBe('transparent');
    expect(faces.endBackground).toBe('transparent');
    expect(faces.endText).toBe(darkTheme.palette.text.primary);
    expect(faces.fromBlank).toBe(true);
  });

  it('clears evaluated tiles to transparent when landing on blank', () => {
    const faces = getDrumStepFaces(darkTheme, 'correct', 'P', '');

    expect(faces.startBackground).toBe(darkTheme.palette.game.correct);
    expect(faces.endBackground).toBe('transparent');
    expect(faces.startBorderColor).toBe(darkTheme.palette.game.correct);
    expect(faces.endBorderColor).toBe(darkTheme.palette.grey[300]);
    expect(faces.endText).toBe('transparent');
  });
});

describe('getSplitFlapAnimations', () => {
  it('reuses a stable new-top animation name across face colors', () => {
    const green = getDrumStepFaces(darkTheme, 'correct', 'C', 'C');
    const typed = getDrumStepFaces(darkTheme, 'empty', '', 'C', 0, {
      solidUnevaluated: true,
    });
    const colorChangeFaces = {
      ...green,
      startBackground: typed.startBackground,
      colorChange: true,
    };

    const first = getSplitFlapAnimations(colorChangeFaces);
    const second = getSplitFlapAnimations({
      ...colorChangeFaces,
      endBackground: darkTheme.palette.game.present,
      endBorderColor: darkTheme.palette.game.present,
    });

    expect(first.newTopAnimation).not.toBe('none');
    expect(first.newTopAnimation).toBe(second.newTopAnimation);
    expect(first.edgeAnimation).toBe(second.edgeAnimation);
    expect(first.edgeAnimation).not.toBe('none');
  });

  it('does not recolor the frame unless the face is a status color change', () => {
    const typed = getDrumStepFaces(darkTheme, 'empty', '', 'C', 0, {
      solidUnevaluated: true,
    });

    expect(getSplitFlapAnimations(typed).edgeAnimation).toBe('none');
  });
});

describe('reveal faces', () => {
  it('keeps the light-mode typed frame only as the start of the color swap', () => {
    const faces = getSplitFlapFaces(
      { type: 'reveal', index: 1 },
      lightTheme,
      'present',
    );

    if (!faces) throw new Error('Expected reveal faces');
    expect(faces.colorChange).toBe(true);
    expect(faces.startBackground).toBe(lightTheme.palette.common.white);
    expect(faces.startBorderColor).toBe(lightTheme.palette.grey[300]);
    expect(faces.endBorderColor).toBe(lightTheme.palette.game.present);
    expect(faces.endBackground).toBe(lightTheme.palette.game.present);
    expect(faces.endText).toBe(lightTheme.palette.common.white);
    expect(faces.delayMs).toBe(getRevealFlipDelayMs(1));

    const animations = getSplitFlapAnimations(
      faces,
      REVEAL_STATUS_FLIP_DURATION_MS,
    );
    expect(animations.edgeAnimation).toContain(
      `${REVEAL_STATUS_FLIP_DURATION_MS}ms`,
    );
    expect(animations.animationDelay).toBe(`${getRevealFlipDelayMs(1)}ms`);
  });
});
