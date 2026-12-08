import { bus } from '@/core/EventBus';

const MUTE_KEY = 'decodify.muted.v1';

export type SfxKind =
  | 'jump'
  | 'doubleJump'
  | 'dash'
  | 'coin'
  | 'gem'
  | 'heart'
  | 'stomp'
  | 'spring'
  | 'hurt'
  | 'checkpoint'
  | 'complete'
  | 'gameover'
  | 'select';

/**
 * Zero-dependency Web Audio synthesizer for Decodify.
 *
 * Generates crisp retro-cyber sound effects and an optional ambient synth
 * pulse loop without needing external audio files (so missing files never
 * crash or 404, and audio works offline out of the box).
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;

  constructor() {
    try {
      if (typeof localStorage !== 'undefined') {
        this.muted = localStorage.getItem(MUTE_KEY) === '1';
      }
    } catch {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
      }
    } catch {
      // ignore
    }
    if (this.muted) {
      this.stopMusic();
    }
    bus.emit('audio:muted', { muted: this.muted });
    return this.muted;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    gain = 0.08,
    delay = 0,
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  play(kind: SfxKind): void {
    this.unlock();
    if (this.muted) return;

    switch (kind) {
      case 'jump':
        this.tone(240, 520, 0.11, 'square', 0.06);
        break;
      case 'doubleJump':
        this.tone(360, 740, 0.12, 'triangle', 0.08);
        break;
      case 'dash':
        this.tone(520, 140, 0.12, 'sawtooth', 0.06);
        break;
      case 'coin':
        this.tone(880, 880, 0.06, 'square', 0.05);
        this.tone(1320, 1320, 0.1, 'square', 0.05, 0.055);
        break;
      case 'gem':
        this.tone(660, 660, 0.06, 'triangle', 0.08);
        this.tone(990, 990, 0.06, 'triangle', 0.08, 0.05);
        this.tone(1480, 1480, 0.14, 'triangle', 0.08, 0.1);
        break;
      case 'heart':
        this.tone(523, 659, 0.08, 'sine', 0.09);
        this.tone(784, 1046, 0.14, 'sine', 0.09, 0.08);
        break;
      case 'stomp':
        this.tone(220, 85, 0.11, 'sawtooth', 0.08);
        this.tone(420, 620, 0.08, 'square', 0.05, 0.03);
        break;
      case 'spring':
        this.tone(260, 880, 0.18, 'triangle', 0.08);
        break;
      case 'hurt':
        this.tone(200, 70, 0.18, 'sawtooth', 0.09);
        break;
      case 'checkpoint':
        this.tone(523, 523, 0.07, 'triangle', 0.07);
        this.tone(659, 659, 0.07, 'triangle', 0.07, 0.07);
        this.tone(784, 1046, 0.15, 'triangle', 0.08, 0.14);
        break;
      case 'complete':
        [523, 659, 784, 1046].forEach((f, i) => {
          this.tone(f, f, 0.14, 'triangle', 0.08, i * 0.09);
        });
        break;
      case 'gameover':
        [392, 349, 311, 261].forEach((f, i) => {
          this.tone(f, f * 0.96, 0.18, 'sawtooth', 0.06, i * 0.12);
        });
        break;
      case 'select':
        this.tone(620, 740, 0.05, 'triangle', 0.05);
        break;
    }
  }

  startMusic(): void {
    if (typeof window === 'undefined' || this.muted || this.musicTimer) return;
    this.unlock();

    // Subtle, catchy cyber-chiptune arpeggio (A minor pentatonic)
    const bass = [110, 110, 130.8, 146.8, 164.8, 146.8, 130.8, 98];
    const arp = [440, 523.25, 659.25, 523.25, 440, 587.33, 659.25, 783.99];

    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const step = this.musicStep % 8;
      if (step % 2 === 0) {
        this.tone(bass[step], bass[step], 0.18, 'triangle', 0.025);
      }
      this.tone(arp[step], arp[step], 0.09, 'sine', 0.018);
      this.musicStep += 1;
    }, 210);
  }

  stopMusic(): void {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sfx = new SoundEngine();
