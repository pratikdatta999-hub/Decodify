import { describe, expect, it } from 'vitest';
import { resolveTheme } from '@/config/theme';
import { sfx } from '@/core/sfx';
import { allLevels, getLevel, nextLevel, WORLDS } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { validateLevel } from '@/utils/validateLevel';

describe('Decodify upgraded features', () => {
  it('defines 2 worlds with 6 valid levels', () => {
    expect(WORLDS).toHaveLength(2);
    const levels = allLevels();
    expect(levels.length).toBeGreaterThanOrEqual(6);

    for (const lvl of levels) {
      const res = validateLevel(lvl, lvl.id);
      expect(res.errors).toEqual([]);
    }

    expect(nextLevel('1-3')?.id).toBe('2-1');
    expect(getLevel('2-3')?.theme).toBe('cyber');
  });

  it('resolves night and cyber themes with dark flag', () => {
    expect(resolveTheme('night').dark).toBe(true);
    expect(resolveTheme('cyber').dark).toBe(true);
    expect(resolveTheme('meadow').dark).toBeFalsy();
  });

  it('tracks lives, heal cap, and checkpoints in GameState', () => {
    gameState.startRun('1-1');
    expect(gameState.lives).toBe(3);
    expect(gameState.heal()).toBe(false);

    expect(gameState.loseLife()).toBe(true);
    expect(gameState.lives).toBe(2);
    expect(gameState.heal()).toBe(true);
    expect(gameState.lives).toBe(3);

    gameState.setCheckpoint(320, 400);
    expect(gameState.checkpoint).toEqual({ x: 320, y: 400 });

    gameState.startLevel('1-2');
    expect(gameState.checkpoint).toBeNull();
  });

  it('handles touch dash & clearTransient safely in Node', () => {
    input.clearTransient();
    expect(input.consumeDash()).toBe(false);

    input.setTouch('dash', true);
    expect(input.consumeDash()).toBe(true);
    expect(input.consumeDash()).toBe(false);
    input.setTouch('dash', false);
  });

  it('safely executes sfx calls in headless Node environment', () => {
    expect(() => sfx.play('jump')).not.toThrow();
    expect(() => sfx.play('dash')).not.toThrow();
    expect(() => sfx.startMusic()).not.toThrow();
    expect(() => sfx.stopMusic()).not.toThrow();
  });
});
