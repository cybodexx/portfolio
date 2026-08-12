export class AudioEngine {
  private ctx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private gain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;

  private ambientLoopTimeout: number | null = null;
  private isPlayingAmbient: boolean = false;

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

  private playAmbientSpideyNote(index: number) {
    if (!this.ctx || !this.isPlayingAmbient || !this.gain) return;

    // Ambient Spidey Theme Motif (slowed down, ethereal)
    const notes = [
      { freq: 261.63, dur: 4 }, // C4
      { freq: 329.63, dur: 4 }, // E4
      { freq: 392.00, dur: 6 }, // G4
      { freq: 392.00, dur: 4 }, // G4
      { freq: 493.88, dur: 4 }, // B4
      { freq: 440.00, dur: 6 }, // A4
      { freq: 349.23, dur: 4 }, // F4
      { freq: 261.63, dur: 8 }  // C4
    ];

    const note = notes[index % notes.length];
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = note.freq;
    
    // Subtle detune LFO for chorus/ethereal effect
    const detuneLfo = this.ctx.createOscillator();
    detuneLfo.type = 'sine';
    detuneLfo.frequency.value = 0.5;
    const detuneGain = this.ctx.createGain();
    detuneGain.gain.value = 10;
    detuneLfo.connect(detuneGain);
    detuneGain.connect(osc.detune);
    detuneLfo.start(now);
    detuneLfo.stop(now + note.dur + 1);
    
    // Filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.gain);
    
    // Slow attack and release for ambient pad feel
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.04, now + note.dur * 0.4);
    gainNode.gain.setValueAtTime(0.04, now + note.dur * 0.6);
    gainNode.gain.linearRampToValueAtTime(0, now + note.dur);
    
    osc.start(now);
    osc.stop(now + note.dur);
    
    // Schedule next note with slight overlap
    this.ambientLoopTimeout = window.setTimeout(() => {
      this.playAmbientSpideyNote(index + 1);
    }, (note.dur * 0.6) * 1000);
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

    if (!this.isPlayingAmbient) {
      this.isPlayingAmbient = true;
      this.playAmbientSpideyNote(0);
    }
  }

  playBlip(type: 'click' | 'open' | 'close' | 'type' | 'easteregg') {
    if (!this.ctx) return;
    
    // Resume context if needed
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);
    
    const now = this.ctx.currentTime;
    
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
      gainNode.gain.setValueAtTime(0.05, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'open') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
      gainNode.gain.setValueAtTime(0.03, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'close') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
      gainNode.gain.setValueAtTime(0.03, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'type') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600 + Math.random() * 200, now);
      gainNode.gain.setValueAtTime(0.02, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'easteregg') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      osc.frequency.setValueAtTime(880, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.3);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    }
  }

  playSpideyTheme() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    // Spiderman Theme Motif (approximate Notes)
    // C4, E4, G4, G4, B4, A4, F4, C4
    const notes = [
      { freq: 261.63, time: 0, dur: 0.2 },
      { freq: 329.63, time: 0.2, dur: 0.2 },
      { freq: 392.00, time: 0.4, dur: 0.4 },
      { freq: 392.00, time: 0.8, dur: 0.2 },
      { freq: 493.88, time: 1.0, dur: 0.2 },
      { freq: 440.00, time: 1.2, dur: 0.4 },
      { freq: 349.23, time: 1.6, dur: 0.2 },
      { freq: 261.63, time: 1.8, dur: 0.6 }
    ];

    const now = this.ctx.currentTime;
    
    notes.forEach(note => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.value = note.freq;
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      gainNode.gain.setValueAtTime(0, now + note.time);
      gainNode.gain.linearRampToValueAtTime(0.1, now + note.time + 0.05);
      gainNode.gain.setValueAtTime(0.1, now + note.time + note.dur - 0.05);
      gainNode.gain.linearRampToValueAtTime(0, now + note.time + note.dur);
      
      osc.start(now + note.time);
      osc.stop(now + note.time + note.dur);
    });
  }

  fadeOut() {
    if (!this.ctx || !this.gain) return;
    this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(100, this.ctx.currentTime, 0.5);
    }
    
    this.isPlayingAmbient = false;
    if (this.ambientLoopTimeout !== null) {
      clearTimeout(this.ambientLoopTimeout);
      this.ambientLoopTimeout = null;
    }
  }
}

export const audioEngine = new AudioEngine();
