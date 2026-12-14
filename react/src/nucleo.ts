'use client';
/*
 * O núcleo: carrega a lib só no navegador e liga cada peça uma vez.
 *
 * A lib (eclipse-ui.js) é um script que, ao carregar, roda o comecar(): ele liga sozinho
 * toda peça que já estiver na página. Como os componentes montam antes de a lib chegar,
 * as peças montadas nessa hora já saem ligadas pelo comecar(). Para não ligar duas vezes
 * (dois cliques, dois eventos), o núcleo anota quem estava esperando e pula essas.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MutableRefObject, Ref, RefObject } from 'react';
import type { EclipseUI } from '@lucas.sckenal/eclipse-ui';

export type ApiEclipse = EclipseUI;

let promessa: Promise<ApiEclipse> | null = null;
let api: ApiEclipse | null = null;
/** Peças montadas antes de a lib chegar, com o seletor que o comecar() usa para elas. */
const esperando = new Map<Element, string>();
/** Peças que já estão ligadas (pelo comecar() ou por nós). */
const ligadas = new WeakSet<Element>();

const noNavegador = typeof window !== 'undefined' && typeof document !== 'undefined';

/** useLayoutEffect no navegador, useEffect no servidor (sem o aviso do React). */
export const useEfeitoDeLayout = noNavegador ? useLayoutEffect : useEffect;

/**
 * Carrega a Eclipse UI (uma vez) e devolve o objeto EclipseUI.
 * No servidor a promessa nunca termina: nada da lib roda lá.
 */
export function carregarEclipse(): Promise<ApiEclipse> {
  if (!noNavegador) return new Promise<ApiEclipse>(() => {});
  if (api) return Promise.resolve(api);
  if (!promessa) {
    // a lib já veio por <script>: o comecar() dela já rodou antes do React montar
    if (window.EclipseUI) {
      api = window.EclipseUI;
      return Promise.resolve(api);
    }
    promessa = import('@lucas.sckenal/eclipse-ui').then(() => {
      api = window.EclipseUI;
      // quem estava na página quando a lib chegou foi ligado pelo comecar()
      esperando.forEach((seletor, el) => {
        if (el.isConnected && el.matches(seletor)) ligadas.add(el);
      });
      esperando.clear();
      return api;
    });
  }
  return promessa;
}

/**
 * Liga uma peça com a função da lib, uma vez por elemento.
 * - seletor: o seletor que o comecar() usa para esta peça (null se ele não liga sozinho).
 * - liga(api, el, jaLigada): chama a função da lib; jaLigada diz se o comecar() já fez isso.
 * Devolve um ref com o que a função da lib devolveu e um booleano que vira true quando liga.
 */
export function useLiga<E extends Element, T>(
  ref: RefObject<E | null>,
  seletor: string | null,
  liga: (api: ApiEclipse, el: E, jaLigada: boolean) => T,
): { controle: RefObject<T | null>; pronta: boolean } {
  const controle = useRef<T | null>(null);
  const [pronta, setPronta] = useState(false);
  const ligaRef = useRef(liga);
  ligaRef.current = liga;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let vivo = true;
    if (!api && seletor) esperando.set(el, seletor);
    carregarEclipse().then((a) => {
      if (!vivo || !el.isConnected) return;
      const ja = ligadas.has(el);
      ligadas.add(el);
      controle.current = ligaRef.current(a, el, ja);
      setPronta(true);
    });
    return () => {
      vivo = false;
      esperando.delete(el);
    };
    // liga uma vez por elemento: o ref não muda enquanto o componente vive
  }, [ref, seletor]);
  return { controle, pronta };
}

/** Ouve um evento da lib (CustomEvent) no elemento, sempre com a função mais nova. */
export function useEvento<E extends Element>(
  ref: RefObject<E | null>,
  nome: string,
  aoDisparar: ((e: Event) => void) | undefined,
  opcoes?: { captura?: boolean },
): void {
  const fn = useRef(aoDisparar);
  fn.current = aoDisparar;
  const captura = !!opcoes?.captura;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ouve = (e: Event) => fn.current?.(e);
    el.addEventListener(nome, ouve, captura);
    return () => el.removeEventListener(nome, ouve, captura);
  }, [ref, nome, captura]);
}

/** Junta o ref de dentro com o ref de quem usa o componente. */
export function juntaRefs<T>(...refs: Array<Ref<T> | undefined>): (v: T | null) => void {
  return (v) => {
    refs.forEach((r) => {
      if (!r) return;
      if (typeof r === 'function') r(v);
      else (r as MutableRefObject<T | null>).current = v;
    });
  };
}

/** Junta classes, pulando as vazias. */
export function cx(...cs: Array<string | false | null | undefined>): string {
  return cs.filter(Boolean).join(' ');
}

/** Escapa texto para ir num innerHTML. */
export function escapa(t: string): string {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

/**
 * Seletor, abas e abas de vidro: quando a prop valor muda por fora, clica no botão
 * certo (a lib move a pílula), sem chamar o onEscolheu de volta.
 */
export function useValorControlado(
  ref: RefObject<HTMLElement | null>,
  pronta: boolean,
  indice: number,
  silencio: MutableRefObject<boolean>,
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el || !pronta || indice < 0) return;
    const bts = Array.from(el.querySelectorAll<HTMLButtonElement>(':scope > button'));
    const alvo = bts[indice];
    if (!alvo || alvo.classList.contains('e-on')) return;
    silencio.current = true;
    alvo.click();
    silencio.current = false;
  }, [ref, pronta, indice, silencio]);
}

/** O índice do botão aceso (a lib acende antes de soltar o evento). */
export function indiceAceso(el: Element): number {
  return Array.from(el.querySelectorAll(':scope > button')).findIndex((b) => b.classList.contains('e-on'));
}
