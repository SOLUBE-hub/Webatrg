class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public playMatchStrike(): void {
    this.playRealisticMatch(1, false);
  }

  public playMatchStrikeEscalated(level: 1 | 2 | 3 | 4): void {
    this.playRealisticMatch(level, true);
  }

  public playMatchBoxSlide(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.005;

    // 1. Cardboard sleeve friction slide (0 -> 170ms)
    this.scheduleFilteredNoise(ctx, {
      startTime: now,
      duration: 0.17,
      filterType: 'bandpass',
      freqStart: 720,
      freqEnd: 1180,
      q: 1.4,
      peakGain: 0.14,
      attack: 0.025,
      shape: 'slide',
    });

    // 2. Subtle wooden matchstick rattle inside box
    this.playWoodTap(ctx, now + 0.045, 520, 0.06);
    this.playWoodTap(ctx, now + 0.105, 640, 0.045);

    // 3. Dry micro-spark tick at the end of the slide
    this.scheduleFilteredNoise(ctx, {
      startTime: now + 0.13,
      duration: 0.06,
      filterType: 'bandpass',
      freqStart: 3200,
      freqEnd: 4600,
      q: 2.2,
      peakGain: 0.09,
      attack: 0.004,
      shape: 'scrape',
    });
  }

  public playMatchExtinguish(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.005;

    // Crisp air puff blowing out the match ("フッ")
    this.scheduleFilteredNoise(ctx, {
      startTime: now,
      duration: 0.24,
      filterType: 'bandpass',
      freqStart: 1500,
      freqEnd: 260,
      q: 1.3,
      peakGain: 0.24,
      attack: 0.014,
      shape: 'puff',
    });

    // Faint cooling ember sizzle
    this.scheduleCrackle(ctx, now + 0.08, 0.26, 8, 0.055, 2900);
  }

  private playRealisticMatch(level: 1 | 2 | 3 | 4, escalated: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.005;

    // Layer 1: Wooden stick impact tap against the striker strip
    this.playWoodTap(ctx, now, 420 - level * 20, 0.095);

    // Layer 2: Rough striker sandpaper friction ("ザッ / シュッ")
    const scrapeDuration = level === 2 ? 0.19 : level === 3 ? 0.125 : 0.15;
    const scrapeStartFreq = level === 3 ? 2900 : level === 4 ? 2150 : 2450;
    const scrapeEndFreq = level === 3 ? 5200 : level === 4 ? 4600 : 4200;

    this.scheduleFilteredNoise(ctx, {
      startTime: now + 0.008,
      duration: scrapeDuration,
      filterType: 'bandpass',
      freqStart: scrapeStartFreq,
      freqEnd: scrapeEndFreq,
      q: 1.9,
      peakGain: 0.26,
      attack: 0.012,
      shape: level === 2 ? 'doubleScrape' : 'scrape',
    });

    // High crisp grit presence on striker
    this.scheduleFilteredNoise(ctx, {
      startTime: now + 0.012,
      duration: scrapeDuration * 0.85,
      filterType: 'highpass',
      freqStart: 4200,
      freqEnd: 5600,
      q: 0.8,
      peakGain: 0.11,
      attack: 0.01,
      shape: 'scrape',
    });

    // Layer 3: Sulfur head ignition whoosh ("ボッ")
    const igniteTime = now + (level === 2 ? 0.145 : level === 3 ? 0.095 : 0.115);

    this.scheduleFilteredNoise(ctx, {
      startTime: igniteTime,
      duration: level === 4 ? 0.22 : 0.3,
      filterType: 'lowpass',
      freqStart: 980,
      freqEnd: 210,
      q: 1.5,
      peakGain: 0.34,
      attack: 0.014,
      shape: 'puff',
    });

    // Low air-pressure thump of flame ignition
    this.playPitchDrop(ctx, igniteTime, 142, 46, 0.11, 'sine', 0.16);

    // Layer 4: Flame sustain roar & organic wood/sulfur crackle ("パチパチ")
    if (level < 4 || !escalated) {
      this.scheduleFilteredNoise(ctx, {
        startTime: igniteTime + 0.04,
        duration: 0.72,
        filterType: 'bandpass',
        freqStart: 440,
        freqEnd: 310,
        q: 0.9,
        peakGain: 0.065,
        attack: 0.06,
        shape: 'sustain',
      });

      this.scheduleCrackle(
        ctx,
        igniteTime + 0.05,
        0.78,
        level === 1 ? 18 : level === 2 ? 22 : 26,
        0.15,
        level === 3 ? 3600 : 3000,
      );
    }

    if (!escalated) return;

    // Layer 5: Subtle escalating environmental incongruity (never musical chimes)
    if (level === 2) {
      // Faint hollow metallic resonance under the warm flame
      this.playTone(311.13, 0.65, 'sine', 0.014, igniteTime + 0.12);
    } else if (level === 3) {
      // Brief clinical lamp buzz + sharp glass clicks bleeding into the crackle
      this.playTone(120, 0.55, 'sawtooth', 0.016, igniteTime + 0.08);
      this.playWoodTap(ctx, igniteTime + 0.34, 1850, 0.035);
      this.playWoodTap(ctx, igniteTime + 0.48, 2120, 0.025);
    } else if (level === 4) {
      // Brief flare then cold draft extinguishes the final match + low sub-drop
      this.scheduleCrackle(ctx, igniteTime + 0.03, 0.22, 10, 0.11, 3200);
      this.scheduleFilteredNoise(ctx, {
        startTime: igniteTime + 0.2,
        duration: 0.34,
        filterType: 'bandpass',
        freqStart: 1650,
        freqEnd: 240,
        q: 1.4,
        peakGain: 0.22,
        attack: 0.018,
        shape: 'puff',
      });
      this.playPitchDrop(ctx, igniteTime + 0.22, 92, 42, 0.72, 'sine', 0.055);
    }
  }

  private playWoodTap(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    volume: number,
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.42), startTime + 0.028);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.032);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.035);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private playPitchDrop(
    ctx: AudioContext,
    startTime: number,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private scheduleFilteredNoise(
    ctx: AudioContext,
    opts: {
      startTime: number;
      duration: number;
      filterType: BiquadFilterType;
      freqStart: number;
      freqEnd: number;
      q: number;
      peakGain: number;
      attack: number;
      shape: 'scrape' | 'doubleScrape' | 'puff' | 'sustain' | 'slide';
    },
  ): void {
    try {
      const sampleCount = Math.max(128, Math.floor(ctx.sampleRate * opts.duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < sampleCount; i++) {
        const t = i / sampleCount;
        let grain = 1;
        if (opts.shape === 'scrape') {
          // Micro-roughness simulating sandpaper grit
          grain = 0.55 + 0.45 * Math.sin(t * Math.PI * 18);
        } else if (opts.shape === 'doubleScrape') {
          // Brief hesitation mid-scrape
          grain = t > 0.36 && t < 0.5 ? 0.25 : 0.8 + 0.2 * Math.sin(t * Math.PI * 16);
        } else if (opts.shape === 'slide') {
          grain = 0.7 + 0.3 * Math.sin(t * Math.PI * 10);
        }
        data[i] = (Math.random() * 2 - 1) * grain;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType;
      filter.Q.setValueAtTime(opts.q, opts.startTime);
      filter.frequency.setValueAtTime(opts.freqStart, opts.startTime);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, opts.freqEnd),
        opts.startTime + opts.duration,
      );

      const gain = ctx.createGain();
      const peakTime = opts.startTime + Math.min(opts.attack, opts.duration * 0.4);
      gain.gain.setValueAtTime(0.0001, opts.startTime);
      gain.gain.linearRampToValueAtTime(opts.peakGain, peakTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(opts.startTime);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private scheduleCrackle(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    popCount: number,
    peakGain: number,
    centerFreq: number,
  ): void {
    try {
      const sampleCount = Math.max(256, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let p = 0; p < popCount; p++) {
        // Cluster slightly toward the early burn then taper off
        const posRatio = Math.pow(Math.random(), 1.35);
        const startIdx = Math.floor(posRatio * (sampleCount - 160));
        const amp = (0.35 + Math.random() * 0.65) * (1 - posRatio * 0.6);
        const decaySamples = 30 + Math.floor(Math.random() * 90);
        for (let j = 0; j < decaySamples && startIdx + j < sampleCount; j++) {
          data[startIdx + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (decaySamples * 0.28));
        }
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(centerFreq, startTime);
      filter.Q.setValueAtTime(1.2, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(peakGain, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(startTime);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  public playFlameOut(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(880, 0.14, 'square', 0.04, now);
    this.playTone(320, 0.45, 'sawtooth', 0.05, now + 0.12);
  }

  public playSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(523.25, 0.16, 'triangle', 0.07, now);
    this.playTone(659.25, 0.22, 'triangle', 0.07, now + 0.1);
  }

  public playError(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(190, 0.18, 'sawtooth', 0.05, now);
  }

  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(680, 0.045, 'sine', 0.03, ctx.currentTime);
  }

  public playMouseGnaw(intensity = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.005;
    const nibbles = Math.min(5, 2 + Math.floor(intensity));

    for (let i = 0; i < nibbles; i++) {
      const t = now + i * (0.055 + Math.random() * 0.025);
      // Tiny rapid rodent incisor scrape
      this.scheduleFilteredNoise(ctx, {
        startTime: t,
        duration: 0.04,
        filterType: 'bandpass',
        freqStart: 2700 + i * 260,
        freqEnd: 4300 + i * 180,
        q: 2.1,
        peakGain: 0.09 + Math.min(0.08, intensity * 0.025),
        attack: 0.004,
        shape: 'scrape',
      });
      this.playWoodTap(ctx, t + 0.008, 1550 + i * 210, 0.022);
    }
  }

  public playPaperTear(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.005;
    this.scheduleFilteredNoise(ctx, {
      startTime: now,
      duration: 0.34,
      filterType: 'bandpass',
      freqStart: 1050,
      freqEnd: 2650,
      q: 1.35,
      peakGain: 0.16,
      attack: 0.015,
      shape: 'doubleScrape',
    });
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
  ): void {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  }
}

export const soundEngine = new SoundEngine();
