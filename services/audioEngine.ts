import { Pitch, StringTuning } from '../types';

// Frequencies defined at Octave 3 (Tenor/Low Female range)
const BASE_FREQUENCIES: Record<Pitch, number> = {
  [Pitch.C]: 130.81,
  [Pitch.CSharp]: 138.59,
  [Pitch.D]: 146.83,
  [Pitch.DSharp]: 155.56,
  [Pitch.E]: 164.81,
  [Pitch.F]: 174.61,
  [Pitch.FSharp]: 185.00,
  [Pitch.G]: 196.00,
  [Pitch.GSharp]: 207.65,
  [Pitch.A]: 220.00,
  [Pitch.ASharp]: 233.08,
  [Pitch.B]: 246.94,
};

// Just Intonation Ratios for Indian Classical Music
const RATIOS = {
  Sa: 1,
  Re_flat: 256/243, 
  Re: 9/8, 
  Ga_flat: 32/27, 
  Ga: 5/4, 
  Ma: 4/3, 
  Ma_sharp: 45/32, 
  Pa: 3/2, 
  Dha_flat: 128/81, 
  Dha: 5/3, 
  Ni_flat: 16/9, 
  Ni: 15/8, 
  Sa_High: 2
};

class TaanpuraEngine {
  private audioContext: AudioContext | null = null;
  private isPlaying: boolean = false;
  private nextNoteTime: number = 0;
  private currentNoteIndex: number = 0;
  private timerID: number | null = null;
  
  // Master Chain
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  
  // Settings
  private baseFreq: number = BASE_FREQUENCIES[Pitch.C];
  private tuning: StringTuning = StringTuning.Pa;
  private tempo: number = 50; 
  private volume: number = 0.5;
  private fineTune: number = 0;
  private baseOctave: number = 2; // Default to 2 (Low/Male) per user request
  
  // Callback for UI
  private onPluck: ((stringIndex: number) => void) | null = null;

  constructor() {}

