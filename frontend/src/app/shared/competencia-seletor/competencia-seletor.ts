import { Component, inject } from '@angular/core';
import { CompetenciaStore } from '../../core/state/competencia.store';

@Component({
  selector: 'app-competencia-seletor',
  template: `
    <div class="competencia-seletor">
      <button type="button" class="btn-icone" (click)="store.anterior()" aria-label="Mês anterior">
        &#8249;
      </button>
      <span class="competencia-rotulo">{{ store.rotulo() }}</span>
      <button type="button" class="btn-icone" (click)="store.proxima()" aria-label="Próximo mês">
        &#8250;
      </button>
    </div>
  `,
})
export class CompetenciaSeletor {
  protected readonly store = inject(CompetenciaStore);
}
