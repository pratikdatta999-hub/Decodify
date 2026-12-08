import { DEPTH } from '@/config/game';
import { TUNING } from '@/config/physics';
import { sfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { Player } from '@/entities/Player';
import type { GameScene } from '@/scenes/GameScene';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR CHARACTER LIVES HERE                                       │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * The hero sheet is 8 frames of 32×32 in this order:
 *
 *   0 idle | 1 2 3 4 run | 5 jump | 6 fall | 7 hurt
 *
 * To use your own art:
 *   1. draw/save a PNG with that exact layout (256×32)
 *   2. load it in PreloadScene:  this.load.spritesheet('my-hero', 'assets/hero.png', { frameWidth: 32, frameHeight: 32 })
 *   3. set `texture: 'my-hero'` below
 *
 * To change abilities, subclass Player and return it from `createPlayer`.
 * docs/EXTENDING.md walks through both.
 */
export interface PlayerSpec {
  texture: string;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
  };
  runFrameRate: number;
}

export const PLAYER_SPEC: PlayerSpec = {
  // TODO(workshop): change this to your own spritesheet key (challenge 4).
  texture: 'hero',
  body: { width: 16, height: 24, offsetX: 8, offsetY: 5 },
  anims: {
    idle: [0],
    run: [1, 2, 3, 4],
    jump: [5],
    fall: [6],
    hurt: [7],
  },
  runFrameRate: 12,
};

class DecoderHero extends Player {
  private airJumps = 1;

  override update(time: number, delta: number): void {
    if (this.body.blocked.down) this.airJumps = 1;
    super.update(time, delta);
  }

  override bounce(strength = TUNING.stompBounce): void {
    super.bounce(strength);
    this.airJumps = 1;
  }

  override springBounce(): void {
    super.springBounce();
    this.airJumps = 1;
  }

  protected override tryAirJump(): boolean {
    if (this.airJumps <= 0) return false;
    this.airJumps -= 1;
    this.body.setVelocityY(-TUNING.jumpVelocity * 0.88);
    sfx.play('doubleJump');

    const puff = this.scene.add.particles(this.x, this.y + 12, TEX.particle, {
      speed: { min: 40, max: 130 },
      angle: { min: 160, max: 380 },
      lifespan: 280,
      scale: { start: 0.85, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: 0x7ef2d0,
      emitting: false,
    });
    puff.setDepth(DEPTH.effects);
    puff.explode(8);
    this.scene.time.delayedCall(400, () => puff.destroy());

    return true;
  }
}

/** Swap this for your own subclass to change how the hero moves. */
export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new DecoderHero(scene, x, y, PLAYER_SPEC);
}
