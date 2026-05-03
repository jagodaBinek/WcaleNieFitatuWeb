import { Routes } from '@angular/router';
import { SetupComponent } from './setup.component';
import { CalendarComponent } from './calendar.component';
import { DayComponent } from './day.component';
import { SettingsComponent } from './settings.component';

export const routes: Routes = [
  { path: 'setup', component: SetupComponent },
  { path: 'calendar', component: CalendarComponent },
  { path: 'day/:date', component: DayComponent },
  { path: 'settings', component: SettingsComponent },
  { path: '', redirectTo: 'calendar', pathMatch: 'full' },
  { path: '**', redirectTo: 'calendar' },
];
