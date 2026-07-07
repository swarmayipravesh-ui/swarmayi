'use client';

class TanpuraSynth {
  private audioCtx: AudioContext | null = null;
  private isPlaying = false;
  private intervalId: any = null;
  private baseFreq = 277.18; // C# default
  private stringVolume = 0.4;
  private activeNodes: { oscs: any[]; gain: any }[] = [];

  // Frequencies corresponding to notes
  private readonly PITCH_FREQS: Record<string, number> = {
    'C': 261.63,
    'C#': 277.18,
    'D': 293.66,
    'D#': 311.13,
    'E': 329.63,
    'F': 349.23,
    'F#': 369.99,
    'G': 392.00
  };

  constructor() {}

  public start(pitch: string, volume: number = 0.7) {
    if (this.isPlaying) this.stop();

    this.isPlaying = true;
    this.baseFreq = this.PITCH_FREQS[pitch] || 277.18;
    this.stringVolume = volume;

    // Initialize AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      console.error('Web Audio API not supported in this browser.');
      return;
    }
    this.audioCtx = new AudioContextClass();

    let stringIndex = 0;
    
    // Pluck cycle (Tanpura plucks strings 1, 2, 3, 4 sequentially in a loop)
    const pluckInterval = 1000; // 1 second between plucks

    const playCycle = () => {
      if (!this.isPlaying || !this.audioCtx) return;
      
      // Pluck standard Indian Tanpura sequence: Pa - Sa - Sa - Sa
      // String 1: Pa (G-like, ratio 1.5 or 0.75)
      // String 2: Sa (middle C-like, ratio 1.0)
      // String 3: Sa (middle C-like, ratio 1.0, slightly detuned)
      // String 4: Kharaj Sa (lower octave, ratio 0.5)
      let freq = this.baseFreq;
      let detune = 0;

      if (stringIndex === 0) {
        freq = this.baseFreq * 0.75; // Pa (fifth)
      } else if (stringIndex === 1) {
        freq = this.baseFreq; // Sa (middle)
        detune = -2; // slightly flat for depth
      } else if (stringIndex === 2) {
        freq = this.baseFreq; // Sa (middle)
        detune = 2; // slightly sharp
      } else if (stringIndex === 3) {
        freq = this.baseFreq * 0.5; // Kharaj Sa (low octave)
      }

      this.pluckString(freq, detune);
      stringIndex = (stringIndex + 1) % 4;
    };

    // Trigger first pluck immediately
    playCycle();
    this.intervalId = setInterval(playCycle, pluckInterval);
  }

  public setVolume(volume: number) {
    this.stringVolume = volume;
  }

  public stop() {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    // Stop active audio nodes
    this.activeNodes.forEach(nodeGroup => {
      try {
        nodeGroup.oscs.forEach(osc => osc.stop());
        nodeGroup.gain.disconnect();
      } catch (e) {
        // Already stopped/disconnected
      }
    });
    this.activeNodes = [];

    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }

  private pluckString(frequency: number, detuneAmount: number) {
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    // Create a GainNode for the envelope
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, now);
    // Pluck attack
    gainNode.gain.linearRampToValueAtTime(this.stringVolume * 0.3, now + 0.05);
    // Slow decay representing the resonance of Tanpura hollow gourd (flat/exponential decay)
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 3.5);

    // Create low-pass filter to simulate natural wood dampening
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 2.5);

    // Tanpura has a rich buzz (Javari bridge) which creates lots of high-order harmonics.
    // We achieve this by mixing a fundamental sine wave with a rich sawtooth wave,
    // plus multiple sub-oscillators representing the metal string buzzing over the flat bone bridge.
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(frequency, now);
    osc1.detune.setValueAtTime(detuneAmount, now);

    // Sub-oscillator for fundamental drone body
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(frequency, now);
    osc2.detune.setValueAtTime(detuneAmount + 5, now);

    // Harmonic helper to replicate flat bridge buzz
    const osc3 = ctx.createOscillator();
    osc3.type = 'triangle';
    osc3.frequency.setValueAtTime(frequency * 2, now); // Octave harmonic
    osc3.detune.setValueAtTime(detuneAmount - 3, now);

    // Connect nodes
    const mixGain1 = ctx.createGain();
    const mixGain2 = ctx.createGain();
    const mixGain3 = ctx.createGain();

    mixGain1.gain.setValueAtTime(0.08, now); // Sawtooth is quieter to avoid harshness
    mixGain2.gain.setValueAtTime(0.25, now); // Sine is dominant for the clean tone
    mixGain3.gain.setValueAtTime(0.06, now); // Triangle gives slight mid-range body

    osc1.connect(mixGain1).connect(filter);
    osc2.connect(mixGain2).connect(filter);
    osc3.connect(mixGain3).connect(filter);
    
    filter.connect(gainNode).connect(ctx.destination);

    // Start oscillators
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    // Stop them after decay to free resources
    osc1.stop(now + 3.8);
    osc2.stop(now + 3.8);
    osc3.stop(now + 3.8);

    const nodeGroup = { oscs: [osc1, osc2, osc3], gain: gainNode };
    this.activeNodes.push(nodeGroup);

    // Cleanup node group from tracker list once finished
    setTimeout(() => {
      this.activeNodes = this.activeNodes.filter(ng => ng !== nodeGroup);
      gainNode.disconnect();
    }, 4000);
  }
}

// Single active instance
let activeTanpura: TanpuraSynth | null = null;

export function getTanpura(): TanpuraSynth {
  if (typeof window === 'undefined') {
    return new TanpuraSynth();
  }
  if (!activeTanpura) {
    activeTanpura = new TanpuraSynth();
  }
  return activeTanpura;
}
