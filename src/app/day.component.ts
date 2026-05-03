import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AppService, DayData, Goals, MealEntry } from './app.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-day',
  templateUrl: './day.component.html',
  styleUrls: ['./day.component.css']
})
export class DayComponent implements OnInit {
  date = '';
  day: DayData = { date: '', water: 0, meals: [] };
  goals: Goals | null = null;

  waterAdd = 0.25;
  mealName = '';
  mealCalories = 0;
  mealProtein = 0;
  mealFat = 0;
  mealCarbs = 0;

  constructor(
    private service: AppService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.goals = this.service.loadGoals();
    if (!this.goals) {
      this.router.navigateByUrl('/setup');
      return;
    }

    const dateParam = this.route.snapshot.paramMap.get('date');
    this.date = dateParam ?? new Date().toISOString().slice(0, 10);
    this.day = this.service.loadDay(this.date);
  }

  addWater(): void {
    this.day.water = Math.max(0, this.day.water + this.waterAdd);
    this.saveDay();
  }

  addMeal(): void {
    if (!this.mealName.trim() || this.mealCalories <= 0) {
      return;
    }

    const meal: MealEntry = {
      name: this.mealName.trim(),
      calories: this.mealCalories,
      protein: this.mealProtein,
      fat: this.mealFat,
      carbs: this.mealCarbs,
    };

    this.day.meals = [...this.day.meals, meal];
    this.saveDay();
    this.resetMealForm();
  }

  removeMeal(index: number): void {
    this.day.meals.splice(index, 1);
    this.day.meals = [...this.day.meals];
    this.saveDay();
  }

  saveDay(): void {
    this.service.saveDay(this.day);
  }

  get totals() {
    return this.day.meals.reduce(
      (totals, meal) => ({
        water: this.day.water,
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        fat: totals.fat + meal.fat,
        carbs: totals.carbs + meal.carbs,
      }),
      { water: this.day.water, calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }

  get remaining(): { water: number; calories: number; protein: number; fat: number; carbs: number } {
    const goals = this.goals ?? { water: 0, calories: 0, protein: 0, fat: 0, carbs: 0 };

    return {
      water: Number((goals.water - this.totals.water).toFixed(1)),
      calories: goals.calories - this.totals.calories,
      protein: goals.protein - this.totals.protein,
      fat: goals.fat - this.totals.fat,
      carbs: goals.carbs - this.totals.carbs,
    };
  }

  private resetMealForm(): void {
    this.mealName = '';
    this.mealCalories = 0;
    this.mealProtein = 0;
    this.mealFat = 0;
    this.mealCarbs = 0;
  }
}
