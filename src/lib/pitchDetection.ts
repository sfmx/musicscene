/**
 * Real-Time Audio Pitch Detection & Frequency Analysis Engine for MusicScene
 * Uses McLeod Normalized Square Difference Function (NSDF) with DC removal,
 * clarity gating, parabolic interpolation, and temporal stabilization.
 */

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export type NoteName = typeof NOTE_NAMES[number];

export interface PitchResult {
  freq: number;
  midiNumber: number;
  roundedMidi: number;
  cents: number;
  noteName: NoteName;
  octave: number;
  scientificName: string;
}

export interface StabilizerOptions {
  requiredFrames?: number;
  maxSemitoneJump?: number;
  silenceTimeoutMs?: number;
  windowSize?: number;
}

export interface StabilizerResult {
  status: 'idle' | 'holding' | 'locked';
  freq: number | null;
}

/**
 * Computes DC-removed Root Mean Square (RMS) signal amplitude for a time-domain buffer.
 */
export function computeSignalRms(buffer: Float32Array): number {
  const size = buffer.length;
  if (size === 0) return 0;

  let sum = 0;
  for (let i = 0; i < size; i++) {
    sum += buffer[i];
  }
  const mean = sum / size;

  let sumSq = 0;
  for (let i = 0; i < size; i++) {
    const centered = buffer[i] - mean;
    sumSq += centered * centered;
  }

  return Math.sqrt(sumSq / size);
}

/**
 * Estimates fundamental frequency (f0) using McLeod NSDF with DC removal,
 * clarity gating, octave-safe peak picking, and parabolic interpolation.
 * Returns -1 when signal is below RMS threshold, non-periodic noise, or out of range.
 */
export function autoCorrelate(
  buffer: Float32Array,
  sampleRate: number,
  minRms = 0.015,
  minClarity = 0.78
): number {
  const size = buffer.length;
  if (size < 128 || sampleRate <= 0) {
    return -1;
  }

  // 1. Remove DC offset before RMS check and correlation
  let sum = 0;
  for (let i = 0; i < size; i++) {
    sum += buffer[i];
  }
  const mean = sum / size;

  const centered = new Float32Array(size);
  let sumSq = 0;
  for (let i = 0; i < size; i++) {
    const val = buffer[i] - mean;
    centered[i] = val;
    sumSq += val * val;
  }

  const rms = Math.sqrt(sumSq / size);
  if (rms < minRms) {
    return -1;
  }

  // 2. Prefix sum of squares enables O(1) window energy lookup per lag
  const prefixSq = new Float64Array(size + 1);
  for (let i = 0; i < size; i++) {
    const v = centered[i];
    prefixSq[i + 1] = prefixSq[i] + v * v;
  }

  // Restrict lag search strictly to musical guitar range (55 Hz to 1200 Hz)
  const minLag = Math.max(2, Math.floor(sampleRate / 1200));
  const maxLag = Math.min(Math.floor(size / 2) - 1, Math.ceil(sampleRate / 55));
  if (maxLag <= minLag + 2) {
    return -1;
  }

  // 3. Compute Normalized Square Difference Function (NSDF) in range [-1, 1]
  const nsdf = new Float32Array(maxLag + 1);
  for (let tau = 1; tau <= maxLag; tau++) {
    const windowLen = Math.min(2048, size - tau);
    let acf = 0;
    for (let j = 0; j < windowLen; j++) {
      acf += centered[j] * centered[j + tau];
    }
    const energy = prefixSq[windowLen] + (prefixSq[tau + windowLen] - prefixSq[tau]);
    nsdf[tau] = energy > 0 ? (2 * acf) / energy : 0;
  }

  // 4. Exit initial zero-lag lobe, then collect key maxima across positive lobes
  let tau = 1;
  while (tau <= maxLag && nsdf[tau] > 0) {
    tau++;
  }
  if (tau >= maxLag) {
    return -1;
  }

  const keyMaxima: Array<{ tau: number; clarity: number }> = [];
  let globalMax = -1;

  while (tau <= maxLag) {
    if (nsdf[tau] > 0) {
      let peakTau = tau;
      let peakVal = nsdf[tau];
      while (tau <= maxLag && nsdf[tau] > 0) {
        if (nsdf[tau] > peakVal) {
          peakVal = nsdf[tau];
          peakTau = tau;
        }
        tau++;
      }
      if (peakTau >= minLag && peakTau < maxLag) {
        keyMaxima.push({ tau: peakTau, clarity: peakVal });
        if (peakVal > globalMax) {
          globalMax = peakVal;
        }
      }
    } else {
      tau++;
    }
  }

  if (keyMaxima.length === 0 || globalMax < minClarity) {
    return -1;
  }

  // 5. Select first key maximum within 85% of global max to prevent octave errors
  const cutoff = globalMax * 0.85;
  let chosenTau = keyMaxima[0].tau;
  for (let i = 0; i < keyMaxima.length; i++) {
    if (keyMaxima[i].clarity >= cutoff) {
      chosenTau = keyMaxima[i].tau;
      break;
    }
  }

  // 6. Parabolic interpolation for sub-sample frequency precision
  const x1 = nsdf[chosenTau - 1];
  const x2 = nsdf[chosenTau];
  const x3 = nsdf[chosenTau + 1];
  const denom = x1 + x3 - 2 * x2;
  let refinedTau = chosenTau;
  if (denom < 0) {
    const delta = Math.max(-0.5, Math.min(0.5, (x1 - x3) / (2 * denom)));
    refinedTau = chosenTau + delta;
  }

  if (refinedTau <= 0) {
    return -1;
  }

  return sampleRate / refinedTau;
}

