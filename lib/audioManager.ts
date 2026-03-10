'use client';

type OscType = OscillatorType;

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private volume: number = 0.5;
  private currentLoop: ReturnType<typeof setInterval> | null = null;
  private loopNodes: Array<OscillatorNode | AudioBufferSourceNode> = [];
  private musicPlaying: string = '';
  private initialized: boolean = false;

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;
    } catch {
      console.warn('Web Audio API not available');
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx!.currentTime, 0.1);
    }
  }

  getVolume(): number {
    return this.volume;
  }

  private ensureInit() {
    if (!this.initialized) this.init();
    if (!this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  private playNote(
    freq: number,
    startTime: number,
    duration: number,
    gainValue: number = 0.3,
    type: OscType = 'sine'
  ) {
    if (!this.ctx || !this.masterGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.frequency.value = freq;
      osc.type = type;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(gainValue, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
      this.loopNodes.push(osc);
    } catch {
      // Ignore audio errors
    }
  }

  stopAll() {
    if (this.currentLoop) {
      clearInterval(this.currentLoop);
      this.currentLoop = null;
    }
    this.loopNodes.forEach(n => {
      try { n.stop(); } catch { /* already stopped */ }
    });
    this.loopNodes = [];
    this.musicPlaying = '';
  }

  playMenuMusic() {
    if (!this.ensureInit()) return;
    if (this.musicPlaying === 'menu') return;
    this.stopAll();
    this.musicPlaying = 'menu';

    // C major arpeggio: C4, E4, G4, C5, G4, E4
    const C4 = 261.63, E4 = 329.63, G4 = 392, C5 = 523.25;
    const notes = [C4, E4, G4, C5, G4, E4];
    const noteDur = 0.3;
    const stepTime = 0.35;
    const loopDur = notes.length * stepTime + 0.2;

    const playLoop = () => {
      if (!this.ctx || this.musicPlaying !== 'menu') return;
      const now = this.ctx.currentTime;
      notes.forEach((freq, i) => {
        this.playNote(freq, now + i * stepTime, noteDur, 0.15, 'sine');
      });
    };

    playLoop();
    this.currentLoop = setInterval(playLoop, loopDur * 1000);
  }

  playGameMusic() {
    if (!this.ensureInit()) return;
    if (this.musicPlaying === 'game') return;
    this.stopAll();
    this.musicPlaying = 'game';

    // G major scale run: G4, A4, B4, C5, B4, A4, G4, F4
    const G4 = 392, A4 = 440, B4 = 493.88, C5 = 523.25, F4 = 349.23;
    const notes = [G4, A4, B4, C5, B4, A4, G4, F4];
    const noteDur = 0.2;
    const stepTime = 0.22;
    const loopDur = notes.length * stepTime + 0.1;

    const playLoop = () => {
      if (!this.ctx || this.musicPlaying !== 'game') return;
      const now = this.ctx.currentTime;
      notes.forEach((freq, i) => {
        this.playNote(freq, now + i * stepTime, noteDur, 0.12, 'triangle');
      });
    };

    playLoop();
    this.currentLoop = setInterval(playLoop, loopDur * 1000);
  }

  playLevelComplete() {
    if (!this.ensureInit()) return;
    this.stopAll();
    if (!this.ctx) return;

    // Ascending: C4, E4, G4, C5, E5
    const notes = [261.63, 329.63, 392, 523.25, 659.25];
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      this.playNote(freq, now + i * 0.2, 0.4, 0.35, 'triangle');
    });
    // Chord at end
    [523.25, 659.25, 783.99].forEach(freq => {
      this.playNote(freq, now + notes.length * 0.2, 0.8, 0.25, 'sine');
    });
  }

  playGameWin() {
    if (!this.ensureInit()) return;
    this.stopAll();
    if (!this.ctx) return;

    // Victory fanfare: C4→E4→G4→C5→E5→G5→C6
    const notes = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      this.playNote(freq, now + i * 0.18, 0.5, 0.3, 'triangle');
    });
    // Big chord
    [523.25, 659.25, 783.99, 1046.5].forEach(freq => {
      this.playNote(freq, now + notes.length * 0.18 + 0.1, 1.5, 0.2, 'sine');
    });
  }

  playCorrect() {
    if (!this.ensureInit()) return;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playNote(659.25, now, 0.1, 0.3, 'sine');       // E5
    this.playNote(783.99, now + 0.1, 0.15, 0.35, 'sine'); // G5
  }

  playWrong() {
    if (!this.ensureInit()) return;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playNote(261.63, now, 0.15, 0.4, 'sawtooth');      // C4
    this.playNote(246.94, now + 0.15, 0.2, 0.3, 'sawtooth'); // B3
  }

  playTurnJingle() {
    if (!this.ensureInit()) return;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // G4, B4, D5
    [392, 493.88, 587.33].forEach((freq, i) => {
      this.playNote(freq, now + i * 0.12, 0.15, 0.25, 'sine');
    });
  }

  playCountdown() {
    if (!this.ensureInit()) return;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playNote(440, now, 0.1, 0.25, 'square');
  }

  playPowerUp() {
    if (!this.ensureInit()) return;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playNote(freq, now + i * 0.08, 0.12, 0.2, 'triangle');
    });
  }
}

// Singleton
const audioManager = typeof window !== 'undefined' ? new AudioManager() : null;

export function getAudioManager(): AudioManager | null {
  return audioManager;
}

export default AudioManager;
