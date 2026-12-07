/**
 * Procedural Web Audio spatial synthesizer.
 * Muted by default, never autoplays, and activates solely on user toggle.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    if (!this.enabled) {
      this.enable();
    } else {
      this.disable();
    }
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private enable(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (!this.masterGain) {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);
      this.masterGain = master;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, ctx.currentTime);
      filter.Q.setValueAtTime(1.2, ctx.currentTime);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.11, ctx.currentTime);
      filter.connect(droneGain);
      droneGain.connect(master);
      this.droneGain = droneGain;

      // Subtle obsidian space harmonic interval (A1 + E2)
      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.setValueAtTime(55, ctx.currentTime);

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(82.41, ctx.currentTime);

      const oscBGain = ctx.createGain();
      oscBGain.gain.setValueAtTime(0.35, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime);

      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(65, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      oscA.connect(filter);
      oscB.connect(oscBGain);
      oscBGain.connect(filter);

      oscA.start();
      oscB.start();
      lfo.start();

      this.oscA = oscA;
      this.oscB = oscB;
      this.lfo = lfo;
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.28, now, 0.25);
    this.enabled = true;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.enabled) this.playSelect();
      });
    } else {
      this.playSelect();
    }
  }

  private disable(): void {
    this.enabled = false;
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    window.setTimeout(() => {
      if (!this.enabled && ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
    }, 260);
  }

  public playHover(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    this.triggerTone(520, 0.04, 0.045, 'sine');
  }

  public playSelect(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    this.triggerTone(392, 0.075, 0.09, 'triangle');
    setTimeout(() => {
      if (this.enabled) this.triggerTone(587.33, 0.055, 0.11, 'sine');
    }, 55);
  }

  public playZoneShift(zoneIndex: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const scale = [220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33];
    const freq = scale[zoneIndex % scale.length];
    this.triggerTone(freq, 0.05, 0.16, 'sine');
  }

  private triggerTone(
    freq: number,
    peakGain: number,
    durationSec: number,
    type: OscillatorType
  ): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.onended = () => {
      osc.disconnect();
    };
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public dispose(): void {
    this.enabled = false;
    try {
      this.oscA?.stop();
      this.oscB?.stop();
      this.lfo?.stop();
      this.droneGain?.disconnect();
      this.masterGain?.disconnect();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close();
      }
    } catch {
      // Ignore cleanup errors on already-closed AudioContext
    }
    this.masterGain = null;
    this.droneGain = null;
    this.oscA = null;
    this.oscB = null;
    this.lfo = null;
    this.ctx = null;
  }
}

export const ambientAudio = new AmbientAudioEngine();