/**
 * Temporal pitch stabilizer that rejects isolated noise transients, requires consecutive
 * consistent frames before locking, returns the rolling median pitch, and clears on silence.
 */
export class PitchStabilizer {
  private readonly requiredFrames: number;
  private readonly maxSemitoneJump: number;
  private readonly silenceTimeoutMs: number;
  private readonly windowSize: number;

  private candidates: number[] = [];
  private lastConfirmedFreq: number | null = null;
  private lastConfirmedTimeMs = 0;

  constructor(options: StabilizerOptions = {}) {
    this.requiredFrames = options.requiredFrames ?? 3;
    this.maxSemitoneJump = options.maxSemitoneJump ?? 0.6;
    this.silenceTimeoutMs = options.silenceTimeoutMs ?? 650;
    this.windowSize = options.windowSize ?? 5;
  }

  push(freq: number, nowMs: number): StabilizerResult {
    if (freq > 0 && Number.isFinite(freq)) {
      if (this.candidates.length > 0) {
        const last = this.candidates[this.candidates.length - 1];
        const semitoneDiff = Math.abs(12 * Math.log2(freq / last));
        if (semitoneDiff <= this.maxSemitoneJump) {
          this.candidates.push(freq);
          if (this.candidates.length > this.windowSize) {
            this.candidates.shift();
          }
        } else {
          this.candidates = [freq];
        }
      } else {
        this.candidates = [freq];
      }

      if (this.candidates.length >= this.requiredFrames) {
        const sorted = [...this.candidates].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        this.lastConfirmedFreq = median;
        this.lastConfirmedTimeMs = nowMs;
        return { status: 'locked', freq: median };
      }

      if (
        this.lastConfirmedFreq !== null &&
        nowMs - this.lastConfirmedTimeMs <= this.silenceTimeoutMs
      ) {
        return { status: 'holding', freq: this.lastConfirmedFreq };
      }

      return { status: 'idle', freq: null };
    }

    // Clear unconfirmed spikes on invalid/silent frame so random transients cannot accumulate
    this.candidates = [];

    if (
      this.lastConfirmedFreq !== null &&
      nowMs - this.lastConfirmedTimeMs <= this.silenceTimeoutMs
    ) {
      return { status: 'holding', freq: this.lastConfirmedFreq };
    }

    this.lastConfirmedFreq = null;
    return { status: 'idle', freq: null };
  }

  reset(): void {
    this.candidates = [];
    this.lastConfirmedFreq = null;
    this.lastConfirmedTimeMs = 0;
  }
}

/**
 * Calculates MIDI pitch number, note name, octave, and cents offset from frequency.
 */
export function frequencyToPitch(freq: number, a4 = 440): PitchResult {
  const midiNumber = 69 + 12 * Math.log2(freq / a4);
  const roundedMidi = Math.round(midiNumber);
  const noteIndex = ((roundedMidi % 12) + 12) % 12;
  const noteName = NOTE_NAMES[noteIndex];
  const octave = Math.floor(roundedMidi / 12) - 1;
  const cents = Math.round((midiNumber - roundedMidi) * 100);

  return {
    freq: Math.round(freq * 10) / 10,
    midiNumber,
    roundedMidi,
    cents,
    noteName,
    octave,
    scientificName: `${noteName}${octave}`,
  };
}

/**
 * Converts a MIDI note number to its pitch details.
 */
export function midiToPitch(midi: number): {
  noteName: NoteName;
  octave: number;
  scientificName: string;
  pitchClass: number;
} {
  const rounded = Math.round(midi);
  const pitchClass = ((rounded % 12) + 12) % 12;
  const noteName = NOTE_NAMES[pitchClass];
  const octave = Math.floor(rounded / 12) - 1;

  return {
    noteName,
    octave,
    scientificName: `${noteName}${octave}`,
    pitchClass,
  };
}

/**
 * Checks if two MIDI values share the same pitch class (e.g. C2 matches C4).
 */
export function pitchClassMatch(midi1: number, midi2: number): boolean {
  return ((Math.round(midi1) % 12) + 12) % 12 === ((Math.round(midi2) % 12) + 12) % 12;
}

/**
 * Checks if two MIDI values match the exact pitch and octave.
 */
export function exactPitchMatch(midi1: number, midi2: number): boolean {
  return Math.round(midi1) === Math.round(midi2);
}
