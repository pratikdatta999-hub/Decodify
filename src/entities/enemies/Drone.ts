import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Hovering Cyber-Drone: ignores gravity, patrols horizontally with a smooth
 * sine-wave bob, and reverses at walls or after flying its patrol span.
 */
export class Drone extends Enemy {
  private dir = -1;
  private homeX: number;
  private homeY: number;
  private patrolRange: number;
  private phase = Math.random() * Math.PI * 2;

  constructor(scene: GameScene, x: number, y: number, rangePx = 140) {
    super(scene, x, y, TEX.drone, 0);
    this.homeX = x;
    this.homeY = y;
    this.patrolRange = rangePx;
    this.speed = 78;
    this.points = 200;

    this.body.setSize(22, 20);
    this.body.setOffset(5, 6);
    this.play('drone-fly');
    scene.groups.enemies.add(this);
    // Configure gravity AFTER adding to physics group so group defaults don't re-enable it.
    this.body.setAllowGravity(false);
  }

  protected tick(time: number): void {
    if (this.body.blocked.left || this.x < this.homeX - this.patrolRange) this.dir = 1;
    if (this.body.blocked.right || this.x > this.homeX + this.patrolRange) this.dir = -1;

    this.setVelocityX(this.dir * this.speed);
    const targetY = this.homeY + Math.sin(time * 0.004 + this.phase) * 14;
    this.setVelocityY((targetY - this.y) * 6);
    this.setFlipX(this.dir > 0);
  }
}
