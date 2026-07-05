import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ChallengeService, Category, DayChecks } from './challenge.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent implements OnInit {
  systemState: 'locked' | 'booting' | 'rejected' | 'loaded' = 'locked';
  bootProgress = 0;
  soundEnabled = true;
  
  currentDay = 1;
  categories: Category[] = [];
  dayPills = Array.from({ length: 30 }, (_, i) => i + 1);
  
  showLevelUp = false;
  levelUpMessage = '';

  constructor(
    private challengeService: ChallengeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Initial state
    this.currentDay = this.challengeService.getCurrentDay();
    this.categories = this.challengeService.getCategories();
    this.soundEnabled = this.challengeService.isSoundEnabled();
  }

  acceptQuest(): void {
    this.systemState = 'booting';
    this.cdr.markForCheck();

    this.challengeService.loadAudio().then(() => {
      this.bootProgress = 0;
      const interval = setInterval(() => {
        this.bootProgress += Math.random() * 12 + 5;
        if (this.bootProgress > 90) this.bootProgress = 90;
        this.cdr.markForCheck();
      }, 120);

      setTimeout(() => {
        clearInterval(interval);
        this.bootProgress = 100;
        this.cdr.markForCheck();

        setTimeout(() => {
          this.challengeService.playSound('boot');
          this.systemState = 'loaded';
          this.cdr.markForCheck();
        }, 450);
      }, 1000);
    });
  }

  rejectQuest(): void {
    this.systemState = 'rejected';
    this.cdr.markForCheck();
  }

  toggleSound(): void {
    this.soundEnabled = !this.soundEnabled;
    this.challengeService.setSoundEnabled(this.soundEnabled);
    this.cdr.markForCheck();
  }

  changeDay(day: number): void {
    this.currentDay = day;
    this.challengeService.setCurrentDay(day);
    this.cdr.markForCheck();
  }

  range(start: number, end: number): number[] {
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  getDayStatus(day: number): 'empty' | 'partial' | 'completed' {
    return this.challengeService.getDayStatus(day);
  }

  getDateDisplay(): string {
    return this.challengeService.getDateDisplay(this.currentDay);
  }

  getCurrentQuote(): string {
    return this.challengeService.getQuoteForDay(this.currentDay);
  }

  getXPPercent(): number {
    const total = this.challengeService.getTotalTasksForDay(this.currentDay);
    if (total === 0) return 0;
    const done = this.challengeService.getDoneTasksForDay(this.currentDay);
    return (done / total) * 100;
  }

  getDoneCount(): number {
    return this.challengeService.getDoneTasksForDay(this.currentDay);
  }

  getTotalCount(): number {
    return this.challengeService.getTotalTasksForDay(this.currentDay);
  }

  toggleTask(catId: string, taskIndex: number): void {
    const wasAllDone = this.getDoneCount() === this.getTotalCount();
    const nowChecked = this.challengeService.toggleTask(catId, taskIndex, this.currentDay);
    
    if (nowChecked) {
      this.challengeService.playSound('check');
    } else {
      this.challengeService.playSound('uncheck');
    }

    this.cdr.markForCheck();

    // Check if all tasks now done
    const totalNow = this.getTotalCount();
    const doneNow = this.getDoneCount();
    if (!wasAllDone && doneNow === totalNow) {
      setTimeout(() => this.showLevelUpPopup(), 400);
    }
  }

  private showLevelUpPopup(): void {
    this.levelUpMessage = `Day ${this.currentDay} complete! All quests cleared!`;
    this.showLevelUp = true;
    this.challengeService.playSound('levelup');
    this.cdr.markForCheck();

    setTimeout(() => {
      this.showLevelUp = false;
      this.cdr.markForCheck();

      // Auto-advance to next day
      if (this.currentDay < 30) {
        this.currentDay++;
        this.challengeService.setCurrentDay(this.currentDay);
        this.cdr.markForCheck();

        setTimeout(() => {
          this.challengeService.playSound('boot');
        }, 300);
      }
    }, 2600);
  }

  changeCurrentDay(delta: number): void {
    const newDay = this.currentDay + delta;
    if (newDay >= 1 && newDay <= 30) {
      this.changeDay(newDay);
    }
  }

  getDayChecks(day: number): DayChecks {
    return this.challengeService.getDayChecks(day);
  }

  getCategoryProgress(cat: Category, day: number): { done: number; total: number; percent: number } {
    const checks = this.getDayChecks(day);
    const catChecks = checks[cat.id] || [];
    const total = cat.tasks.length;
    const done = catChecks.filter(Boolean).length;
    return { done, total, percent: total > 0 ? (done / total) * 100 : 0 };
  }

  getTaskXP(taskIndex: number): number {
    return 10 + taskIndex * 5;
  }

  isTaskDone(catId: string, taskIndex: number): boolean {
    const checks = this.getDayChecks(this.currentDay);
    return checks[catId]?.[taskIndex] || false;
  }

  getGlobalTaskIndex(catIndex: number, taskIndex: number): number {
    let idx = 1;
    for (let i = 0; i < catIndex; i++) {
      idx += this.categories[i].tasks.length;
    }
    return idx + taskIndex;
  }
}
