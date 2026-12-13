'use client';
import { forwardRef, useRef, useState } from 'react';
import type { ForwardedRef, HTMLAttributes } from 'react';
import { cx, indiceAceso, juntaRefs, useEvento, useLiga, useValorControlado } from './nucleo.js';

export interface AbasProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue'> {
  /** Os nomes das abas. Mudar a lista monta as abas de novo. */
  abas: string[];
  /** A aba escolhida (controlado). */
  valor?: string;
  /** A aba do começo (sem controlar). */
  padrao?: string;
  /** O traço foi para outra aba (clique ou setas). */
  onEscolheu?: (valor: string, indice: number) => void;
}

/** Abas com o traço que desliza (e-abas). O conteúdo de cada aba é seu: use o onEscolheu. */
export const Abas = forwardRef<HTMLDivElement, AbasProps>(function Abas(props, ref) {
  return <AbasDentro key={props.abas.join('\u0000')} {...props} refFora={ref} />;
});

function AbasDentro({
  abas, valor, padrao, onEscolheu, className, refFora, ...resto
}: AbasProps & { refFora: ForwardedRef<HTMLDivElement> }) {
  const el = useRef<HTMLDivElement>(null);
  const silencio = useRef(false);
  const [inicio] = useState(() => Math.max(0, abas.indexOf(valor ?? padrao ?? abas[0] ?? '')));
  const { pronta } = useLiga(el, '.e-abas', (api, d, ja) => { if (!ja) api.abas(d); });
  useEvento(el, 'escolheu', (e) => {
    if (silencio.current) return;
    onEscolheu?.(String((e as CustomEvent).detail), indiceAceso(e.currentTarget as Element));
  });
  useValorControlado(el, pronta, valor === undefined ? -1 : abas.indexOf(valor), silencio);
  return (
    <div ref={juntaRefs(el, refFora)} className={cx('e-abas', className)} {...resto}>
      {abas.map((a, i) => (
        <button key={a} type="button" className={i === inicio ? 'e-on' : undefined}>
          {a}
        </button>
      ))}
      <span className="e-traco" />
    </div>
  );
}
