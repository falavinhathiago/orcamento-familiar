import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria, CategoriaInput, TipoCategoria } from '../models/models';
import { API_URL, toParams } from './api';

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/categorias`;

  listar(tipo?: TipoCategoria): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.url, { params: toParams({ tipo }) });
  }

  criar(input: CategoriaInput): Observable<Categoria> {
    return this.http.post<Categoria>(this.url, input);
  }

  atualizar(id: string, input: { nome: string; cor?: string }): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.url}/${id}`, input);
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