  public setOnPluck(callback: (index: number) => void) {
    this.onPluck = callback;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.audioContext) {
        // Ramp to new volume to prevent clicks
        this.masterGain.gain.setTargetAtTime(this.volume, this.audioContext.currentTime, 0.1);
    }
  }

  public setTempo(tempo: number) {
    this.tempo = tempo;
  }

  public setFineTune(cents: number) {
    this.fineTune = cents;
  }

  public setPitch(pitch: Pitch) {
    this.baseFreq = BASE_FREQUENCIES[pitch];
  }

  public setTuning(tuning: StringTuning) {
    this.tuning = tuning;
  }

  public setBaseOctave(octave: number) {
    this.baseOctave = octave;
  }

  public async start() {
    if (this.isPlaying) return;
    await this.initAudio();
    
    // Reset master gain if it was faded out
    if (this.masterGain && this.audioContext) {
        this.masterGain.gain.cancelScheduledValues(this.audioContext.currentTime);
        this.masterGain.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
    }

    this.isPlaying = true;
    this.currentNoteIndex = 0;
    this.nextNoteTime = this.audioContext!.currentTime + 0.1; // Small buffer
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerID !== null) {
      clearTimeout(this.timerID);
      this.timerID = null;
    }
    // Fade out master to avoid clicks
    if (this.masterGain && this.audioContext) {
        this.masterGain.gain.cancelScheduledValues(this.audioContext.currentTime);
        this.masterGain.gain.setTargetAtTime(0, this.audioContext.currentTime, 0.2);
    }
  }

  public async pluckString(index: number) {
    await this.initAudio();
    
    // Ensure volume is up if plucking while stopped or fading out
    if (this.masterGain && this.audioContext) {
         this.masterGain.gain.cancelScheduledValues(this.audioContext.currentTime);
         // If we are currently stopped, ensure volume is up for the pluck
         // If we are playing, the volume should already be correct, but this safety check doesn't hurt
         if (!this.isPlaying || this.masterGain.gain.value < 0.01) {
             this.masterGain.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
         }
    }

    // Play immediately, slightly ahead to ensure scheduling works
    this.scheduleNote(index, this.audioContext!.currentTime + 0.05);
  }

  private async initAudio() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    
    if (!this.masterGain) {
        // Setup Master Chain with Compression for consistency
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = this.volume;
        
        this.compressor = this.audioContext.createDynamicsCompressor();
        this.compressor.threshold.value = -12;
        this.compressor.knee.value = 30;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.05;
        this.compressor.release.value = 0.25;

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.audioContext.destination);
    }
  }

  private scheduler() {
    if (!this.isPlaying || !this.audioContext) return;

    const lookahead = 0.1; 
    while (this.nextNoteTime < this.audioContext.currentTime + lookahead) {
      this.scheduleNote(this.currentNoteIndex, this.nextNoteTime);
      this.nextNoteTime += this.calculateInterval();
      this.currentNoteIndex++;
      if (this.currentNoteIndex > 3) {
        this.currentNoteIndex = 0;
      }
    }
    this.timerID = window.setTimeout(() => this.scheduler(), 25);
  }

  private calculateInterval() {
    const min = 0.5;
    const max = 2.5;
    const percent = (this.tempo - 1) / 99; 
    return max - (percent * (max - min));
  }

  private getFrequencyForString(index: number): number {
    const centsFactor = Math.pow(2, this.fineTune / 1200);
    
    // Calculate global octave multiplier relative to the definitions in BASE_FREQUENCIES (which are Octave 3)
    // If baseOctave is 2 (Low), multiplier is 0.5.
    const octaveMultiplier = Math.pow(2, this.baseOctave - 3);

    // Base Freq is treated as the "Root" (Low Sa).
    const Sa_Low = this.baseFreq * octaveMultiplier * centsFactor;
    const Sa_Mid = Sa_Low * 2;

    // String 4 (Kharaj/Bass): Fundamental
    if (index === 3) return Sa_Low; 
    
    // Strings 2 & 3 (Jodi): Middle Sa
    if (index === 1 || index === 2) return Sa_Mid;

    // String 1 (Pancham): Variable
    if (index === 0) {
      switch (this.tuning) {
        case StringTuning.Pa: return Sa_Low * RATIOS.Pa; 
        case StringTuning.Ma: return Sa_Low * RATIOS.Ma;
        case StringTuning.Ni: return Sa_Low * RATIOS.Ni;
        case StringTuning.Sa: return Sa_Mid;
      }
      return Sa_Low * RATIOS.Pa;
    }
    return Sa_Low;
  }

  private scheduleNote(index: number, time: number) {
    if (!this.audioContext || !this.masterGain) return;
    const ctx = this.audioContext;
    const freq = this.getFrequencyForString(index);
    
    // Notes ring much longer than the interval between them
    const duration = 7.0; 

    // UI Feedback
    const delayMs = (time - ctx.currentTime) * 1000;
    setTimeout(() => {
        if(this.onPluck) this.onPluck(index);
    }, Math.max(0, delayMs));

    // --- SYNTHESIS PATCH ---
    const voiceGain = ctx.createGain();
    voiceGain.connect(this.masterGain);

    // Amplitude Envelope
    voiceGain.gain.setValueAtTime(0, time);
    voiceGain.gain.linearRampToValueAtTime(1.0, time + 0.05);
    voiceGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    // 1. FUNDAMENTAL OSCILLATOR (Body)
    const fundOsc = ctx.createOscillator();
    fundOsc.type = 'triangle'; 
    fundOsc.frequency.value = freq;
    
    const fundGain = ctx.createGain();
    fundGain.gain.value = 0.4;
    fundOsc.connect(fundGain);
    fundGain.connect(voiceGain);
    
    fundOsc.start(time);
    fundOsc.stop(time + duration);

    // 2. JIVARI OSCILLATOR (The Buzz)
    const buzzOsc = ctx.createOscillator();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.value = freq;
    
    // Resonant Lowpass Filter (Jivari simulation)
    const jivariFilter = ctx.createBiquadFilter();
    jivariFilter.type = 'lowpass';
    jivariFilter.Q.value = 5; 
    
    // Sweep
    jivariFilter.frequency.setValueAtTime(freq * 10, time); 
    jivariFilter.frequency.exponentialRampToValueAtTime(freq, time + duration * 0.7);

    const buzzGain = ctx.createGain();
    buzzGain.gain.value = 0.3; 

    buzzOsc.connect(jivariFilter);
    jivariFilter.connect(buzzGain);
    
    // 3. BODY RESONANCE FILTER
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.value = 450; 
    bodyFilter.Q.value = 1.0;
    bodyFilter.gain.value = 3; 

    buzzGain.connect(bodyFilter);
    bodyFilter.connect(voiceGain);
    
    buzzOsc.start(time);
    buzzOsc.stop(time + duration);

    // 4. SHIMMER / BEATING
    const detuneOsc = ctx.createOscillator();
    detuneOsc.type = 'sawtooth';
    detuneOsc.frequency.value = freq * 1.0015; 
    
    const detuneFilter = ctx.createBiquadFilter();
    detuneFilter.type = 'lowpass';
    detuneFilter.frequency.value = freq * 4; 
    
    const detuneGain = ctx.createGain();
    detuneGain.gain.value = 0.15;
    
    detuneOsc.connect(detuneFilter);
    detuneFilter.connect(detuneGain);
    detuneGain.connect(voiceGain);

    detuneOsc.start(time);
    detuneOsc.stop(time + duration);

    // 5. TRANSIENT (Pluck Attack)
    const clickOsc = ctx.createOscillator();
    clickOsc.type = 'square';
    clickOsc.frequency.value = freq * 3; 
    
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.05, time);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);
    
    clickOsc.connect(clickGain);
    clickGain.connect(voiceGain);
    
    clickOsc.start(time);
    clickOsc.stop(time + 0.1);

    // Garbage collection
    setTimeout(() => {
        voiceGain.disconnect();
    }, (duration + 0.5) * 1000);
  }
}

export const audioEngine = new TaanpuraEngine();