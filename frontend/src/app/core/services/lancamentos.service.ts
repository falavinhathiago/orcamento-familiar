import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Lancamento, LancamentoInput, TipoCategoria } from '../models/models';
import { API_URL, toParams } from './api';

export interface FiltroLancamentos {
  ano?: number;
  mes?: number;
  categoriaId?: string;
  tipo?: TipoCategoria;
}

@Injectable({ providedIn: 'root' })
export class LancamentosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/lancamentos`;

  listar(filtro: FiltroLancamentos = {}): Observable<Lancamento[]> {
    return this.http.get<Lancamento[]>(this.url, { params: toParams(filtro) });
  }

  registrar(input: LancamentoInput): Observable<Lancamento> {
    return this.http.post<Lancamento>(this.url, input);
  }

  atualizar(id: string, input: LancamentoInput): Observable<Lancamento> {
    return this.http.put<Lancamento>(`${this.url}/${id}`, input);
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
