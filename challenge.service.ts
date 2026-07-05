import { Injectable } from '@angular/core';
import { AudioService } from './audio.service';

export interface Task {
  name: string;
}

export interface Category {
  id: string;
  icon: string;
  title: string;
  colorClass: string;
  tasks: Task[];
}

export interface DayChecks {
  [catId: string]: boolean[];
}

export interface ChallengeState {
  startDate: string;
  currentDay: number;
  categories: Category[];
  checks: { [day: number]: DayChecks };
}

@Injectable({
  providedIn: 'root'
})
export class ChallengeService {
  private readonly STORAGE_KEY = 'solo_challenge_v2';
  private state: ChallengeState = this.loadState();
  private soundEnabled = true;

  readonly QUOTES = [
    "I alone level up.",
    "Arise. The hunt begins.",
    "Every day is a new quest.",
    "Push past your limits.",
    "The weak perish. The strong survive.",
    "Your only competition is yesterday's self.",
    "Small steps today — Big changes tomorrow.",
    "Discipline is your superpower.",
    "Don't stop when you're tired. Stop when you're done.",
    "Fear is a choice. Courage is a habit.",
    "Rise every time you fall.",
    "The system rewards those who persist.",
    "Level up your mind, body, and soul.",
    "You are the main character of your story.",
    "Hard days build strong hunters.",
  ];

  readonly DEFAULT_CATEGORIES: Category[] = [
    {
      id: 'morning',
      icon: '☼',
      title: 'MORNING ROUTINE',
      colorClass: 'cat-morning',
      tasks: [
        { name: 'Wake up at 7.00 am' },
        { name: 'Drink a glass of water' },
        { name: '15 minute workout' },
        { name: 'Scripting / Journaling' },
      ]
    },
    {
      id: 'digital',
      icon: '⚙',
      title: 'DIGITAL DISCIPLINE',
      colorClass: 'cat-digital',
      tasks: [
        { name: 'No scrolling first hour after wake up' },
        { name: 'No unnecessary scrolling' },
        { name: 'Screen time under 3 hours' },
      ]
    },
    {
      id: 'health',
      icon: '❈',
      title: 'HEALTH',
      colorClass: 'cat-health',
      tasks: [
        { name: 'No sugar' },
        { name: 'Skin + hair care' },
        { name: 'No junk food' },
        { name: 'Drink 2L of water' },
      ]
    },
    {
      id: 'night',
      icon: '☾',
      title: 'NIGHT ROUTINE',
      colorClass: 'cat-night',
      tasks: [
        { name: 'Gratitude Journalling' },
        { name: '10 min Yoga before bed' },
        { name: 'Sleep before 11.00 pm' },
      ]
    },
    {
      id: 'future',
      icon: '▲',
      title: 'FUTURE BUILDING',
      colorClass: 'cat-future',
      tasks: [
        { name: '30 min English speaking practice' },
        { name: 'Study 2 hours' },
        { name: 'Read 10 pages' },
      ]
    },
  ];

  constructor(private audioService: AudioService) {}

  private loadState(): ChallengeState {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const iconMap: { [key: string]: string } = {
          'morning': '☼',
          'digital': '⚙',
          'health': '❈',
          'night': '☾',
          'future': '▲'
        };
        if (parsed.categories) {
          parsed.categories.forEach((cat: Category) => {
            if (iconMap[cat.id]) {
              cat.icon = iconMap[cat.id];
            }
          });
        }
        return parsed;
      }
    } catch (e) {}
    return this.buildDefaultState();
  }

  private buildDefaultState(): ChallengeState {
    const today = new Date();
    const checks: { [day: number]: DayChecks } = {};
    
    for (let d = 1; d <= 30; d++) {
      checks[d] = {};
      this.DEFAULT_CATEGORIES.forEach(cat => {
        checks[d][cat.id] = new Array(cat.tasks.length).fill(false);
      });
    }

    return {
      startDate: today.toISOString(),
      currentDay: 1,
      categories: JSON.parse(JSON.stringify(this.DEFAULT_CATEGORIES)),
      checks,
    };
  }

  saveState(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
  }

  getState(): ChallengeState {
    return this.state;
  }

  setState(newState: ChallengeState): void {
    this.state = newState;
    this.saveState();
  }

  getCurrentDay(): number {
    return this.state.currentDay;
  }

  setCurrentDay(day: number): void {
    this.state.currentDay = Math.max(1, Math.min(30, day));
    this.saveState();
  }

  getCategories(): Category[] {
    return this.state.categories;
  }

  private ensureDayChecks(day: number): DayChecks {
    if (!this.state.checks[day]) {
      this.state.checks[day] = {};
    }
    this.state.categories.forEach(cat => {
      if (!this.state.checks[day][cat.id]) {
        this.state.checks[day][cat.id] = new Array(cat.tasks.length).fill(false);
      } else if (this.state.checks[day][cat.id].length !== cat.tasks.length) {
        const old = this.state.checks[day][cat.id];
        this.state.checks[day][cat.id] = cat.tasks.map((_, i) => old[i] || false);
      }
    });
    return this.state.checks[day];
  }

  getDayChecks(day: number): DayChecks {
    return this.ensureDayChecks(day);
  }

  getTotalTasksForDay(day: number): number {
    let total = 0;
    this.state.categories.forEach(cat => total += cat.tasks.length);
    return total;
  }

  getDoneTasksForDay(day: number): number {
    const checks = this.ensureDayChecks(day);
    let done = 0;
    this.state.categories.forEach(cat => {
      (checks[cat.id] || []).forEach(v => { if (v) done++; });
    });
    return done;
  }

  getDayStatus(day: number): 'empty' | 'partial' | 'completed' {
    const total = this.getTotalTasksForDay(day);
    if (total === 0) return 'empty';
    const done = this.getDoneTasksForDay(day);
    if (done === 0) return 'empty';
    if (done === total) return 'completed';
    return 'partial';
  }

  toggleTask(catId: string, taskIndex: number, day: number): boolean {
    const checks = this.ensureDayChecks(day);
    checks[catId][taskIndex] = !checks[catId][taskIndex];
    this.saveState();
    return checks[catId][taskIndex];
  }

  playSound(type: 'check' | 'uncheck' | 'levelup' | 'boot'): void {
    if (!this.soundEnabled) return;
    if (type === 'check') this.audioService.playCheck();
    if (type === 'uncheck') this.audioService.playUncheck();
    if (type === 'levelup') this.audioService.playLevelUp();
    if (type === 'boot') this.audioService.playBoot();
  }

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  loadAudio(): Promise<AudioBuffer | null> {
    return this.audioService.loadSound();
  }

  getQuoteForDay(day: number): string {
    return this.QUOTES[(day - 1) % this.QUOTES.length];
  }

  getDateDisplay(day: number): string {
    const start = new Date(this.state.startDate);
    const dayDate = new Date(start);
    dayDate.setDate(start.getDate() + (day - 1));
    const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return dayDate.toLocaleDateString('en-GB', opts).toUpperCase();
  }

  updateCategory(catId: string, tasks: string[]): void {
    const cat = this.state.categories.find(c => c.id === catId);
    if (cat) {
      cat.tasks = tasks.map(name => ({ name }));
    }
  }

  resetDay(day: number): void {
    this.state.categories.forEach(cat => {
      this.ensureDayChecks(day);
      this.state.checks[day][cat.id] = new Array(cat.tasks.length).fill(false);
    });
    this.saveState();
  }
}
