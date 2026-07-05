import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private audioCtx: AudioContext | null = null;
  private soundBuffer: AudioBuffer | null = null;
  private loadPromise: Promise<AudioBuffer | null> | null = null;

  constructor() {}

  private getContext(): AudioContext {
    if (!this.audioCtx) {
      this.audioCtx = new (window as any).AudioContext || new (window as any).webkitAudioContext();
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    }
    return this.audioCtx;
  }

  loadSound(): Promise<AudioBuffer | null> {
    if (this.loadPromise) return this.loadPromise;
    
    this.loadPromise = fetch('sl-system.mp3')
      .then(r => r.arrayBuffer())
      .then(buf => this.getContext().decodeAudioData(buf))
      .then(decoded => {
        this.soundBuffer = decoded;
        return decoded;
      })
      .catch(e => {
        console.warn('Sound load failed:', e);
        return null;
      });
    
    return this.loadPromise;
  }

  private playOnce(volume: number = 1.0, delaySeconds: number = 0, duration: number | null = null): void {
    const ac = this.getContext();
    if (!this.soundBuffer) return;

    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = this.soundBuffer;

    gain.gain.setValueAtTime(volume, ac.currentTime + delaySeconds);
    src.connect(gain);
    gain.connect(ac.destination);

    if (duration !== null) {
      const stopTime = ac.currentTime + delaySeconds + duration;
      gain.gain.setValueAtTime(volume, stopTime - 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);
      src.start(ac.currentTime + delaySeconds, 0, duration);
      src.stop(stopTime + 0.1);
    } else {
      src.start(ac.currentTime + delaySeconds);
    }
  }

  private withSound(fn: () => void): void {
    if (this.soundBuffer) {
      fn();
      return;
    }
    this.loadSound().then(() => {
      if (this.soundBuffer) fn();
    });
  }

  /** Play boot sound - full notification on app load */
  playBoot(): void {
    this.withSound(() => {
      this.playOnce(1.0, 0);
    });
  }

  /** Play check sound - when task is completed */
  playCheck(): void {
    this.withSound(() => {
      this.playOnce(1.0, 0, 0.45);
    });
  }

  /** Play uncheck sound - when task is unchecked */
  playUncheck(): void {
    this.withSound(() => {
      this.playOnce(0.5, 0, 0.25);
    });
  }

  /** Play level up sound - 2x chime when all tasks done */
  playLevelUp(): void {
    this.withSound(() => {
      this.playOnce(1.0, 0);
      this.playOnce(0.85, 0.65);
    });
  }
}
