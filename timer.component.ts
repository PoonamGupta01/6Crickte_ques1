import { Component, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { BehaviorSubject, interval, Subject, switchMap, takeUntil, map, startWith } from 'rxjs';
import { TimerService } from '../timer.service';
import { AsyncPipe } from '@angular/common';  

@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [AsyncPipe],  
  template: `
    @if (secondsLeft$ | async; as seconds) {
      <div>
        Seconds left to deadline: {{ seconds }}
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TimerComponent implements OnDestroy {
  secondsLeft$ = new BehaviorSubject<number | null>(null);
  private destroy$ = new Subject<void>();

  constructor(private timerService: TimerService) {
    this.timerService.getInitialSecondsLeft()
      .pipe(
        switchMap(initial =>
          interval(1000).pipe(
            startWith(0),
            map(tick => Math.max(initial - tick, 0))
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(this.secondsLeft$);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
