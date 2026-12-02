import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Lancamento, TipoCategoria } from '../../core/models/models';
import { CategoriasService } from '../../core/services/categorias.service';
import { LancamentosService } from '../../core/services/lancamentos.service';
import { NotificacaoService } from '../../core/services/notificacao.service';
import { CompetenciaStore } from '../../core/state/competencia.store';
import { valor } from '../../core/utils/recurso';

@Component({
  selector: 'app-lancamentos',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
  templateUrl: './lancamentos.html',
})
export class Lancamentos {
  private readonly store = inject(CompetenciaStore);
  private readonly service = inject(LancamentosService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly filtroTipo = signal<TipoCategoria | ''>('');
  protected readonly filtroCategoria = signal('');
  protected readonly editando = signal<Lancamento | null>(null);
  protected readonly salvando = signal(false);

  protected readonly categorias = rxResource({ stream: () => this.categoriasService.listar() });

  protected readonly lancamentos = rxResource({
    params: () => ({
      ...this.store.competencia(),
      tipo: this.filtroTipo() || undefined,
      categoriaId: this.filtroCategoria() || undefined,
    }),
    stream: ({ params }) => this.service.listar(params),
  });

  protected readonly form = this.fb.group({
    tipo: this.fb.control<TipoCategoria>('DESPESA'),
    descricao: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    valor: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    data: [this.store.dataPadrao(), Validators.required],
    categoriaId: ['', Validators.required],
    responsavel: ['', Validators.maxLength(60)],
  });

  private readonly tipoForm = signal<TipoCategoria>('DESPESA');

  protected readonly categoriaPorId = computed(
    () => new Map((valor(this.categorias) ?? []).map((c) => [c.id, c])),
  );

  protected readonly categoriasDoTipo = computed(() =>
    (valor(this.categorias) ?? []).filter((c) => c.tipo === this.tipoForm()),
  );

  protected readonly categoriasFiltro = computed(() =>
    (valor(this.categorias) ?? []).filter(
      (c) => !this.filtroTipo() || c.tipo === this.filtroTipo(),
    ),
  );

  protected readonly totais = computed(() => {
    const lista = valor(this.lancamentos) ?? [];
    const soma = (tipo: TipoCategoria) =>
      lista.filter((l) => l.tipo === tipo).reduce((acc, l) => acc + l.valor, 0);
    const receitas = soma('RECEITA');
    const despesas = soma('DESPESA');
    return { receitas, despesas, saldo: receitas - despesas };
  });

  constructor() {
    this.form.controls.tipo.valueChanges.subscribe((tipo) => {
      this.tipoForm.set(tipo);
      const atual = this.categoriaPorId().get(this.form.controls.categoriaId.value);
      if (atual && atual.tipo !== tipo) this.form.controls.categoriaId.setValue('');
    });
    effect(() => {
      this.store.competencia();
      if (!this.editando()) this.form.controls.data.setValue(this.store.dataPadrao());
    });
  }

  protected alterarFiltroTipo(valor: string): void {
    this.filtroTipo.set(valor as TipoCategoria | '');
    const categoria = this.categoriaPorId().get(this.filtroCategoria());
    if (categoria && valor && categoria.tipo !== valor) this.filtroCategoria.set('');
  }

  protected editar(l: Lancamento): void {
    this.editando.set(l);
    this.form.setValue({
      tipo: l.tipo,
      descricao: l.descricao,
      valor: l.valor,
      data: l.data,
      categoriaId: l.categoriaId,
      responsavel: l.responsavel ?? '',
    });
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.form.reset({ tipo: this.form.controls.tipo.value, data: this.store.dataPadrao() });
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { tipo: _tipo, valor, responsavel, ...resto } = this.form.getRawValue();
    const input = { ...resto, valor: Number(valor), responsavel: responsavel || null };
    const editando = this.editando();
    const operacao = editando
      ? this.service.atualizar(editando.id, input)
      : this.service.registrar(input);

    this.salvando.set(true);
    operacao.subscribe({
      next: () => {
        this.notificacao.sucesso(editando ? 'Lançamento atualizado' : 'Lançamento registrado');
        this.cancelar();
        this.lancamentos.reload();
        this.salvando.set(false);
      },
      error: () => this.salvando.set(false),
    });
  }

  protected remover(l: Lancamento): void {
    if (!confirm(`Remover o lançamento "${l.descricao}"?`)) return;
    this.service.remover(l.id).subscribe(() => {
      this.notificacao.sucesso('Lançamento removido');
      if (this.editando()?.id === l.id) this.cancelar();
      this.lancamentos.reload();
    });
  }
}
