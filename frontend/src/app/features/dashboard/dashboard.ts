import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CategoriasService } from '../../core/services/categorias.service';
import { LancamentosService } from '../../core/services/lancamentos.service';
import { ResumoService } from '../../core/services/resumo.service';
import { CompetenciaStore } from '../../core/state/competencia.store';
import { valor } from '../../core/utils/recurso';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly store = inject(CompetenciaStore);
  private readonly resumoService = inject(ResumoService);
  private readonly lancamentosService = inject(LancamentosService);
  private readonly categoriasService = inject(CategoriasService);

  protected readonly resumo = rxResource({
    params: () => this.store.competencia(),
    stream: ({ params }) => this.resumoService.obter(params),
  });

  protected readonly lancamentos = rxResource({
    params: () => this.store.competencia(),
    stream: ({ params }) => this.lancamentosService.listar(params),
  });

  private readonly categorias = rxResource({ stream: () => this.categoriasService.listar() });

  protected readonly categoriaPorId = computed(
    () => new Map((valor(this.categorias) ?? []).map((c) => [c.id, c])),
  );

  protected readonly ultimosLancamentos = computed(() =>
    (valor(this.lancamentos) ?? []).slice(0, 6),
  );

  protected readonly despesas = computed(() =>
    (valor(this.resumo)?.categorias ?? []).filter((c) => c.tipo === 'DESPESA'),
  );

  protected readonly receitas = computed(() =>
    (valor(this.resumo)?.categorias ?? []).filter((c) => c.tipo === 'RECEITA' && c.total > 0),
  );

  protected readonly graficoDespesas = computed(() => {
    const itens = this.despesas().filter((d) => d.total > 0);
    const total = itens.reduce((acc, d) => acc + d.total, 0);
    if (!total) return 'conic-gradient(var(--borda) 0 100%)';
    let acumulado = 0;
    const fatias = itens.map((d) => {
      const inicio = acumulado;
      acumulado += (d.total / total) * 100;
      return `${d.cor} ${inicio}% ${acumulado}%`;
    });
    return `conic-gradient(${fatias.join(', ')})`;
  });

  protected readonly percentualOrcadoUsado = computed(() => {
    const r = valor(this.resumo);
    if (!r?.totalOrcado) return null;
    const gastoOrcado = this.despesas()
      .filter((d) => d.limite !== null)
      .reduce((acc, d) => acc + d.total, 0);
    return (gastoOrcado / r.totalOrcado) * 100;
  });

  protected largura(percentual: number | null): number {
    return Math.min(percentual ?? 0, 100);
  }
}
