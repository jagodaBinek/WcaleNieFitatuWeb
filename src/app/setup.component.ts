import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService, Goals } from './app.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-setup',
  templateUrl: './setup.component.html',
  styleUrls: ['./setup.component.css']
})
export class SetupComponent {
  goals: Goals = {
    water: 2,
    calories: 2000,
    protein: 100,
    fat: 70,
    carbs: 250,
  };

  constructor(private service: AppService, private router: Router) {
    if (this.service.hasGoals()) {
      this.router.navigateByUrl('/calendar');
    }
  }

  saveGoals(): void {
    this.service.saveGoals(this.goals);
    this.router.navigateByUrl('/calendar');
  }
}
