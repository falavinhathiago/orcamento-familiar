import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificacaoService } from '../services/notificacao.service';

export const erroInterceptor: HttpInterceptorFn = (req, next) => {
  const notificacao = inject(NotificacaoService);
  return next(req).pipe(
    catchError((erro: HttpErrorResponse) => {
      const corpo = erro.error as {
        mensagem?: string;
        detalhes?: { campo: string; mensagem: string }[];
      } | null;
      const detalhe = corpo?.detalhes?.map((d) => `${d.campo}: ${d.mensagem}`).join('; ');
      notificacao.erro(
        erro.status === 0 || (erro.status >= 500 && !corpo?.mensagem)
          ? 'Não foi possível conectar à API. Verifique se ela está em execução.'
          : [corpo?.mensagem ?? 'Erro inesperado', detalhe].filter(Boolean).join(' — '),
      );
      return throwError(() => erro);
    }),
  );
};
