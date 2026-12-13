'use client';
import { forwardRef } from 'react';
import type { CSSProperties, InputHTMLAttributes } from 'react';
import { cx } from './nucleo.js';

export interface InterruptorProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** O nome para o leitor de tela (vira o aria-label do input). */
  rotulo?: string;
  /** Classe do <label> de fora. */
  className?: string;
  /** Estilo do <label> de fora. */
  style?: CSSProperties;
}

/** Ligar e desligar (e-interruptor). As props de HTML vão para o <input type="checkbox">. */
export const Interruptor = forwardRef<HTMLInputElement, InterruptorProps>(function Interruptor(
  { rotulo, className, style, ...resto },
  ref,
) {
  return (
    <label className={cx('e-interruptor', className)} style={style}>
      <input ref={ref} type="checkbox" aria-label={rotulo} {...resto} />
      <i />
    </label>
  );
});
