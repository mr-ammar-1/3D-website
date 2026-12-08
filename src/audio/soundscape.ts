import { useSetup } from "@/store/setupStore";
import { useUi } from "@/store/uiStore";

/**
 * Procedural Web Audio synthesizer for Duskvora.
 * Generates PC fan hum, rain ambience, mechanical key clicks, power chimes,
 * and UI feedback without external audio files.
 */
class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private fanGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private started = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    if (!this.started) {
      this.setupGraph(this.ctx);
      this.started = true;
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish noise via Paul Kellet's refined filter.
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private setupGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = 0;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.78;
    master.connect(analyser);
    analyser.connect(ctx.destination);

    this.master = master;
    this.analyser = analyser;
    this.freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    const noise = this.createNoiseBuffer(ctx);

    // PC fan airflow loop.
    const fanSrc = ctx.createBufferSource();
    fanSrc.buffer = noise;
    fanSrc.loop = true;
    const fanFilter = ctx.createBiquadFilter();
    fanFilter.type = "lowpass";
    fanFilter.frequency.value = 340;
    fanFilter.Q.value = 0.7;
    const fanGain = ctx.createGain();
    fanGain.gain.value = 0;
    fanSrc.connect(fanFilter);
    fanFilter.connect(fanGain);
    fanGain.connect(master);
    fanSrc.start();
    this.fanGain = fanGain;

    // Rain patter loop.
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noise;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1450;
    rainFilter.Q.value = 0.45;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();
    this.rainGain = rainGain;

    // Subtle warm ambient pad (C3 + G3 + D4).
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 420;
    const padGain = ctx.createGain();
    padGain.gain.value = 0;
    padFilter.connect(padGain);
    padGain.connect(master);
    for (const freq of [130.81, 196.0, 293.66]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0.04;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
    }
    this.padGain = padGain;
  }

  /** Syncs continuous ambient gains to store state. Safe to call on state changes. */
  sync(): void {
    const { audioEnabled, audioVolume } = useUi.getState();
    const { power, weather, buildTier } = useSetup.getState().config;
    if (!audioEnabled) {
      if (this.ctx && this.master) {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.master || !this.fanGain || !this.rainGain || !this.padGain) return;

    const now = ctx.currentTime;
    const vol = (audioVolume / 100) * 0.75;
    this.master.gain.setTargetAtTime(vol, now, 0.12);

    const tierScale = buildTier === "flagship" ? 0.24 : buildTier === "creator" ? 0.18 : 0.13;
    this.fanGain.gain.setTargetAtTime(power ? tierScale : 0.01, now, 0.45);
    this.rainGain.gain.setTargetAtTime(weather === "rain" ? 0.26 : weather === "snow" ? 0.05 : 0, now, 0.5);
    this.padGain.gain.setTargetAtTime(power ? 0.35 : 0.1, now, 0.6);
  }

  playPower(on: boolean): void {
    if (!useUi.getState().audioEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;

    // Relay switch click.
    this.playKeyClick(on ? 1.0 : 0.78);

    // Chime notes.
    const notes = on ? [261.63, 329.63, 392.0, 523.25] : [392.0, 293.66, 196.0];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.0001, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.075, now + i * 0.075 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.075 + 0.42);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.45);
    });
  }

  playKeyClick(pitch = 1): void {
    if (!useUi.getState().audioEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const variance = pitch * (0.94 + Math.random() * 0.12);

    // Tactile body thock.
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(210 * variance, now);
    osc.frequency.exponentialRampToValueAtTime(72 * variance, now + 0.045);
    oscGain.gain.setValueAtTime(0.14, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(oscGain);
    oscGain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.06);

    // Crisp transient click.
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1800 * variance;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.11, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.master);
    src.start(now);
    src.stop(now + 0.03);
  }

  playUiTap(): void {
    if (!useUi.getState().audioEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /** Normalized 0..1 energy used by Reactive RGB and the Spectrum screen. */
  getEnergy(elapsedTime: number): number {
    if (useUi.getState().audioEnabled && this.analyser && this.freqBins) {
      this.analyser.getByteFrequencyData(this.freqBins);
      let sum = 0;
      for (let i = 0; i < 12; i++) sum += this.freqBins[i];
      const liveLevel = Math.min(1, sum / (12 * 140));
      if (liveLevel > 0.03) return liveLevel;
    }
    // Synthetic beat pulse when audio is muted so Reactive mode still looks dynamic.
    const beat = (elapsedTime * 2.15) % 1;
    const kick = Math.exp(-beat * 5.2);
    const shimmer = 0.22 + 0.16 * Math.sin(elapsedTime * 3.7);
    return Math.min(1, kick * 0.72 + shimmer);
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.master = null;
    this.fanGain = null;
    this.rainGain = null;
    this.padGain = null;
    this.analyser = null;
    this.freqBins = null;
    this.noiseBuffer = null;
    this.started = false;
  }
}

export const soundscape = new SoundscapeEngine();
