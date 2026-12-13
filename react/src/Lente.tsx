'use client';
import { forwardRef, useRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cx, juntaRefs, useLiga } from './nucleo.js';

export type LenteProps = HTMLAttributes<HTMLDivElement>;

/**
 * A lente de vidro que se arrasta (e-lente) e entorta o que passa por baixo.
 * Ponha dentro de um pai com position: relative (de preferência sobre algo colorido, como e-aurora).
 * A posição inicial vem do seu style (left e top); depois a lib move.
 */
export const Lente = forwardRef<HTMLDivElement, LenteProps>(function Lente({ className, ...resto }, ref) {
  const el = useRef<HTMLDivElement>(null);
  useLiga(el, '.e-lente', (api, d, ja) => { if (!ja) api.lente(d); });
  return <div ref={juntaRefs(el, ref)} className={cx('e-lente', className)} {...resto} />;
});
