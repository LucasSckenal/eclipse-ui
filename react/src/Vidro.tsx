'use client';
import { createElement, forwardRef, useRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cx, juntaRefs, useLiga } from './nucleo.js';

export interface VidroProps extends HTMLAttributes<HTMLElement> {
  /** A tag (padrão div): header, nav, aside… */
  como?: 'div' | 'header' | 'nav' | 'aside' | 'section' | 'footer';
  /** Largura da borda que refrata (fração do lado menor, padrão 0.22). */
  borda?: number;
  /** Força da refração (padrão 1). */
  forca?: number;
  /** Desfoque em px (padrão 0.6; suba em barras com texto por baixo). */
  desfoque?: number;
}

/** Vidro líquido (e-liquido): entorta o que passa por baixo. No Chrome a refração é de verdade. */
export const Vidro = forwardRef<HTMLElement, VidroProps>(function Vidro(
  { como = 'div', borda, forca, desfoque, className, ...resto },
  ref,
) {
  const el = useRef<HTMLElement>(null);
  useLiga(el, null, (api, d) => {
    const o: { borda?: number; forca?: number; desfoque?: number } = {};
    if (borda != null) o.borda = borda;
    if (forca != null) o.forca = forca;
    if (desfoque != null) o.desfoque = desfoque;
    return api.liquido(d, o);
  });
  return createElement(como, { ref: juntaRefs(el, ref), className: cx('e-liquido', className), ...resto });
});
