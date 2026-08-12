export class AudioEngine {
  private ctx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private gain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Main Drone Oscillator (Deep Sci-Fi Hum)
    this.oscillator = this.ctx.createOscillator();
    this.oscillator.type = 'sawtooth';
    this.oscillator.frequency.value = 55; // Low A1

    // Sub Bass Oscillator
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = 27.5; // Sub A0

    // Filter to muffle it and make it sound underwater/enclosed
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 200; // Cut off high frequencies initially
    this.filter.Q.value = 2; // Slight resonance

    // LFO to modulate the filter (creates a pulsing/breathing effect)
    this.lfo = this.ctx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.value = 0.1; // Very slow pulse (10 seconds)
    
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 150; // Amount of modulation
    this.lfo.connect(lfoGain);
    lfoGain.connect(this.filter.frequency); // Modulate filter cutoff

    // Master Gain (Volume Control)
    this.gain = this.ctx.createGain();
    this.gain.gain.value = 0; // Start silent

    // Connections
    this.oscillator.connect(this.filter);
    subOsc.connect(this.filter);
    this.filter.connect(this.gain);
    this.gain.connect(this.ctx.destination);

    // Start Everything
    this.oscillator.start();
    subOsc.start();
    this.lfo.start();
  }

  fadeIn() {
    if (!this.ctx || !this.gain) return;
    this.ctx.resume(); // Ensure context is running (browser policy)
    
    // Fade in volume over 4 seconds
    this.gain.gain.setTargetAtTime(0.3, this.ctx.currentTime, 1);
    
    // Slowly open the filter for a "boot up" sound effect over 5 seconds
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(800, this.ctx.currentTime, 1.5);
    }
  }

  fadeOut() {
    if (!this.ctx || !this.gain) return;
    this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(100, this.ctx.currentTime, 0.5);
    }
  }
}

export const audioEngine = new AudioEngine();
