import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { sfx } from '@/core/sfx';
import { WORLDS, type World } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

/**
 * Level select. Lays out all worlds cleanly within the viewport, highlights
 * unlocked levels, and supports keyboard (arrows, 1-9, U, Enter) & mouse.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.cards = [];
    const theme = resolveTheme('night');
    createBackground(this, theme, GAME.WIDTH);

    this.add
      .text(GAME.WIDTH / 2, 42, 'Choose a Level', {
        fontFamily: GAME.FONT,
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME.WIDTH / 2, 80, 'Beat a level to unlock the next  ·  Press U to unlock all', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        color: '#b9c9dd',
      })
      .setOrigin(0.5);

    WORLDS.forEach((world, worldIndex) => {
      const headerY = 122 + worldIndex * 188;
      this.add
        .text(GAME.WIDTH / 2, headerY, `WORLD ${world.id}  ·  ${world.name.toUpperCase()}`, {
          fontFamily: GAME.MONO,
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#7ef2d0',
        })
        .setOrigin(0.5);

      world.levels.forEach((level, localIndex) => {
        this.createCard(world, level, localIndex, headerY + 86);
      });
    });

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 24,
        '← → ↑ ↓  select      ENTER  play      1-9  quick play      U  unlock all      ESC  back',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#dbe7ff' },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-UP', () => this.move(-3));
    this.input.keyboard?.on('keydown-DOWN', () => this.move(3));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      sfx.play('select');
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private createCard(world: World, level: LevelDef, localIndex: number, y: number): void {
    const unlocked = save.isUnlocked(level.id);
    const width = 240;
    const height = 132;
    const gap = 28;
    const total = world.levels.length * width + (world.levels.length - 1) * gap;
    const x = GAME.WIDTH / 2 - total / 2 + width / 2 + localIndex * (width + gap);

    const frame = this.add.rectangle(0, 0, width, height, 0x16202e, 0.92).setOrigin(0.5);
    frame.setStrokeStyle(2, 0xffffff, 0.2);

    const themeAccent = resolveTheme(level.theme).accent;
    const stripe = this.add.rectangle(0, -height / 2 + 3, width - 4, 4, themeAccent, unlocked ? 0.9 : 0.25);

    const number = this.add
      .text(-width / 2 + 12, -height / 2 + 12, level.id, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#9fb4cc',
      })
      .setOrigin(0, 0);

    const themeTag = this.add
      .text(width / 2 - 12, -height / 2 + 12, (level.theme ?? 'meadow').toUpperCase(), {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#7d8ea6',
      })
      .setOrigin(1, 0);

    const name = this.add
      .text(0, -14, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        fontStyle: 'bold',
        color: unlocked ? '#ffffff' : '#7d8ea6',
        align: 'center',
        wordWrap: { width: width - 26 },
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const stats = this.add
      .text(0, 22, best ? `best  ${best.coins} coins · ${best.score} pts` : 'not played yet', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#b9c9dd',
        align: 'center',
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, height / 2 - 20, unlocked ? 'PLAY ▶' : 'LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        fontStyle: 'bold',
        color: unlocked ? '#7ef2d0' : '#c98a8a',
      })
      .setOrigin(0.5);

    const container = this.add.container(x, y, [frame, stripe, number, themeTag, name, stats, badge]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, container, frame, locked: !unlocked });
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(active ? 3 : 2, active ? 0xffd166 : 0xffffff, active ? 0.95 : 0.2);
      card.frame.setFillStyle(active ? 0x1f2d40 : 0x16202e, 0.94);
    });
  }

  private move(delta: number): void {
    sfx.play('select');
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      sfx.play('hurt');
      this.cameras.main.shake(120, 0.004);
      return;
    }

    sfx.play('select');
    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
