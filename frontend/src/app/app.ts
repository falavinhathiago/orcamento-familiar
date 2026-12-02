import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NotificacaoService } from './core/services/notificacao.service';
import { CompetenciaSeletor } from './shared/competencia-seletor/competencia-seletor';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CompetenciaSeletor],
  templateUrl: './app.html',
})
export class App {
  protected readonly notificacao = inject(NotificacaoService);

  protected readonly menu = [
    { rota: '/', rotulo: 'Painel', exato: true },
    { rota: '/lancamentos', rotulo: 'Lançamentos', exato: false },
    { rota: '/orcamentos', rotulo: 'Orçamentos', exato: false },
    { rota: '/categorias', rotulo: 'Categorias', exato: false },
  ];
}
