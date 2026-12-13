'use client';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { carregarEclipse, cx, useLiga } from './nucleo.js';

export interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** A ação principal da tela (uma só por tela). */
  destaque?: boolean;
  /** Ação secundária. */
  sec?: boolean;
  /** Só para o que apaga. */
  perigo?: boolean;
  /** Pequeno. */
  pq?: boolean;
  /** Liga os estados: carregar, pronto (certinho) e falhar (treme). Use com o ref. */
  estados?: boolean;
}

/** O que o ref do Botao devolve. */
export interface BotaoControle {
  /** O <button> de verdade. */
  el: HTMLButtonElement | null;
  /** Mostra o carregando. */
  carregar(): void;
  /** Mostra o certinho e volta depois de ms (0 = fica; padrão 1600). */
  pronto(ms?: number): void;
  /** Treme e volta. */
  falhar(): void;
  /** Volta ao normal. */
  voltar(): void;
}

/** O botão da lib (e-bt). Com estados, o ref ganha carregar(), pronto() e falhar(). */
export const Botao = forwardRef<BotaoControle, BotaoProps>(function Botao(
  { destaque, sec, perigo, pq, estados, className, children, type = 'button', ...resto },
  ref,
) {
  const el = useRef<HTMLButtonElement>(null);
  // a lib embrulha o texto num span; aqui o React já desenha o embrulho, para a lib não mexer nos filhos
  useLiga(el, null, (api, b) => (estados ? api.botao(b) : null));
  const chama = (m: 'carregar' | 'pronto' | 'falhar' | 'voltar', ms?: number) => {
    const b = el.current;
    if (!b || !estados) return;
    carregarEclipse().then((api) => {
      const c = api.botao(b);
      if (m === 'pronto') c.pronto(ms);
      else c[m]();
    });
  };
  useImperativeHandle(ref, () => ({
    get el() { return el.current; },
    carregar: () => chama('carregar'),
    pronto: (ms?: number) => chama('pronto', ms),
    falhar: () => chama('falhar'),
    voltar: () => chama('voltar'),
  }));
  return (
    <button
      ref={el}
      type={type}
      className={cx('e-bt', destaque && 'e-destaque', sec && 'e-sec', perigo && 'e-perigo', pq && 'e-pq', className)}
      data-e-estados={estados ? '' : undefined}
      {...resto}
    >
      {estados ? (
        <>
          <span className="e-bt-tx">{children}</span>
          <span className="e-bt-carga" aria-hidden="true" />
          <span className="e-bt-ok" aria-hidden="true" />
        </>
      ) : (
        children
      )}
    </button>
  );
});
