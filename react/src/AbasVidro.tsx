'use client';
import { forwardRef, useRef, useState } from 'react';
import type { ForwardedRef, HTMLAttributes, ReactNode } from 'react';
import { cx, indiceAceso, juntaRefs, useEvento, useLiga, useValorControlado } from './nucleo.js';

export interface AbaVidro {
  /** O nome (aparece embaixo do ícone e é o valor). */
  rotulo: string;
  /** O ícone (um svg). */
  icone?: ReactNode;
}

export interface AbasVidroProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'defaultValue'> {
  /** De 3 a 5 destinos. Mudar a lista monta a barra de novo. */
  abas: AbaVidro[];
  /** A aba escolhida (controlado). */
  valor?: string;
  /** A aba do começo (sem controlar). */
  padrao?: string;
  /** A gota foi para outra aba (clique ou setas). */
  onEscolheu?: (valor: string, indice: number) => void;
}

/** A barra de abas com a gota de vidro que desliza (e-abas-vidro). */
export const AbasVidro = forwardRef<HTMLElement, AbasVidroProps>(function AbasVidro(props, ref) {
  return <AbasVidroDentro key={props.abas.map((a) => a.rotulo).join('\u0000')} {...props} refFora={ref} />;
});

function AbasVidroDentro({
  abas, valor, padrao, onEscolheu, className, refFora, ...resto
}: AbasVidroProps & { refFora: ForwardedRef<HTMLElement> }) {
  const el = useRef<HTMLElement>(null);
  const silencio = useRef(false);
  const nomes = abas.map((a) => a.rotulo);
  const [inicio] = useState(() => Math.max(0, nomes.indexOf(valor ?? padrao ?? nomes[0] ?? '')));
  const { pronta } = useLiga(el, '.e-abas-vidro', (api, d, ja) => { if (!ja) api.abasVidro(d); });
  useEvento(el, 'escolheu', (e) => {
    if (silencio.current) return;
    const i = indiceAceso(e.currentTarget as Element);
    onEscolheu?.(nomes[i] ?? String((e as CustomEvent).detail), i);
  });
  useValorControlado(el, pronta, valor === undefined ? -1 : nomes.indexOf(valor), silencio);
  return (
    <nav ref={juntaRefs(el, refFora)} className={cx('e-abas-vidro', className)} {...resto}>
      {abas.map((a, i) => (
        <button key={a.rotulo} type="button" className={i === inicio ? 'e-on' : undefined}>
          {a.icone}
          {a.rotulo}
        </button>
      ))}
      <i className="e-gota-vidro" aria-hidden="true" />
    </nav>
  );
}
