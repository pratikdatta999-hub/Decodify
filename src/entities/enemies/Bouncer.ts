import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Volt-Slime Bouncer: hops rhythmically toward walls and reverses on impact.
 */
export class Bouncer extends Enemy {
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.bouncer, 0);
    this.body.setSize(24, 24);
    this.body.setOffset(4, 8);
    this.speed = 64;
    this.points = 150;
    this.play('bouncer-hop');
    scene.groups.enemies.add(this);
  }

  protected tick(): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    this.setVelocityX(this.dir * this.speed);
    if (this.body.blocked.down) {
      this.setVelocityY(-340);
    }
    this.setFlipX(this.dir > 0);
  }
}
