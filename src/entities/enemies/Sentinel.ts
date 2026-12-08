import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Armored Sentinel: patrols ledges calmly, but locks onto the player and
 * surges forward when aligned horizontally!
 */
export class Sentinel extends Enemy {
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.sentinel, 0);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    this.speed = 60;
    this.points = 250;
    this.play('sentinel-run');
    scene.groups.enemies.add(this);
  }

  protected tick(): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    const scene = this.scene as GameScene;
    const player = scene.player;
    let currentSpeed = this.speed;

    if (player && !player.dead) {
      const dx = player.x - this.x;
      const dy = Math.abs(player.y - this.y);
      if (Math.abs(dx) < 220 && dy < 44) {
        this.dir = dx >= 0 ? 1 : -1;
        currentSpeed = 155;
        this.setTint(0xffccd5);
      } else {
        this.clearTint();
      }
    }

    if (scene.level) {
      const aheadX = this.x + this.dir * (this.body.halfWidth + 4);
      const footY = this.body.bottom + 4;
      if (!scene.level.isSolidAt(aheadX, footY)) {
        this.dir *= -1;
        currentSpeed = this.speed;
      }
    }

    this.setVelocityX(this.dir * currentSpeed);
    this.setFlipX(this.dir > 0);
  }
}
