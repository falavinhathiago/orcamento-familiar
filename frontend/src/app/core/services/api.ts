import { HttpParams } from '@angular/common/http';

export const API_URL = '/api';

export function toParams(filtros: object): HttpParams {
  let params = new HttpParams();
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && valor !== '')
      params = params.set(chave, String(valor));
  }
  return params;
}
