'use client';
import { createElement, forwardRef, useEffect, useRef, version } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { juntaRefs, useLiga } from './nucleo.js';

const r19 = parseInt(version, 10) >= 19;
type Base = Omit<HTMLAttributes<HTMLElement>, 'children'>;
const lista = (v?: readonly (string | number)[]) => (v ? v.join(',') : undefined);

/** Desenha um elemento eui-* da lib; os atributos indefinidos ficam de fora. */
function eui(tag: string, nome: string) {
  return forwardRef<HTMLElement, Base & { attrs: Record<string, string | undefined> }>(function Eui({ attrs, className, ...resto }, ref) {
    const el = useRef<HTMLElement>(null);
    useLiga(el, null, () => null); // só garante que a lib carregue e defina o elemento
    return createElement(tag, { ref: juntaRefs(el, ref), ...attrs, ...(r19 ? { className } : { class: className }), ...resto } as Record<string, unknown>);
  });
}
const S = (v: unknown) => (v == null || v === false ? undefined : v === true ? '' : String(v));

const IconeEl = eui('eui-icone', 'Icone');
export interface IconeProps extends Base {
  /** O nome do ícone (EclipseUI.icones lista todos). */
  nome: string;
  tamanho?: number;
  /** Se mexe ao passar o mouse (sino balança, coração bate, certo se desenha…). */
  vivo?: boolean;
  /** A versão preenchida, para o estado marcado. */
  cheio?: boolean;
}
/** Um ícone da lib (<eui-icone>). */
export const Icone = forwardRef<HTMLElement, IconeProps>(function Icone({ nome, tamanho, vivo, cheio, ...r }, ref) {
  return createElement(IconeEl, { ref, attrs: { nome, tamanho: S(tamanho), vivo: S(vivo), cheio: S(cheio) }, ...r });
});

interface Serie { valores: readonly number[]; rotulos?: readonly string[]; prefixo?: string; sufixo?: string; cor?: string }
const cor = (c?: string, style?: CSSProperties) => (c ? ({ ...style, ['--e-cor' as string]: c }) as CSSProperties : style);

const BarrasEl = eui('eui-barras', 'Barras');
export interface BarrasProps extends Base, Omit<Serie, 'valores'> {
  /** Um número por barra, ou uma lista por barra para empilhar. */
  valores: readonly (number | readonly number[])[];
  /** Qual barra ganha a cor (padrão: a maior). */
  destaque?: number;
  /** Nas empilhadas: a cor e o nome de cada parte. */
  cores?: readonly string[];
  series?: readonly string[];
}
/** Barras (<eui-barras>): comparar poucos números; listas viram barras empilhadas. */
export const Barras = forwardRef<HTMLElement, BarrasProps>(function Barras({ valores, rotulos, destaque, cores, series, prefixo, sufixo, cor: c, style, ...r }, ref) {
  return createElement(BarrasEl, { ref, style: cor(c, style), attrs: { valores: valores.map(v => (Array.isArray(v) ? v.join('|') : String(v))).join(','), rotulos: lista(rotulos), destaque: S(destaque), cores: lista(cores), series: lista(series), prefixo, sufixo }, ...r });
});

const RoscaEl = eui('eui-rosca', 'Rosca');
export interface RoscaProps extends Base, Serie {
  cores?: readonly string[];
  /** O texto do meio. */
  texto?: string;
  /** O total que fecha a volta (padrão: a soma). */
  total?: number;
  legenda?: boolean;
}
/** Rosca (<eui-rosca>): o todo em até 5 partes. */
export const Rosca = forwardRef<HTMLElement, RoscaProps>(function Rosca({ valores, rotulos, cores, texto, total, legenda, prefixo, sufixo, cor: c, style, ...r }, ref) {
  return createElement(RoscaEl, { ref, style: cor(c, style), attrs: { valores: lista(valores), rotulos: lista(rotulos), cores: lista(cores), texto, total: S(total), legenda: S(legenda), prefixo, sufixo }, ...r });
});

const AreaEl = eui('eui-area', 'Area');
export type AreaProps = Base & Serie;
/** Área (<eui-area>): um número ao longo do tempo, com o valor no toque. */
export const Area = forwardRef<HTMLElement, AreaProps>(function Area({ valores, rotulos, prefixo, sufixo, cor: c, style, ...r }, ref) {
  return createElement(AreaEl, { ref, style: cor(c, style), attrs: { valores: lista(valores), rotulos: lista(rotulos), prefixo, sufixo }, ...r });
});

const CalorEl = eui('eui-calor', 'Calor');
export interface CalorProps extends Base { valores: readonly number[]; /** O último dia (AAAA-MM-DD); padrão: hoje. */ fim?: string; sufixo?: string; cor?: string }
/** Mapa de calor (<eui-calor>): um quadradinho por dia. */
export const Calor = forwardRef<HTMLElement, CalorProps>(function Calor({ valores, fim, sufixo, cor: c, style, ...r }, ref) {
  return createElement(CalorEl, { ref, style: cor(c, style), attrs: { valores: lista(valores), fim, sufixo }, ...r });
});

const MedidorEl = eui('eui-medidor', 'Medidor');
export interface MedidorProps extends Base { /** De 0 a 1. */ valor: number; texto?: string; rotulo?: string; /** A partir de quanto fica vermelho (padrão 0,9). */ alerta?: number; cor?: string }
/** Medidor em meia-lua (<eui-medidor>). */
export const Medidor = forwardRef<HTMLElement, MedidorProps>(function Medidor({ valor, texto, rotulo, alerta, cor: c, style, ...r }, ref) {
  return createElement(MedidorEl, { ref, style: cor(c, style), attrs: { valor: String(valor), texto, rotulo, alerta: S(alerta) }, ...r });
});

