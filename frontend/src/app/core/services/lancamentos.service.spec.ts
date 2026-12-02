import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LancamentosService } from './lancamentos.service';

describe('LancamentosService', () => {
  it('envia apenas os filtros informados', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(LancamentosService);
    const http = TestBed.inject(HttpTestingController);

    service.listar({ ano: 2025, mes: 3, tipo: undefined }).subscribe();

    const req = http.expectOne((r) => r.url === '/api/lancamentos');
    expect(req.request.params.get('ano')).toBe('2025');
    expect(req.request.params.has('tipo')).toBe(false);
    req.flush([]);
    http.verify();
  });
});
