import type { TimeOfDay } from '../data/schoolData';

export interface AmbientMix {
  wind: number; // 0..1
  birds: number; // 0..1
  piano: number; // 0..1
  master: number; // 0..1
}

export const DEFAULT_AMBIENT_MIX: AmbientMix = {
  wind: 0.48,
  birds: 0.56,
  piano: 0.64,
  master: 0.82,
};

export const AMBIENT_PRESETS: Array<{
  id: string;
  label: string;
  mix: Omit<AmbientMix, 'master'>;
}> = [
  {
    id: 'garden-morning',
    label: 'Khu vườn sớm',
    mix: { wind: 0.48, birds: 0.58, piano: 0.64 },
  },
  {
    id: 'nature-only',
    label: 'Chỉ thiên nhiên',
    mix: { wind: 0.68, birds: 0.72, piano: 0 },
  },
  {
    id: 'lullaby',
    label: 'Ru dịu êm',
    mix: { wind: 0.34, birds: 0.16, piano: 0.76 },
  },
];

// Gentle fairytale chord & melody phrases in F Major / Lydian warmth (Hz)
// Crafted for a peaceful, Ghibli/Steiner nursery-garden felt piano atmosphere.
interface PianoMeasure {
  chord: number[]; // Left-hand arpeggiated warm notes
  melody: Array<{ step: number; freq: number; dur: number; vel: number }>;
}

