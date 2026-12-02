import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Competencia, ResumoMensal } from '../models/models';
import { API_URL, toParams } from './api';

@Injectable({ providedIn: 'root' })
export class ResumoService {
  private readonly http = inject(HttpClient);

  obter(competencia: Competencia): Observable<ResumoMensal> {
    return this.http.get<ResumoMensal>(`${API_URL}/resumo`, { params: toParams(competencia) });
  }
}
