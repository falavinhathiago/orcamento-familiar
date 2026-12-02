import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Competencia, Orcamento } from '../models/models';
import { API_URL, toParams } from './api';

@Injectable({ providedIn: 'root' })
export class OrcamentosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/orcamentos`;

  listar(competencia: Competencia): Observable<Orcamento[]> {
    return this.http.get<Orcamento[]>(this.url, { params: toParams(competencia) });
  }

  definir(input: {
    categoriaId: string;
    ano: number;
    mes: number;
    limite: number;
  }): Observable<Orcamento> {
    return this.http.put<Orcamento>(this.url, input);
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