const FunilEl = eui('eui-funil', 'Funil');
export type FunilProps = Base & Serie;
/** Funil (<eui-funil>): quantos passam de uma etapa para a outra. */
export const Funil = forwardRef<HTMLElement, FunilProps>(function Funil({ valores, rotulos, prefixo, sufixo, cor: c, style, ...r }, ref) {
  return createElement(FunilEl, { ref, style: cor(c, style), attrs: { valores: lista(valores), rotulos: lista(rotulos), prefixo, sufixo }, ...r });
});

const DataEl = eui('eui-data', 'Data');
export interface DataProps extends Base { /** AAAA-MM-DD. */ valor?: string; vazio?: string; onEscolheu?: (data: string) => void }
/** O campo de data que abre o mês (<eui-data>). */
export const Data = forwardRef<HTMLElement, DataProps>(function Data({ valor, vazio, onEscolheu, ...r }, ref) {
  const el = useRef<HTMLElement>(null);
  const cb = useRef(onEscolheu); cb.current = onEscolheu;
  useEffect(() => { const e = el.current; if (!e) return; const f = (ev: Event) => cb.current?.((ev as CustomEvent<string>).detail); e.addEventListener('escolheu', f); return () => e.removeEventListener('escolheu', f); }, []);
  return createElement(DataEl, { ref: juntaRefs(el, ref), attrs: { valor, vazio }, ...r });
});

export interface Evento { ini: string; fim: string; titulo: ReactNode; detalhe?: ReactNode; cor?: string }
export interface CronogramaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> { de?: number; ate?: number; eventos: readonly Evento[]; altura?: number }
/** O dia em blocos de horário, com a linha do agora (.e-cronograma). */
export const Cronograma = forwardRef<HTMLDivElement, CronogramaProps>(function Cronograma({ de = 8, ate = 18, eventos, altura, className, style, ...r }, ref) {
  const el = useRef<HTMLDivElement>(null);
  useLiga(el, null, (api, e) => (api as unknown as { cronograma?: (x: Element) => unknown }).cronograma?.(e));
  return createElement('div', { ref: juntaRefs(el, ref), className: ['e-cronograma', className].filter(Boolean).join(' '), 'data-de': de, 'data-ate': ate, style: altura ? ({ ...style, ['--e-altura' as string]: altura + 'px' }) : style, ...r } as Record<string, unknown>,
    eventos.map((ev, i) => createElement('div', { key: i, className: 'e-evento', 'data-ini': ev.ini, 'data-fim': ev.fim, style: ev.cor ? ({ ['--c' as string]: ev.cor }) : undefined }, createElement('b', null, ev.titulo), ev.detalhe != null ? createElement('small', null, ev.detalhe) : null)));
});

const AvaliacaoEl = eui('eui-avaliacao', 'Avaliacao');
export interface AvaliacaoProps extends Base { valor?: number; de?: number; onEscolheu?: (nota: number) => void }
/** Nota com as luas da Ayla (<eui-avaliacao>). */
export const Avaliacao = forwardRef<HTMLElement, AvaliacaoProps>(function Avaliacao({ valor, de, onEscolheu, ...r }, ref) {
  const el = useRef<HTMLElement>(null); const cb = useRef(onEscolheu); cb.current = onEscolheu;
  useEffect(() => { const e = el.current; if (!e) return; const f = (ev: Event) => cb.current?.((ev as CustomEvent<number>).detail); e.addEventListener('escolheu', f); return () => e.removeEventListener('escolheu', f); }, []);
  return createElement(AvaliacaoEl, { ref: juntaRefs(el, ref), attrs: { valor: S(valor), de: S(de) }, ...r });
});

const ContadorEl = eui('eui-contador', 'Contador');
export interface ContadorProps extends Base { valor: number; prefixo?: string; sufixo?: string; casas?: number; duracao?: number }
/** Um número que rola até o valor (<eui-contador>). */
export const Contador = forwardRef<HTMLElement, ContadorProps>(function Contador({ valor, prefixo, sufixo, casas, duracao, ...r }, ref) {
  return createElement(ContadorEl, { ref, attrs: { valor: String(valor), prefixo, sufixo, casas: S(casas), duracao: S(duracao) }, ...r });
});

const TendenciaEl = eui('eui-tendencia', 'Tendencia');
export interface TendenciaProps extends Base { valores: readonly number[] }
/** A linha pequena dentro de texto ou tabela (<eui-tendencia>). */
export const Tendencia = forwardRef<HTMLElement, TendenciaProps>(function Tendencia({ valores, ...r }, ref) {
  return createElement(TendenciaEl, { ref, attrs: { valores: lista(valores) }, ...r });
});

const CarregaEl = eui('eui-carrega', 'Carrega');
export interface CarregaProps extends Base { texto?: string; tamanho?: number }
/** Carregando com a Ayla passando pelas fases (<eui-carrega>). */
export const Carrega = forwardRef<HTMLElement, CarregaProps>(function Carrega({ texto, tamanho, ...r }, ref) {
  return createElement(CarregaEl, { ref, attrs: { texto, tamanho: S(tamanho) }, ...r });
});

/** As estrelas da Ayla caem de um elemento (para quando algo dá certo). */
export function estrelas(de?: Element | null, n?: number): void {
  const w = window as unknown as { EclipseUI?: { estrelas?: (d?: Element | null, n?: number) => void } };
  w.EclipseUI?.estrelas?.(de, n);
}
