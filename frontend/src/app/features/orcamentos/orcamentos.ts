import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { CategoriasService } from '../../core/services/categorias.service';
import { NotificacaoService } from '../../core/services/notificacao.service';
import { OrcamentosService } from '../../core/services/orcamentos.service';
import { ResumoService } from '../../core/services/resumo.service';
import {
  CompetenciaStore,
  deslocarCompetencia,
  rotuloCompetencia,
} from '../../core/state/competencia.store';

interface LinhaOrcamento {
  categoriaId: string;
  nome: string;
  cor: string;
  orcamentoId: string | null;
  limite: number | null;
  gasto: number;
}

@Component({
  selector: 'app-orcamentos',
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './orcamentos.html',
})
export class Orcamentos {
  protected readonly store = inject(CompetenciaStore);
  private readonly service = inject(OrcamentosService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly resumoService = inject(ResumoService);
  private readonly notificacao = inject(NotificacaoService);

  private readonly categorias = rxResource({
    stream: () => this.categoriasService.listar('DESPESA'),
  });
  private readonly orcamentos = rxResource({
    params: () => this.store.competencia(),
    stream: ({ params }) => this.service.listar(params),
  });
  private readonly resumo = rxResource({
    params: () => this.store.competencia(),
    stream: ({ params }) => this.resumoService.obter(params),
  });

  protected readonly linhas = computed<LinhaOrcamento[]>(() => {
    const orcamentos = new Map((this.orcamentos.value() ?? []).map((o) => [o.categoriaId, o]));
    const gastos = new Map(
      (this.resumo.value()?.categorias ?? []).map((c) => [c.categoriaId, c.total]),
    );
    return (this.categorias.value() ?? []).map((c) => ({
      categoriaId: c.id,
      nome: c.nome,
      cor: c.cor,
      orcamentoId: orcamentos.get(c.id)?.id ?? null,
      limite: orcamentos.get(c.id)?.limite ?? null,
      gasto: gastos.get(c.id) ?? 0,
    }));
  });

  protected readonly rascunho = linkedSignal<Record<string, string>>(() =>
    Object.fromEntries(this.linhas().map((l) => [l.categoriaId, l.limite?.toString() ?? ''])),
  );

  protected readonly totais = computed(() => {
    const orcadas = this.linhas().filter((l) => l.limite !== null);
    return {
      orcado: orcadas.reduce((acc, l) => acc + (l.limite ?? 0), 0),
      gasto: orcadas.reduce((acc, l) => acc + l.gasto, 0),
    };
  });

  protected readonly mesAnterior = computed(() =>
    rotuloCompetencia(deslocarCompetencia(this.store.competencia(), -1)),
  );

  protected percentual(l: LinhaOrcamento): number {
    return l.limite ? (l.gasto / l.limite) * 100 : 0;
  }

  protected alterarRascunho(categoriaId: string, valor: string): void {
    this.rascunho.update((r) => ({ ...r, [categoriaId]: valor }));
  }

  protected alterado(l: LinhaOrcamento): boolean {
    const valor = this.rascunho()[l.categoriaId] ?? '';
    return valor !== '' && Number(valor) !== l.limite;
  }

  protected salvar(l: LinhaOrcamento): void {
    const limite = Number(this.rascunho()[l.categoriaId]);
    if (!(limite > 0)) {
      this.notificacao.erro('Informe um limite maior que zero');
      return;
    }
    this.service
      .definir({ categoriaId: l.categoriaId, ...this.store.competencia(), limite })
      .subscribe(() => {
        this.notificacao.sucesso(`Orçamento de ${l.nome} salvo`);
        this.orcamentos.reload();
      });
  }

  protected remover(l: LinhaOrcamento): void {
    if (!l.orcamentoId) return;
    this.service.remover(l.orcamentoId).subscribe(() => {
      this.notificacao.sucesso(`Orçamento de ${l.nome} removido`);
      this.orcamentos.reload();
    });
  }

  protected copiarMesAnterior(): void {
    const atual = this.store.competencia();
    this.service.listar(deslocarCompetencia(atual, -1)).subscribe((anteriores) => {
      if (!anteriores.length) {
        this.notificacao.erro(`Não há orçamentos em ${this.mesAnterior()}`);
        return;
      }
      forkJoin(
        anteriores.map((o) =>
          this.service.definir({ categoriaId: o.categoriaId, ...atual, limite: o.limite }),
        ),
      ).subscribe(() => {
        this.notificacao.sucesso(
          `${anteriores.length} orçamento(s) copiado(s) de ${this.mesAnterior()}`,
        );
        this.orcamentos.reload();
      });
    });
  }
}
