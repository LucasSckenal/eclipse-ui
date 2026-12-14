'use client';
import type { EclipseUIAvisoOpcoes } from '@lucas.sckenal/eclipse-ui';
import { carregarEclipse } from './nucleo.js';

export type AvisoOpcoes = EclipseUIAvisoOpcoes;

/**
 * Mostra o aviso que cai do alto (Salvo, Copiado), com uma ação opcional.
 * Devolve uma promessa com a função que tira o aviso antes da hora.
 */
export function aviso(texto: string, opcoes?: AvisoOpcoes): Promise<() => void> {
  return carregarEclipse().then((api) => api.aviso(texto, opcoes));
}

/** O toast de baixo (aceita HTML), com um botão opcional. */
export function toast(html: string, botao?: string, acao?: () => void, ms?: number): Promise<void> {
  return carregarEclipse().then((api) => api.toast(html, botao, acao, ms));
}
