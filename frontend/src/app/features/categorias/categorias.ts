import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria, TipoCategoria } from '../../core/models/models';
import { CategoriasService } from '../../core/services/categorias.service';
import { NotificacaoService } from '../../core/services/notificacao.service';
import { valor } from '../../core/utils/recurso';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule],
  templateUrl: './categorias.html',
})
export class Categorias {
  private readonly service = inject(CategoriasService);
  private readonly notificacao = inject(NotificacaoService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly editando = signal<Categoria | null>(null);
  protected readonly categorias = rxResource({ stream: () => this.service.listar() });

  protected readonly grupos = computed(() => {
    const lista = valor(this.categorias) ?? [];
    return [
      { titulo: 'Receitas', itens: lista.filter((c) => c.tipo === 'RECEITA') },
      { titulo: 'Despesas', itens: lista.filter((c) => c.tipo === 'DESPESA') },
    ];
  });

  protected readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    tipo: this.fb.control<TipoCategoria>('DESPESA'),
    cor: ['#607d8b'],
  });

  protected editar(c: Categoria): void {
    this.editando.set(c);
    this.form.setValue({ nome: c.nome, tipo: c.tipo, cor: c.cor });
    this.form.controls.tipo.disable();
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.form.controls.tipo.enable();
    this.form.reset();
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nome, tipo, cor } = this.form.getRawValue();
    const editando = this.editando();
    const operacao = editando
      ? this.service.atualizar(editando.id, { nome, cor })
      : this.service.criar({ nome, tipo, cor });
    operacao.subscribe(() => {
      this.notificacao.sucesso(editando ? 'Categoria atualizada' : 'Categoria criada');
      this.cancelar();
      this.categorias.reload();
    });
  }

  protected remover(c: Categoria): void {
    if (!confirm(`Remover a categoria "${c.nome}"?`)) return;
    this.service.remover(c.id).subscribe(() => {
      this.notificacao.sucesso('Categoria removida');
      this.categorias.reload();
    });
  }
}
