import { registerEntity } from '@/core/Registry';
import { Checkpoint } from '@/entities/Checkpoint';
import { Coin } from '@/entities/Coin';
import { Gem } from '@/entities/Gem';
import { Goal } from '@/entities/Goal';
import { Heart } from '@/entities/Heart';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Bouncer } from '@/entities/enemies/Bouncer';
import { Drone } from '@/entities/enemies/Drone';
import { Sentinel } from '@/entities/enemies/Sentinel';
import { Walker } from '@/entities/enemies/Walker';

/* ------------------------------------------------------------ built-ins */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity('gem', (scene, spec) => new Gem(scene, spec.x, spec.y));

registerEntity('heart', (scene, spec) => new Heart(scene, spec.x, spec.y));

registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('enemy.bouncer', (scene, spec) => new Bouncer(scene, spec.x, spec.y));

registerEntity('enemy.drone', (scene, spec) =>
  new Drone(scene, spec.x, spec.y, typeof spec.range === 'number' ? spec.range : 140),
);

registerEntity('enemy.sentinel', (scene, spec) => new Sentinel(scene, spec.x, spec.y));

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

registerEntity('npc.keeper', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/* ----------------------------------------------------- Decodify cast ___ */

registerEntity('npc.nova', (scene, spec) =>
  new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Nova'),
    lines:
      Array.isArray(spec.lines) && spec.lines.length > 0
        ? spec.lines.map(String)
        : [
            'Double-tap JUMP in mid-air to reach higher ledges.',
            'Press SHIFT or X to phase-dash across wide gaps!',
          ],
  }).setTint(0x7ef2d0),
);

registerEntity('npc.tinker', (scene, spec) =>
  new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Tinker'),
    lines:
      Array.isArray(spec.lines) && spec.lines.length > 0
        ? spec.lines.map(String)
        : [
            'Chain stomps without landing for a combo multiplier!',
            'Checkpoints save your spot if you take a tumble.',
          ],
  }).setTint(0xffc48a),
);

registerEntity('npc.cipher', (scene, spec) =>
  new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Cipher'),
    lines:
      Array.isArray(spec.lines) && spec.lines.length > 0
        ? spec.lines.map(String)
        : [
            'The Sentinels lock on when you get close.',
            'Dash right past them or stomp from above!',
          ],
  }).setTint(0xd8b4fe),
);
