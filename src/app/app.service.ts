import { Injectable } from '@angular/core';

export interface Goals {
  water: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface MealEntry {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface DayData {
  date: string;
  water: number;
  meals: MealEntry[];
}

export interface CalendarDay {
  date: string;
  label: string;
  hasData: boolean;
  totals: {
    water: number;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AppService {
  private goalsKey = 'wcaleNieFitatu-goals';
  private daysKey = 'wcaleNieFitatu-days';

  loadGoals(): Goals | null {
    return this.loadLocal<Goals>(this.goalsKey);
  }

  saveGoals(goals: Goals): void {
    localStorage.setItem(this.goalsKey, JSON.stringify(goals));
  }

  hasGoals(): boolean {
    return !!this.loadGoals();
  }

  loadDay(date: string): DayData {
    const day = this.getDays().find((item) => item.date === date);
    return day ?? { date, water: 0, meals: [] };
  }

  saveDay(day: DayData): void {
    const days = this.getDays().filter((item) => item.date !== day.date);
    days.unshift(day);
    localStorage.setItem(this.daysKey, JSON.stringify(days));
  }

  getDays(): DayData[] {
    return this.loadLocal<DayData[]>(this.daysKey) ?? [];
  }

  clearAll(): void {
    localStorage.removeItem(this.goalsKey);
    localStorage.removeItem(this.daysKey);
  }

  getCalendarDays(count = 21): CalendarDay[] {
    const storedDays = this.getDays();
    const result: CalendarDay[] = [];
    const today = new Date();

    for (let offset = 0; offset < count; offset++) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const iso = date.toISOString().slice(0, 10);
      const storedDay = storedDays.find((item) => item.date === iso);
      const totals = storedDay
        ? this.sumTotals(storedDay)
        : { water: 0, calories: 0, protein: 0, fat: 0, carbs: 0 };
      result.push({
        date: iso,
        label: date.toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'numeric' }),
        hasData: !!storedDay,
        totals,
      });
    }

    return result;
  }

  private sumTotals(day: DayData) {
    return day.meals.reduce(
      (totals, meal) => ({
        water: day.water,
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        fat: totals.fat + meal.fat,
        carbs: totals.carbs + meal.carbs,
      }),
      { water: day.water, calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }

  private loadLocal<T>(key: string): T | null {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
}
