import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    children: [
      { path: '', redirectTo: 'wallets', pathMatch: 'full' },
      {
        path: 'wallets',
        loadComponent: () => import('./features/dashboard/wallets/wallets.component').then(m => m.WalletsComponent),
      },
      {
        path: 'transfers',
        loadComponent: () => import('./features/dashboard/transfers/transfers.component').then(m => m.TransfersComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
