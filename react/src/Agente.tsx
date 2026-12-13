'use client';
/* As peças do agente que o modelo "Painel do agente" usa: pergunta, permissões e histórico. */
import { forwardRef, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx, escapa, juntaRefs, useEvento, useLiga } from './nucleo.js';

// ---------- pergunta ----------

export interface PerguntaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** A pergunta (texto simples). */
  texto: string;
  /** O detalhe embaixo, menor. */
  detalhe?: string;
  /** Texto do botão de negar (padrão "Negar"). */
  negar?: string;
  /** Texto do botão de permitir (padrão "Permitir"). */
  permitir?: string;
  /** O recado que fica depois de negar. */
  depoisNegar?: string;
  /** O recado que fica depois de permitir. */
  depoisPermitir?: string;
  /** Respondeu: "negou" ou "permitiu". */
  onRespondeu?: (resposta: 'negou' | 'permitiu') => void;
}

/** O agente pede permissão antes de algo sério (e-pergunta). A caixa vira o recado depois. */
export const Pergunta = forwardRef<HTMLDivElement, PerguntaProps>(function Pergunta(
  { texto, detalhe, negar = 'Negar', permitir = 'Permitir', depoisNegar, depoisPermitir, onRespondeu, className, ...resto },
  ref,
) {
  const el = useRef<HTMLDivElement>(null);
  // a lib troca o texto da pergunta pelo recado: o <p> vai como HTML fixo, que o React não acompanha
  const [html] = useState(() => escapa(texto) + (detalhe ? `<small>${escapa(detalhe)}</small>` : ''));
  useLiga(el, '.e-pergunta', (api, d, ja) => { if (!ja) api.pergunta(d); });
  useEvento(el, 'respondeu', (e) => onRespondeu?.((e as CustomEvent).detail === 'permitiu' ? 'permitiu' : 'negou'));
  return (
    <div ref={juntaRefs(el, ref)} className={cx('e-pergunta', className)} {...resto}>
      <p dangerouslySetInnerHTML={{ __html: html }} />
      <div>
        <button type="button" data-v="negou" data-depois={depoisNegar ? escapa(depoisNegar) : undefined}>{negar}</button>
        <button type="button" className="e-sim" data-v="permitiu" data-depois={depoisPermitir ? escapa(depoisPermitir) : undefined}>{permitir}</button>
      </div>
    </div>
  );
});

// ---------- permissões ----------

export interface Permissao {
  id: string;
  nome: string;
  /** Ícone (um svg). */
  icone?: ReactNode;
  /** Ligada no começo. */
  ligada?: boolean;
}

export interface PermissoesProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** O título do grupo (Pode usar). */
  titulo: ReactNode;
  /** As permissões do começo (a lib liga e desliga a linha inteira). */
  itens: Permissao[];
  /** Uma permissão mudou; ligadas é a lista de ids ligados agora. */
  onMudou?: (id: string, ligada: boolean, ligadas: string[]) => void;
}

/** O que o agente pode fazer (e-permissoes): uma linha por permissão, e o contador que rola. */
export const Permissoes = forwardRef<HTMLElement, PermissoesProps>(function Permissoes(
  { titulo, itens, onMudou, className, ...resto },
  ref,
) {
  const el = useRef<HTMLElement>(null);
  // o contador é reescrito pela lib: vai como HTML fixo
  const [conta] = useState(() => `<em>${itens.filter((p) => p.ligada).length}</em>&nbsp;de ${itens.length}`);
  useLiga(el, '.e-permissoes', (api, s, ja) => { if (!ja) api.permissoes(s); });
  // a lib dispara "change" nativo; o onChange do React não ouve esse, então ouvimos direto
  useEvento(el, 'change', (e) => {
    const inp = e.target as HTMLInputElement;
    const linha = inp.closest<HTMLElement>('.e-perm[data-id]');
    if (!linha || !el.current) return;
    const ligadas = Array.from(el.current.querySelectorAll<HTMLElement>('.e-perm[data-id]'))
      .filter((p) => p.querySelector<HTMLInputElement>('input')?.checked)
      .map((p) => p.dataset.id as string);
    onMudou?.(linha.dataset.id as string, inp.checked, ligadas);
  });
  return (
    <section ref={juntaRefs(el, ref)} className={cx('e-permissoes', className)} {...resto}>
      <header>
        <b>{titulo}</b>
        <small dangerouslySetInnerHTML={{ __html: conta }} />
      </header>
      <div className="e-grade-perm">
        {itens.map((p) => (
          <div key={p.id} data-id={p.id} className={cx('e-perm', p.ligada && 'e-on')}>
            {p.icone}
            <span>{p.nome}</span>
            <label className="e-interruptor">
              <input type="checkbox" aria-label={p.nome} defaultChecked={!!p.ligada} />
              <i />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
});

// ---------- histórico ----------

export interface HistoricoItem {
  /** Quando (Ontem, Seg). */
  quando: ReactNode;
  /** O que foi. */
  titulo: ReactNode;
  /** Quanto durou (ou "falhou"). */
  duracao?: ReactNode;
  /** O que aparece ao abrir. */
  detalhe: ReactNode;
  /** Deu erro (fica vermelho). */
  erro?: boolean;
}

export interface HistoricoProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  itens: HistoricoItem[];
  /** O índice do que começa aberto (padrão: nenhum). */
  aberto?: number;
}

/** O histórico que abre no clique, um por vez (e-historico). */
export const Historico = forwardRef<HTMLDivElement, HistoricoProps>(function Historico(
  { itens, aberto, className, ...resto },
  ref,
) {
  const el = useRef<HTMLDivElement>(null);
  const [inicio] = useState(aberto);
  useLiga(el, '.e-historico', (api, d, ja) => { if (!ja) api.historico(d); });
  return (
    <div ref={juntaRefs(el, ref)} className={cx('e-historico', className)} {...resto}>
      {itens.map((it, i) => (
        <div key={i} className={cx(i === inicio && 'e-aberto', it.erro && 'e-erro') || undefined}>
          <button type="button" aria-expanded={i === inicio}>
            <i />
            <small>{it.quando}</small>
            <span>{it.titulo}</span>
            {it.duracao != null && <em>{it.duracao}</em>}
          </button>
          <section>
            <div>{typeof it.detalhe === 'string' ? <p>{it.detalhe}</p> : it.detalhe}</div>
          </section>
        </div>
      ))}
    </div>
  );
});
