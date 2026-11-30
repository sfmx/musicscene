import { describe, it, expect } from 'vitest';
import {
  autoCorrelate,
  computeSignalRms,
  PitchStabilizer,
  frequencyToPitch,
  midiToPitch,
  pitchClassMatch,
  exactPitchMatch,
} from '../pitchDetection';

describe('pitchDetection', () => {
  describe('frequencyToPitch', () => {
    it('correctly maps 440 Hz to A4 at 0 cents deviation', () => {
      const pitch = frequencyToPitch(440);
      expect(pitch.noteName).toBe('A');
      expect(pitch.octave).toBe(4);
      expect(pitch.scientificName).toBe('A4');
      expect(pitch.roundedMidi).toBe(69);
      expect(pitch.cents).toBe(0);
    });

    it('correctly maps guitar open strings', () => {
      // E2 (Low E ~82.41 Hz)
      const e2 = frequencyToPitch(82.41);
      expect(e2.noteName).toBe('E');
      expect(e2.octave).toBe(2);
      expect(e2.roundedMidi).toBe(40);

      // A2 (~110 Hz)
      const a2 = frequencyToPitch(110.0);
      expect(a2.noteName).toBe('A');
      expect(a2.octave).toBe(2);
      expect(a2.roundedMidi).toBe(45);

      // D3 (~146.83 Hz)
      const d3 = frequencyToPitch(146.83);
      expect(d3.noteName).toBe('D');
      expect(d3.octave).toBe(3);
      expect(d3.roundedMidi).toBe(50);

      // G3 (~196 Hz)
      const g3 = frequencyToPitch(196.0);
      expect(g3.noteName).toBe('G');
      expect(g3.octave).toBe(3);
      expect(g3.roundedMidi).toBe(55);

      // B3 (~246.94 Hz)
      const b3 = frequencyToPitch(246.94);
      expect(b3.noteName).toBe('B');
      expect(b3.octave).toBe(3);
      expect(b3.roundedMidi).toBe(59);

      // E4 (High E ~329.63 Hz)
      const e4 = frequencyToPitch(329.63);
      expect(e4.noteName).toBe('E');
      expect(e4.octave).toBe(4);
      expect(e4.roundedMidi).toBe(64);
    });
  });

  describe('midiToPitch', () => {
    it('correctly returns note and octave info for MIDI numbers', () => {
      expect(midiToPitch(40)).toEqual({
        noteName: 'E',
        octave: 2,
        scientificName: 'E2',
        pitchClass: 4,
      });

      expect(midiToPitch(48)).toEqual({
        noteName: 'C',
        octave: 3,
        scientificName: 'C3',
        pitchClass: 0,
      });

      expect(midiToPitch(69)).toEqual({
        noteName: 'A',
        octave: 4,
        scientificName: 'A4',
        pitchClass: 9,
      });
    });
  });

  describe('pitchClassMatch and exactPitchMatch', () => {
    it('matches pitch classes regardless of octave', () => {
      // E2 (40) and E4 (64) share pitch class E
      expect(pitchClassMatch(40, 64)).toBe(true);
      // C3 (48) and C4 (60)
      expect(pitchClassMatch(48, 60)).toBe(true);
      // E2 (40) and G2 (43) do not match
      expect(pitchClassMatch(40, 43)).toBe(false);
    });

    it('validates exact pitch matches with octave', () => {
      expect(exactPitchMatch(40, 40)).toBe(true);
      expect(exactPitchMatch(40, 40.2)).toBe(true); // rounds to 40
      expect(exactPitchMatch(40, 64)).toBe(false); // different octaves
    });
  });

  describe('autoCorrelate', () => {
    it('returns -1 on silence or low RMS', () => {
      const silentBuffer = new Float32Array(2048);
      expect(autoCorrelate(silentBuffer, 44100)).toBe(-1);
    });

    it('accurately identifies synthetic sine frequencies', () => {
      const sampleRate = 44100;
      const testCases = [
        { freq: 82.41, tolerance: 0.2 }, // Low E
        { freq: 110.0, tolerance: 0.15 }, // A
        { freq: 146.83, tolerance: 0.15 }, // D
        { freq: 196.0, tolerance: 0.15 }, // G
        { freq: 246.94, tolerance: 0.15 }, // B
        { freq: 329.63, tolerance: 0.15 }, // High E
        { freq: 440.0, tolerance: 0.1 }, // Concert A
      ];

      for (const { freq, tolerance } of testCases) {
        const buffer = new Float32Array(2048);
        for (let i = 0; i < 2048; i++) {
          buffer[i] = Math.sin((2 * Math.PI * freq * i) / sampleRate) * 0.8;
        }
        const detected = autoCorrelate(buffer, sampleRate);
        expect(Math.abs(detected - freq)).toBeLessThan(tolerance);
      }
    });

    it('rejects loud broadband white noise via NSDF clarity gating', () => {
      const buffer = new Float32Array(4096);
      // Deterministic linear congruential PRNG for reproducible white noise
      let seed = 1337;
      for (let i = 0; i < buffer.length; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const unit = (seed / 0xffffffff) * 2 - 1;
        buffer[i] = unit * 0.3;
      }

      expect(computeSignalRms(buffer)).toBeGreaterThan(0.1);
      expect(autoCorrelate(buffer, 48000)).toBe(-1);
    });

    it('rejects DC-biased low-level noise instead of misreading DC offset as RMS energy', () => {
      const buffer = new Float32Array(2048);
      let seed = 9001;
      for (let i = 0; i < buffer.length; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const unit = (seed / 0xffffffff) * 2 - 1;
        buffer[i] = 0.05 + unit * 0.004;
      }

      expect(computeSignalRms(buffer)).toBeLessThan(0.005);
      expect(autoCorrelate(buffer, 44100)).toBe(-1);
    });

    it('detects harmonic-rich guitar tones at 48 kHz / 4096 samples without octave jumping', () => {
      const sampleRate = 48000;
      const targets = [
        { freq: 65.41, tolerance: 0.3 }, // Drop C2
        { freq: 82.41, tolerance: 0.25 }, // Low E2
        { freq: 146.83, tolerance: 0.25 }, // D3
        { freq: 329.63, tolerance: 0.25 }, // High E4
      ];

      for (const { freq, tolerance } of targets) {
        const buffer = new Float32Array(4096);
        for (let i = 0; i < buffer.length; i++) {
          const t = (2 * Math.PI * freq * i) / sampleRate;
          buffer[i] =
            0.45 * Math.sin(t) +
            0.315 * Math.sin(2 * t) +
            0.18 * Math.sin(3 * t);
        }
        const detected = autoCorrelate(buffer, sampleRate);
        expect(Math.abs(detected - freq)).toBeLessThan(tolerance);
      }
    });
  });

  describe('computeSignalRms', () => {
    it('returns 0 on empty buffers and pure constant DC offset', () => {
      expect(computeSignalRms(new Float32Array(0))).toBe(0);

      const dcOnly = new Float32Array(1024).fill(0.05);
      expect(computeSignalRms(dcOnly)).toBeCloseTo(0, 6);
    });

    it('returns theoretical amplitude / sqrt(2) on integer-cycle sine waves', () => {
      const len = 1024;
      const buffer = new Float32Array(len);
      for (let i = 0; i < len; i++) {
        buffer[i] = 0.6 * Math.sin((2 * Math.PI * 16 * i) / len) + 0.05;
      }
      expect(computeSignalRms(buffer)).toBeCloseTo(0.6 / Math.SQRT2, 3);
    });
  });

  describe('PitchStabilizer', () => {
    it('ignores isolated 1-frame and 2-frame spikes before locking on the 3rd consistent frame', () => {
      const stabilizer = new PitchStabilizer({
        requiredFrames: 3,
        maxSemitoneJump: 0.6,
        silenceTimeoutMs: 650,
      });

      expect(stabilizer.push(110.2, 100)).toEqual({ status: 'idle', freq: null });
      expect(stabilizer.push(110.0, 120)).toEqual({ status: 'idle', freq: null });

      const locked = stabilizer.push(110.4, 140);
      expect(locked.status).toBe('locked');
      expect(locked.freq).toBeCloseTo(110.2, 2);
    });

    it('prevents intermittent single-frame spikes separated by silence from ever locking', () => {
      const stabilizer = new PitchStabilizer();

      expect(stabilizer.push(146.8, 100)).toEqual({ status: 'idle', freq: null });
      expect(stabilizer.push(-1, 120)).toEqual({ status: 'idle', freq: null });
      expect(stabilizer.push(146.8, 140)).toEqual({ status: 'idle', freq: null });
      expect(stabilizer.push(-1, 160)).toEqual({ status: 'idle', freq: null });
      expect(stabilizer.push(146.8, 180)).toEqual({ status: 'idle', freq: null });
    });

    it('holds briefly on short frame dropouts and returns to idle after silence timeout', () => {
      const stabilizer = new PitchStabilizer({
        requiredFrames: 3,
        silenceTimeoutMs: 650,
      });

      stabilizer.push(82.4, 100);
      stabilizer.push(82.5, 116);
      const locked = stabilizer.push(82.3, 132);
      expect(locked.status).toBe('locked');
      expect(locked.freq).toBeCloseTo(82.4, 2);

      // Short dropout within 650ms holds confirmed reading
      const holding = stabilizer.push(-1, 400);
      expect(holding.status).toBe('holding');
      expect(holding.freq).toBeCloseTo(82.4, 2);

      // Once elapsed > 650ms, resets cleanly to idle
      expect(stabilizer.push(-1, 800)).toEqual({ status: 'idle', freq: null });
    });
  });
});
