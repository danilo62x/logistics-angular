import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'pedidos', loadComponent: () => import('./pages/app/shipments.component').then((m) => m.ShipmentsPageComponent) },
      { path: 'rotas', loadComponent: () => import('./pages/app/routes.component').then((m) => m.RoutesPageComponent) },
      { path: 'mapa', loadComponent: () => import('./pages/app/live-map.component').then((m) => m.LiveMapPageComponent) },
      { path: 'motoristas', loadComponent: () => import('./pages/app/drivers.component').then((m) => m.DriversPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'rastrear', loadComponent: () => import('./pages/public/track.component').then((m) => m.TrackPageComponent) },
      { path: 'servicos', loadComponent: () => import('./pages/public/services.component').then((m) => m.ServicesPageComponent) },
      { path: 'cotacao', loadComponent: () => import('./pages/public/quote.component').then((m) => m.QuotePageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
