import { Injectable, signal } from '@angular/core';

export interface Notificacao {
  id: number;
  tipo: 'sucesso' | 'erro';
  mensagem: string;
}

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private proximoId = 0;
  readonly notificacoes = signal<Notificacao[]>([]);

  sucesso(mensagem: string): void {
    this.adicionar('sucesso', mensagem);
  }

  erro(mensagem: string): void {
    this.adicionar('erro', mensagem);
  }

  fechar(id: number): void {
    this.notificacoes.update((lista) => lista.filter((n) => n.id !== id));
  }

  private adicionar(tipo: Notificacao['tipo'], mensagem: string): void {
    if (this.notificacoes().some((n) => n.tipo === tipo && n.mensagem === mensagem)) return;
    const id = ++this.proximoId;
    this.notificacoes.update((lista) => [...lista, { id, tipo, mensagem }]);
    setTimeout(() => this.fechar(id), 4000);
  }
}
