import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { AppService, Goals } from './app.service';

interface CalendarCell {
  date: Date | null;
  iso?: string;
  label?: number;
  hasData: boolean;
  totals: { water: number; calories: number; protein: number; fat: number; carbs: number };
  isToday: boolean;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule],
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
  month = '';
  year = 0;
  weekdays = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Ni'];
  weeks: CalendarCell[][] = [];
  goals: Goals | null = null;

  constructor(private service: AppService, private router: Router) {}

  ngOnInit(): void {
    this.goals = this.service.loadGoals();
    if (!this.goals) {
      this.router.navigateByUrl('/setup');
      return;
    }

    this.buildCalendar(new Date());
  }

  openDay(date: string): void {
    this.router.navigate(['/day', date]);
  }

  private buildCalendar(reference: Date): void {
    const month = reference.getMonth();
    const year = reference.getFullYear();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    const offset = (firstOfMonth.getDay() + 6) % 7; // Monday start
    const totalDays = lastOfMonth.getDate();
    const storageDays = this.service.getDays();
    const todayIso = new Date().toISOString().slice(0, 10);

    const cells: CalendarCell[] = [];
    for (let i = 0; i < offset; i++) {
      cells.push({
        date: null,
        hasData: false,
        totals: { water: 0, calories: 0, protein: 0, fat: 0, carbs: 0 },
        isToday: false,
      });
    }

    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      const iso = date.toISOString().slice(0, 10);
      const stored = storageDays.find((item) => item.date === iso);
      const totals = stored
        ? {
            water: stored.water,
            calories: stored.meals.reduce((sum, meal) => sum + meal.calories, 0),
            protein: stored.meals.reduce((sum, meal) => sum + meal.protein, 0),
            fat: stored.meals.reduce((sum, meal) => sum + meal.fat, 0),
            carbs: stored.meals.reduce((sum, meal) => sum + meal.carbs, 0),
          }
        : { water: 0, calories: 0, protein: 0, fat: 0, carbs: 0 };

      cells.push({
        date,
        iso,
        label: day,
        hasData: !!stored,
        totals,
        isToday: iso === todayIso,
      });
    }

    while (cells.length % 7 !== 0) {
      cells.push({
        date: null,
        hasData: false,
        totals: { water: 0, calories: 0, protein: 0, fat: 0, carbs: 0 },
        isToday: false,
      });
    }

    this.weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
      this.weeks.push(cells.slice(i, i + 7));
    }

    this.month = reference.toLocaleString('pl-PL', { month: 'long' });
    this.year = year;
  }
}
