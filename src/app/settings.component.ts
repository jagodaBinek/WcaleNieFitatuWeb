import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AppService, Goals } from './app.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent {
  goals: Goals = {
    water: 2,
    calories: 2000,
    protein: 100,
    fat: 70,
    carbs: 250,
  };

  constructor(private service: AppService, private router: Router) {
    const storedGoals = this.service.loadGoals();
    if (storedGoals) {
      this.goals = storedGoals;
    } else {
      this.router.navigateByUrl('/setup');
    }
  }

  saveGoals(): void {
    this.service.saveGoals(this.goals);
    this.router.navigateByUrl('/calendar');
  }

  resetData(): void {
    const confirmed = confirm('Usunąć cele i historię dni? Ta operacja jest nieodwracalna.');
    if (confirmed) {
      this.service.clearAll();
      this.router.navigateByUrl('/setup');
    }
  }
}