const FAIRYTALE_SCORE: PianoMeasure[] = [
  // Measure 1: Fmaj7 (F3, C4, E4, A4)
  {
    chord: [174.61, 261.63, 329.63, 440.0],
    melody: [
      { step: 0, freq: 523.25, dur: 2.2, vel: 0.72 }, // C5
      { step: 2, freq: 587.33, dur: 1.5, vel: 0.62 }, // D5
      { step: 3, freq: 659.25, dur: 2.4, vel: 0.74 }, // E5
    ],
  },
  // Measure 2: Dm9 (D3, A3, E4, F4)
  {
    chord: [146.83, 220.0, 329.63, 349.23],
    melody: [
      { step: 0, freq: 698.46, dur: 2.3, vel: 0.7 }, // F5
      { step: 2, freq: 659.25, dur: 1.6, vel: 0.6 }, // E5
      { step: 3, freq: 523.25, dur: 2.4, vel: 0.64 }, // C5
    ],
  },
  // Measure 3: Bbmaj7 (Bb2, F3, A3, D4)
  {
    chord: [116.54, 174.61, 220.0, 293.66],
    melody: [
      { step: 0, freq: 587.33, dur: 2.5, vel: 0.72 }, // D5
      { step: 2, freq: 523.25, dur: 1.5, vel: 0.58 }, // C5
      { step: 3, freq: 440.0, dur: 2.3, vel: 0.64 }, // A4
    ],
  },
  // Measure 4: C6/9 (C3, G3, A3, D4)
  {
    chord: [130.81, 196.0, 220.0, 293.66],
    melody: [
      { step: 0, freq: 392.0, dur: 2.6, vel: 0.62 }, // G4
      { step: 2.5, freq: 440.0, dur: 1.8, vel: 0.56 }, // A4
    ],
  },
  // Measure 5: Am7 (A2, E3, G3, C4)
  {
    chord: [110.0, 164.81, 196.0, 261.63],
    melody: [
      { step: 0, freq: 659.25, dur: 2.3, vel: 0.72 }, // E5
      { step: 1.5, freq: 783.99, dur: 1.9, vel: 0.66 }, // G5
      { step: 3, freq: 698.46, dur: 2.2, vel: 0.64 }, // F5
    ],
  },
  // Measure 6: Dm7 (D3, A3, C4, F4)
  {
    chord: [146.83, 220.0, 261.63, 349.23],
    melody: [
      { step: 0, freq: 659.25, dur: 2.1, vel: 0.66 }, // E5
      { step: 2, freq: 587.33, dur: 1.8, vel: 0.62 }, // D5
      { step: 3, freq: 523.25, dur: 2.4, vel: 0.65 }, // C5
    ],
  },
  // Measure 7: Gm9 (G2, D3, F3, A3)
  {
    chord: [98.0, 146.83, 174.61, 220.0],
    melody: [
      { step: 0, freq: 587.33, dur: 2.3, vel: 0.68 }, // D5
      { step: 2, freq: 440.0, dur: 1.6, vel: 0.58 }, // A4
      { step: 3, freq: 466.16, dur: 2.2, vel: 0.6 }, // Bb4
    ],
  },
  // Measure 8: C9sus4 -> F resolve breathe (C3, G3, Bb3, D4)
  {
    chord: [130.81, 196.0, 233.08, 293.66],
    melody: [
      { step: 0, freq: 523.25, dur: 2.8, vel: 0.68 }, // C5
      { step: 2.5, freq: 440.0, dur: 2.2, vel: 0.54 }, // A4
    ],
  },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Procedural Web Audio API ambient soundscape engine:
 * 1) Stereo rustling wind & leaves (pink/brown noise + dual async LFO filter sweeps)
 * 2) Organic garden birdsong (4 multi-harmonic FM/chirp species with stereo panning + reverb)
 * 3) Gentle fairytale felt piano (warm multi-partial synthesis + woody felt transient + lush stereo reverb)
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private birdsGain: GainNode | null = null;
  private pianoGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSendGain: GainNode | null = null;

  private windNodes: AudioNode[] = [];
  private birdTimer: number | null = null;
  private pianoTimer: number | null = null;
  private measureIndex = 0;

  private isPlaying = false;
  private timeOfDay: TimeOfDay = 'morning';
  private mix: AmbientMix = { ...DEFAULT_AMBIENT_MIX };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Gentle master dynamics compressor to keep overlapping sounds velvety
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.015;
    compressor.release.value = 0.25;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.masterGain = master;

    // Lush open-air garden convolution reverb
    const reverb = ctx.createConvolver();
    reverb.buffer = this.createReverbImpulse(ctx, 2.8, 2.4);
    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 2600;
    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.42;

    reverb.connect(reverbFilter);
    reverbFilter.connect(reverbReturn);
    reverbReturn.connect(master);

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.72;
    reverbSend.connect(reverb);

    this.reverbNode = reverb;
    this.reverbSendGain = reverbSend;

    // Layer buses
    this.windGain = ctx.createGain();
    this.windGain.gain.value = this.mix.wind * 0.28;
    this.windGain.connect(master);

    this.birdsGain = ctx.createGain();
    this.birdsGain.gain.value = this.mix.birds * 0.34;
    this.birdsGain.connect(master);
    this.birdsGain.connect(reverbSend);

    this.pianoGain = ctx.createGain();
    this.pianoGain.gain.value = this.mix.piano * 0.44;
    this.pianoGain.connect(master);
    this.pianoGain.connect(reverbSend);

    this.setupWindBed(ctx, this.windGain);
    return ctx;
  }

  private createReverbImpulse(
    ctx: AudioContext,
    durationSec: number,
    decay: number
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // One-pole low-pass inside impulse for warm wooden-courtyard tail
        lp = lp * 0.65 + white * 0.35;
        data[i] = lp * env * 0.7;
      }
    }
    return buffer;
  }

  private createSeamlessPinkNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const out = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }

      // Smooth crossfade tail into head for completely seamless loop
      const fadeSamples = Math.min(Math.floor(sampleRate * 0.35), Math.floor(length / 4));
      for (let i = 0; i < fadeSamples; i += 1) {
        const w = i / fadeSamples;
        out[i] = out[i] * w + out[length - fadeSamples + i] * (1 - w);
      }
    }

    return buffer;
  }

  private setupWindBed(ctx: AudioContext, destination: AudioNode): void {
    const noiseBuffer = this.createSeamlessPinkNoiseBuffer(ctx, 6);

    // 1) Warm Low Garden Breeze
    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = noiseBuffer;
    breezeSrc.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 390;
    breezeFilter.Q.value = 0.85;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.72;

    const breezeLfo = ctx.createOscillator();
    breezeLfo.type = 'sine';
    breezeLfo.frequency.value = 0.085;
    const breezeLfoDepth = ctx.createGain();
    breezeLfoDepth.gain.value = 180;
    breezeLfo.connect(breezeLfoDepth);
    breezeLfoDepth.connect(breezeFilter.frequency);

    const breezeVolLfo = ctx.createOscillator();
    breezeVolLfo.type = 'sine';
    breezeVolLfo.frequency.value = 0.06;
    const breezeVolDepth = ctx.createGain();
    breezeVolDepth.gain.value = 0.22;
    breezeVolLfo.connect(breezeVolDepth);
    breezeVolDepth.connect(breezeGain.gain);

    breezeSrc.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(destination);

    // 2) Crisp Rustling Leaves ("tiếng lá xào xạc")
    const leafSrc = ctx.createBufferSource();
    leafSrc.buffer = noiseBuffer;
    leafSrc.loop = true;
    leafSrc.playbackRate.value = 1.07;

    const leafHighpass = ctx.createBiquadFilter();
    leafHighpass.type = 'highpass';
    leafHighpass.frequency.value = 950;

    const leafBand = ctx.createBiquadFilter();
    leafBand.type = 'bandpass';
    leafBand.frequency.value = 2150;
    leafBand.Q.value = 1.15;

    const leafGain = ctx.createGain();
    leafGain.gain.value = 0.26;

    const leafLfo = ctx.createOscillator();
    leafLfo.type = 'sine';
    leafLfo.frequency.value = 0.13;
    const leafLfoDepth = ctx.createGain();
    leafLfoDepth.gain.value = 620;
    leafLfo.connect(leafLfoDepth);
    leafLfoDepth.connect(leafBand.frequency);

    const leafSwellLfo = ctx.createOscillator();
    leafSwellLfo.type = 'sine';
    leafSwellLfo.frequency.value = 0.11;
    const leafSwellDepth = ctx.createGain();
    leafSwellDepth.gain.value = 0.14;
    leafSwellLfo.connect(leafSwellDepth);
    leafSwellDepth.connect(leafGain.gain);

    leafSrc.connect(leafHighpass);
    leafHighpass.connect(leafBand);
    leafBand.connect(leafGain);
    leafGain.connect(destination);

    breezeSrc.start();
    breezeLfo.start();
    breezeVolLfo.start();
    leafSrc.start();
    leafLfo.start();
    leafSwellLfo.start();

    this.windNodes = [
      breezeSrc,
      breezeLfo,
      breezeVolLfo,
      leafSrc,
      leafLfo,
      leafSwellLfo,
    ];
  }

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.mix.master),
      now + 0.65
    );

    this.applyBusGains();
    this.scheduleNextBird(700);
    this.scheduleNextPianoMeasure(180);
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.birdTimer !== null) {
      window.clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.pianoTimer !== null) {
      window.clearTimeout(this.pianoTimer);
      this.pianoTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
    }
  }

  public setMix(next: Partial<AmbientMix>): void {
    this.mix = {
      wind: next.wind !== undefined ? clamp01(next.wind) : this.mix.wind,
      birds: next.birds !== undefined ? clamp01(next.birds) : this.mix.birds,
      piano: next.piano !== undefined ? clamp01(next.piano) : this.mix.piano,
      master: next.master !== undefined ? clamp01(next.master) : this.mix.master,
    };
    this.applyBusGains();
  }

  public setTimeOfDay(mode: TimeOfDay): void {
    this.timeOfDay = mode;
    this.applyBusGains();
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private applyBusGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Gentle mood balancing for morning vs warm sunset
    const birdMoodFactor = this.timeOfDay === 'morning' ? 1.0 : 0.78;
    const windMoodFactor = this.timeOfDay === 'morning' ? 1.0 : 0.9;

    if (this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.mix.master), now, 0.08);
    }
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(this.mix.wind * 0.28 * windMoodFactor, now, 0.12);
    }
    if (this.birdsGain) {
      this.birdsGain.gain.setTargetAtTime(this.mix.birds * 0.34 * birdMoodFactor, now, 0.12);
    }
    if (this.pianoGain) {
      this.pianoGain.gain.setTargetAtTime(this.mix.piano * 0.44, now, 0.12);
    }
  }

  private scheduleNextBird(initialDelayMs?: number): void {
    if (!this.isPlaying) return;

    const [minDelay, maxDelay] =
      this.timeOfDay === 'morning' ? [2100, 4800] : [3400, 7000];

    const delay =
      initialDelayMs ?? Math.round(minDelay + Math.random() * (maxDelay - minDelay));

    this.birdTimer = window.setTimeout(() => {
      if (!this.isPlaying) return;
      if (this.mix.birds > 0.02) {
        this.triggerBirdCall();
      }
      this.scheduleNextBird();
    }, delay);
  }

  private triggerBirdCall(): void {
    if (!this.ctx || !this.birdsGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.03;

    // Spatial stereo placement among garden trees
    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = (Math.random() - 0.5) * 1.45;
      panner.connect(this.birdsGain);
    }
    const target = panner ?? this.birdsGain;

    // Pick among 4 organic Vietnamese garden bird phrases
    const species = Math.floor(Math.random() * 4);
    const pitchShift = 0.92 + Math.random() * 0.18;

    if (species === 0) {
      // Quick cheerful rising double-chirp
      this.playBirdNote(ctx, target, now, 2650 * pitchShift, 3850 * pitchShift, 0.11, 0.15, 22);
      this.playBirdNote(ctx, target, now + 0.15, 2900 * pitchShift, 4150 * pitchShift, 0.13, 0.14, 26);
    } else if (species === 1) {
      // 3-note cascading woodland trill
      this.playBirdNote(ctx, target, now, 3600 * pitchShift, 4300 * pitchShift, 0.09, 0.13, 30);
      this.playBirdNote(ctx, target, now + 0.12, 4100 * pitchShift, 3400 * pitchShift, 0.1, 0.12, 24);
      this.playBirdNote(ctx, target, now + 0.25, 3450 * pitchShift, 3900 * pitchShift, 0.14, 0.11, 18);
    } else if (species === 2) {
      // Lyrical soft warble
      this.playBirdNote(ctx, target, now, 2250 * pitchShift, 2950 * pitchShift, 0.18, 0.14, 16);
      this.playBirdNote(ctx, target, now + 0.24, 2850 * pitchShift, 2420 * pitchShift, 0.22, 0.13, 14);
    } else {
      // Distant flute-like evening/morning call
      this.playBirdNote(ctx, target, now, 2850 * pitchShift, 3380 * pitchShift, 0.26, 0.1, 10);
      if (Math.random() > 0.4) {
        this.playBirdNote(ctx, target, now + 0.36, 3320 * pitchShift, 2960 * pitchShift, 0.24, 0.09, 10);
      }
    }
  }

  private playBirdNote(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    vibratoRate: number
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(400, (startFreq + endFreq) * 0.56),
      startTime + duration * 0.42
    );
    osc.frequency.exponentialRampToValueAtTime(Math.max(400, endFreq), startTime + duration);

    // Subtle organic syrinx vibrato
    const vib = ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.value = vibratoRate;
    const vibGain = ctx.createGain();
    vibGain.gain.value = startFreq * 0.025;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // Soft 2nd harmonic whisper for natural timbre
    const harmonic = ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(startFreq * 2, startTime);
    harmonic.frequency.exponentialRampToValueAtTime(Math.max(800, endFreq * 2), startTime + duration);
    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.14;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(volume, startTime + duration * 0.22);
    env.gain.exponentialRampToValueAtTime(volume * 0.72, startTime + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    harmonic.connect(harmGain);
    harmGain.connect(env);
    env.connect(dest);

    osc.start(startTime);
    vib.start(startTime);
    harmonic.start(startTime);

    const stopAt = startTime + duration + 0.04;
    osc.stop(stopAt);
    vib.stop(stopAt);
    harmonic.stop(stopAt);
  }

  private scheduleNextPianoMeasure(initialDelayMs?: number): void {
    if (!this.isPlaying) return;

    const beatSec = this.timeOfDay === 'morning' ? 0.78 : 0.92;
    const measureDurationMs = Math.round(beatSec * 4 * 1000);

    const runMeasure = () => {
      if (!this.isPlaying) return;
      if (this.mix.piano > 0.02) {
        this.playFairytaleMeasure(beatSec);
      }
      this.measureIndex = (this.measureIndex + 1) % FAIRYTALE_SCORE.length;
      this.pianoTimer = window.setTimeout(runMeasure, measureDurationMs);
    };

    if (initialDelayMs !== undefined) {
      this.pianoTimer = window.setTimeout(runMeasure, initialDelayMs);
    } else {
      runMeasure();
    }
  }

  private playFairytaleMeasure(beatSec: number): void {
    if (!this.ctx || !this.pianoGain) return;
    const ctx = this.ctx;
    const baseTime = ctx.currentTime + 0.06;
    const measure = FAIRYTALE_SCORE[this.measureIndex];

    // Left-hand gentle rolling arpeggio (warm felt chords)
    measure.chord.forEach((freq, i) => {
      const rubato = (Math.random() - 0.5) * 0.025;
      const noteTime = baseTime + i * (beatSec * 0.48) + rubato;
      const vel = i === 0 ? 0.42 : 0.28 + (i % 2) * 0.05;
      this.playFeltPianoNote(ctx, freq, Math.max(baseTime, noteTime), beatSec * 3.4, vel, false);
    });

    // Right-hand tender fairytale melody
    measure.melody.forEach((note) => {
      const rubato = (Math.random() - 0.5) * 0.032;
      const noteTime = baseTime + note.step * beatSec + rubato;
      // Occasional dreamy octave sparkle on melody peaks
      const addCelestaSparkle =
        note.step === 0 && this.measureIndex % 2 === 0;
      this.playFeltPianoNote(
        ctx,
        note.freq,
        Math.max(baseTime, noteTime),
        note.dur * beatSec,
        note.vel * 0.56,
        addCelestaSparkle
      );
    });
  }

  private playFeltPianoNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    durationSec: number,
    velocity: number,
    sparkle: boolean
  ): void {
    if (!this.pianoGain) return;

    // Subtle stereo spread mimicking sitting at an acoustic upright piano (low left, high right)
    const panValue = Math.max(-0.55, Math.min(0.55, ((Math.log2(freq / 261.63)) / 3.2) * 0.55));
    const panner =
      typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = panValue;
      panner.connect(this.pianoGain);
    }
    const output = panner ?? this.pianoGain;

    // Warm felt low-pass filter that softens gracefully over the decay tail
    const cutoffStart = this.timeOfDay === 'morning' ? 2300 : 1750;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(Math.min(cutoffStart, freq * 4.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(420, freq * 1.65),
      startTime + Math.min(durationSec, 2.2)
    );
    filter.connect(output);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    // Soft felt hammer attack (14ms) -> mellow sustain -> long organic tail
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.016);
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, startTime + 0.32);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.55);
    env.connect(filter);

    // Partial 1: Fundamental warm triangle-sine blend
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.72;
    osc1.connect(osc1Gain);
    osc1Gain.connect(env);

    // Partial 2: Soft slightly detuned warmth (chorus of real piano strings)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.0018, startTime);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.44;
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);

    // Partial 3: Gentle 2nd harmonic decaying faster
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2, startTime);
    const osc3Gain = ctx.createGain();
    osc3Gain.gain.setValueAtTime(0.22, startTime);
    osc3Gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(durationSec * 0.65, 1.1));
    osc3.connect(osc3Gain);
    osc3Gain.connect(env);

    const stopAt = startTime + durationSec + 0.65;
    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);

    // Optional fairy-tale celesta chime shimmer on top melody peaks
    if (sparkle) {
      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, startTime + 0.01);
      const bellEnv = ctx.createGain();
      bellEnv.gain.setValueAtTime(0.0001, startTime + 0.01);
      bellEnv.gain.linearRampToValueAtTime(velocity * 0.16, startTime + 0.025);
      bellEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.45);
      bell.connect(bellEnv);
      bellEnv.connect(output);
      bell.start(startTime + 0.01);
      bell.stop(startTime + 1.55);
    }
  }
}

export const ambientAudioEngine = new AmbientAudioEngine();
