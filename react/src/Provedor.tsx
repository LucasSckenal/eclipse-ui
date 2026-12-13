'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { carregarEclipse, useEfeitoDeLayout } from './nucleo.js';

export type Tema = 'escuro' | 'claro';

export interface TemaContexto {
  /** O tema de agora. */
  tema: Tema;
  /**
   * Troca o tema abrindo em círculo de onde foi o clique (passe o evento do clique).
   * Sem qual, alterna entre claro e escuro.
   */
  trocar: (evento?: { clientX: number; clientY: number } | null, qual?: Tema) => void;
}

const Contexto = createContext<TemaContexto | null>(null);

export interface EclipseProviderProps {
  /** O tema (padrão escuro). Mudar a prop troca o tema. */
  tema?: Tema;
  /** O tema mudou (pelo trocar do useTema). */
  onTema?: (tema: Tema) => void;
  children?: ReactNode;
}

/**
 * Põe data-eui no <html> e começa a carregar a lib no navegador.
 * No Next.js, ponha também data-eui no <html> do layout, para o servidor já mandar o tema certo.
 */
export function EclipseProvider({ tema = 'escuro', onTema, children }: EclipseProviderProps) {
  const [atual, setAtual] = useState<Tema>(tema);
  useEffect(() => setAtual(tema), [tema]);
  const cb = useRef(onTema);
  cb.current = onTema;
  useEfeitoDeLayout(() => {
    const r = document.documentElement;
    // durante a troca em círculo quem muda o atributo é a lib, na hora certa da animação
    if (r.classList.contains('e-trocando-tema')) return;
    if (r.dataset.eui !== atual) r.dataset.eui = atual;
  }, [atual]);
  useEffect(() => { carregarEclipse(); }, []);
  const trocar = useCallback<TemaContexto['trocar']>((evento, qual) => {
    carregarEclipse().then((api) => {
      const novo = api.tema(evento ?? null, qual);
      setAtual(novo);
      cb.current?.(novo);
    });
  }, []);
  const valor = useMemo(() => ({ tema: atual, trocar }), [atual, trocar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/** O tema e a troca. Precisa estar dentro do EclipseProvider. */
export function useTema(): TemaContexto {
  const c = useContext(Contexto);
  if (!c) throw new Error('useTema precisa do <EclipseProvider> em volta.');
  return c;
}
