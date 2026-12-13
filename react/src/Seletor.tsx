'use client';
import { forwardRef, useRef, useState } from 'react';
import type { ForwardedRef, HTMLAttributes } from 'react';
import { cx, indiceAceso, juntaRefs, useEvento, useLiga, useValorControlado } from './nucleo.js';

export interface SeletorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue'> {
  /** As opções (2 a 4). Mudar a lista monta o seletor de novo. */
  opcoes: string[];
  /** A opção escolhida (controlado). */
  valor?: string;
  /** A opção do começo (sem controlar). */
  padrao?: string;
  /** A pílula foi para outra opção. */
  onEscolheu?: (valor: string, indice: number) => void;
}

/** A pílula que desliza entre 2 a 4 vistas (e-seletor). */
export const Seletor = forwardRef<HTMLDivElement, SeletorProps>(function Seletor(props, ref) {
  // trocar as opções troca os botões: a lib liga os botões uma vez, então monta de novo
  return <SeletorDentro key={props.opcoes.join('\u0000')} {...props} refFora={ref} />;
});

function SeletorDentro({
  opcoes, valor, padrao, onEscolheu, className, refFora, ...resto
}: SeletorProps & { refFora: ForwardedRef<HTMLDivElement> }) {
  const el = useRef<HTMLDivElement>(null);
  const silencio = useRef(false);
  const [inicio] = useState(() => Math.max(0, opcoes.indexOf(valor ?? padrao ?? opcoes[0] ?? '')));
  const { pronta } = useLiga(el, '.e-seletor', (api, d, ja) => { if (!ja) api.seletor(d); });
  useEvento(el, 'escolheu', (e) => {
    if (silencio.current) return;
    const i = indiceAceso(e.currentTarget as Element);
    onEscolheu?.(String((e as CustomEvent).detail), i);
  });
  useValorControlado(el, pronta, valor === undefined ? -1 : opcoes.indexOf(valor), silencio);
  return (
    <div ref={juntaRefs(el, refFora)} className={cx('e-seletor', className)} role="group" {...resto}>
      <span className="e-pilula" />
      {opcoes.map((o, i) => (
        <button key={o} type="button" className={i === inicio ? 'e-on' : undefined} aria-pressed={i === inicio}>
          {o}
        </button>
      ))}
    </div>
  );
}
