'use client';
import { createElement, forwardRef, useRef, version } from 'react';
import type { HTMLAttributes } from 'react';
import { juntaRefs, useLiga } from './nucleo.js';

const r19 = parseInt(version, 10) >= 19;

export interface LuaProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Tamanho em px. */
  tamanho?: number;
  /** De 0 (coberta pelo eclipse) a 1 (cheia). Serve de andamento. */
  sombra?: number;
  /** pensa (carregando), feliz (terminou) ou dorme (vazio). */
  humor?: 'pensa' | 'feliz' | 'dorme';
  /** Os olhos seguem o mouse. */
  olha?: boolean;
}

/** A lua da Ayla (<eui-lua>). O elemento é definido pela lib quando ela chega. */
export const Lua = forwardRef<HTMLElement, LuaProps>(function Lua(
  { tamanho, sombra, humor, olha, className, ...resto },
  ref,
) {
  const el = useRef<HTMLElement>(null);
  useLiga(el, null, () => null); // só garante que a lib (e o <eui-lua>) carregue
  return createElement('eui-lua', ({
    ref: juntaRefs(el, ref),
    tamanho: tamanho != null ? String(tamanho) : undefined,
    sombra: sombra != null ? String(sombra) : undefined,
    humor,
    olha: olha ? '' : undefined,
    // no React 18 o elemento personalizado recebe "class"; no 19, className vira class sozinho
    ...(r19 ? { className } : { class: className }),
    ...resto,
  }) as Record<string, unknown>);
});

export interface DigitosProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** O texto que rola (um relógio, um contador). */
  valor: string | number;
}

/** Os dígitos que rolam (<eui-digitos>). */
export const Digitos = forwardRef<HTMLElement, DigitosProps>(function Digitos({ valor, className, ...resto }, ref) {
  const el = useRef<HTMLElement>(null);
  useLiga(el, null, () => null);
  return createElement('eui-digitos', ({
    ref: juntaRefs(el, ref),
    valor: String(valor),
    ...(r19 ? { className } : { class: className }),
    ...resto,
  }) as Record<string, unknown>);
});
