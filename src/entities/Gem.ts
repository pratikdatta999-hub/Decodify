import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import type { GameScene } from '@/scenes/GameScene';

/**
 * High-value Decryption Shard collectible (+50 pts total).
 */
export class Gem extends Coin {
  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y);
    this.setTexture(TEX.gem);
    this.bonusScore = 40;
    this.isGem = true;
  }
}
