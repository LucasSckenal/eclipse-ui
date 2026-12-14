'use client';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import type { HTMLAttributes } from 'react';
import type { EclipseUIAtividade } from '@lucas.sckenal/eclipse-ui';
import { carregarEclipse, cx, escapa, useLiga } from './nucleo.js';

export interface AtividadePasso {
  /** A ferramenta (Read, Bash, Edit). */
  ferramenta: string;
  /** O que ela está fazendo. */
  texto: string;
  /** rodando (a lua gira), erro ou espera. Sem estado: feito. */
  estado?: 'rodando' | 'erro' | 'espera';
  /** O texto é um nome de arquivo ou código (vai num <code>). */
  codigo?: boolean;
}

export interface AtividadeProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** Os passos do começo. Depois disso, quem manda é o ref (passo, feito, erro, espera). */
  passos?: AtividadePasso[];
  /** Quantos passos ficam na tela (padrão 7). */
  max?: number;
}

/** O que o ref da Atividade devolve. */
export interface AtividadeControle {
  el: HTMLOListElement | null;
  /** Começa um passo novo (o de antes para de rodar). */
  passo(ferramenta: string, texto: string): void;
  /** Marca o passo atual como feito. */
  feito(): void;
  /** Marca o passo atual como erro. */
  erro(): void;
  /** Marca o passo atual como esperando. */
  espera(): void;
}

const classe = { rodando: 'e-rodando', erro: 'e-erro', espera: 'e-espera' } as const;

/**
 * O trilho do agente (e-atividade): ferramenta por ferramenta, com a lua girando no passo atual.
 * A lib põe e tira os itens sozinha, então os passos do começo vão como HTML pronto
 * (o React não acompanha cada item) e o resto anda pelo ref.
 */
export const Atividade = forwardRef<AtividadeControle, AtividadeProps>(function Atividade(
  { passos = [], max = 7, className, ...resto },
  ref,
) {
  const el = useRef<HTMLOListElement>(null);
  // fixo desde o começo: se o HTML mudasse, o React apagaria o que a lib pôs
  const [html] = useState(() => passos.map((p) =>
    `<li${p.estado ? ` class="${classe[p.estado]}"` : ''}><span>${escapa(p.ferramenta)}</span><i></i><p>${p.codigo ? `<code>${escapa(p.texto)}</code>` : escapa(p.texto)}</p></li>`).join(''));
  useLiga(el, null, (api, ol) => api.atividade(ol, max));
  const chama = (f: (a: EclipseUIAtividade) => void) => {
    const ol = el.current;
    if (ol) carregarEclipse().then((api) => f(api.atividade(ol, max)));
  };
  useImperativeHandle(ref, () => ({
    get el() { return el.current; },
    passo: (ferramenta: string, texto: string) => chama((a) => { a.passo(ferramenta, texto); }),
    feito: () => chama((a) => a.feito()),
    erro: () => chama((a) => a.erro()),
    espera: () => chama((a) => a.espera()),
  }));
  return <ol ref={el} className={cx('e-atividade', className)} dangerouslySetInnerHTML={{ __html: html }} {...resto} />;
});
