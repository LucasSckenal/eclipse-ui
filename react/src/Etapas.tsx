'use client';
import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from './nucleo.js';

export interface EtapasProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** O nome de cada etapa. */
  etapas: ReactNode[];
  /** O índice da etapa de agora (as de antes estão feitas). Igual ao total: tudo feito. */
  atual: number;
  /** A etapa de agora deu erro. */
  erro?: boolean;
}

/** Trilha de etapas com nome (e-etapas): a linha enche até a de agora. Só CSS. */
export const Etapas = forwardRef<HTMLOListElement, EtapasProps>(function Etapas(
  { etapas, atual, erro, className, ...resto },
  ref,
) {
  return (
    <ol ref={ref} className={cx('e-etapas', className)} {...resto}>
      {etapas.map((nome, i) => {
        const feito = i < atual, agora = i === atual;
        const li = feito ? 'e-feito' : agora ? (erro ? 'e-erro' : 'e-agora') : undefined;
        const lua = feito ? 'e-feito' : agora ? (erro ? 'e-erro' : 'e-trabalhando') : undefined;
        return (
          <li key={i} className={li} aria-current={agora ? 'step' : undefined}>
            <i className={cx('e-etapa', lua)} />
            {nome}
          </li>
        );
      })}
    </ol>
  );
});
