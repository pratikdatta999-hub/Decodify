import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score, checkpoint.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 */
class GameState {
  readonly maxLives = 3;
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  currentLevelId = '';
  /** Active mid-level checkpoint coordinates in world pixels, if reached. */
  checkpoint: { x: number; y: number } | null = null;
  /** Timestamp when the current level attempt began (performance.now()). */
  levelElapsedMs = 0;

  startRun(levelId: string): void {
    this.lives = this.maxLives;
    this.coins = 0;
    this.score = 0;
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters & checkpoint. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.checkpoint = null;
    this.levelElapsedMs = 0;
  }

  setCheckpoint(x: number, y: number): void {
    this.checkpoint = { x, y };
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Restore 1 life up to maxLives. Returns true if a life was restored. */
  heal(): boolean {
    if (this.lives >= this.maxLives) return false;
    this.lives += 1;
    bus.emit('lives:changed', { lives: this.lives });
    return true;
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  reset(): void {
    this.lives = this.maxLives;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.currentLevelId = '';
    this.checkpoint = null;
    this.levelElapsedMs = 0;
  }
}

export const gameState = new GameState();
