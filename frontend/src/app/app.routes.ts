import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
    title: 'Painel',
  },
  {
    path: 'lancamentos',
    loadComponent: () => import('./features/lancamentos/lancamentos').then((m) => m.Lancamentos),
    title: 'Lançamentos',
  },
  {
    path: 'orcamentos',
    loadComponent: () => import('./features/orcamentos/orcamentos').then((m) => m.Orcamentos),
    title: 'Orçamentos',
  },
  {
    path: 'categorias',
    loadComponent: () => import('./features/categorias/categorias').then((m) => m.Categorias),
    title: 'Categorias',
  },
  { path: '**', redirectTo: '' },
];
