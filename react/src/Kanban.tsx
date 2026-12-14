'use client';
import { forwardRef, useEffect, useRef, useState } from 'react';
import type { ForwardedRef, HTMLAttributes, ReactNode } from 'react';
import type { EclipseUIKanban } from '@lucas.sckenal/eclipse-ui';
import { cx, juntaRefs, useEfeitoDeLayout, useEvento, useLiga } from './nucleo.js';

export interface KanbanTarefa {
  /** Único no quadro todo. */
  id: string;
  /** O que vai no cartão. */
  conteudo: ReactNode;
}

export interface KanbanColuna {
  id: string;
  /** O nome em cima da coluna (o número de cartões vem sozinho). */
  titulo: ReactNode;
  tarefas: KanbanTarefa[];
}

/** O que o onMoveu recebe. */
export interface KanbanMovimento {
  tarefa: KanbanTarefa;
  /** id da coluna de onde saiu. */
  de: string;
  /** id da coluna onde chegou. */
  para: string;
  /** A posição dentro da coluna nova. */
  indice: number;
  /** O quadro inteiro já com a mudança (para guardar no seu estado). */
  colunas: KanbanColuna[];
}

export interface KanbanProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** As colunas e os cartões. Mudar a lista de colunas monta o quadro de novo. */
  colunas: KanbanColuna[];
  /** Um cartão mudou de coluna (arrastar, toque longo ou Espaço e setas). */
  onMoveu?: (m: KanbanMovimento) => void;
  /** Qualquer mudança, inclusive trocar a ordem dentro da mesma coluna. */
  onMudou?: (colunas: KanbanColuna[]) => void;
}

/**
 * Tarefas em colunas (e-kanban). A lib arrasta os cartões de verdade no DOM; quando ela termina,
 * o componente lê a ordem nova, devolve o DOM ao que o React desenhou e atualiza o estado,
 * para o React continuar dono dos nós.
 */
export const Kanban = forwardRef<HTMLDivElement, KanbanProps>(function Kanban(props, ref) {
  return <KanbanDentro key={props.colunas.map((c) => c.id).join('\u0000')} {...props} refFora={ref} />;
});

type Ordem = Record<string, string[]>;

const assinatura = (cs: KanbanColuna[]) => cs.map((c) => c.id + ':' + c.tarefas.map((t) => t.id).join(',')).join('|');

function KanbanDentro({
  colunas, onMoveu, onMudou, className, refFora, ...resto
}: KanbanProps & { refFora: ForwardedRef<HTMLDivElement> }) {
  const el = useRef<HTMLDivElement>(null);
  // sem controle: o quadro guarda o próprio estado; quando a prop muda, ele segue a prop
  const [estado, setEstado] = useState(colunas);
  const assinaturaAntes = useRef(assinatura(colunas));
  useEffect(() => {
    const a = assinatura(colunas);
    if (a !== assinaturaAntes.current) {
      // quem usa mudou a ordem (ou guardou a que veio do onMudou): segue a prop
      assinaturaAntes.current = a;
      setEstado(colunas);
      return;
    }
    // mesma ordem na prop: mantém a ordem daqui e só troca o conteúdo
    const porId = new Map<string, KanbanTarefa>();
    colunas.forEach((c) => c.tarefas.forEach((t) => porId.set(t.id, t)));
    setEstado((e) => e.map((c) => ({
      ...(colunas.find((x) => x.id === c.id) ?? c),
      tarefas: c.tarefas.map((t) => porId.get(t.id) ?? t),
    })));
  }, [colunas]);
  const desenhado = useRef(estado);
  // entre o setEstado e o desenho novo, o DOM já está no lugar antigo: não sincroniza de novo
  const esperandoDesenho = useRef(false);
  const foco = useRef<HTMLElement | null>(null);
  const cbs = useRef({ onMoveu, onMudou });
  cbs.current = { onMoveu, onMudou };

  const { controle, pronta } = useLiga<HTMLDivElement, EclipseUIKanban>(el, null, (api, k) => api.kanban(k));

  // depois de cada desenho: liga os cartões novos, reconta e devolve o foco
  useEfeitoDeLayout(() => {
    desenhado.current = estado;
    esperandoDesenho.current = false;
    const k = el.current;
    const c = controle.current;
    if (k && c) {
      k.querySelectorAll<HTMLElement>('.e-tarefa').forEach((t) => c.liga(t));
      c.conta();
    }
    const f = foco.current;
    if (f && f.isConnected && document.activeElement !== f) f.focus({ preventScroll: true });
    foco.current = null;
  }, [estado, pronta, controle]);

  const lerDom = (k: HTMLElement): Ordem => {
    const o: Ordem = {};
    k.querySelectorAll<HTMLElement>(':scope > section[data-coluna]').forEach((s) => {
      o[s.dataset.coluna as string] = Array.from(s.querySelectorAll<HTMLElement>('.e-tarefa[data-id]')).map((t) => t.dataset.id as string);
    });
    return o;
  };

  const sincroniza = () => {
    const k = el.current;
    if (!k || esperandoDesenho.current || k.querySelector('.e-pega-tec')) return; // ainda levando um cartão
    const antes = desenhado.current;
    const agora = lerDom(k);
    const igual = antes.every((c) => {
      const ids = agora[c.id] || [];
      return ids.length === c.tarefas.length && c.tarefas.every((t, i) => t.id === ids[i]);
    });
    if (igual) return;
    // devolve os nós ao lugar que o React conhece
    const nos = new Map<string, HTMLElement>();
    k.querySelectorAll<HTMLElement>('.e-tarefa[data-id]').forEach((t) => nos.set(t.dataset.id as string, t));
    if (document.activeElement instanceof HTMLElement && k.contains(document.activeElement)) foco.current = document.activeElement;
    k.querySelectorAll<HTMLElement>(':scope > section[data-coluna]').forEach((s) => {
      const col = antes.find((c) => c.id === s.dataset.coluna);
      const lista = s.querySelector(':scope > .e-cartoes');
      if (!col || !lista) return;
      col.tarefas.forEach((t) => { const n = nos.get(t.id); if (n) lista.appendChild(n); });
    });
    // monta o quadro novo pela ordem que a lib deixou
    const porId = new Map<string, { t: KanbanTarefa; de: string }>();
    antes.forEach((c) => c.tarefas.forEach((t) => porId.set(t.id, { t, de: c.id })));
    const novo: KanbanColuna[] = antes.map((c) => ({
      ...c,
      tarefas: (agora[c.id] || []).map((id) => porId.get(id)?.t).filter((t): t is KanbanTarefa => !!t),
    }));
    esperandoDesenho.current = true;
    setEstado(novo);
    cbs.current.onMudou?.(novo);
    novo.forEach((c) => c.tarefas.forEach((t, indice) => {
      const de = porId.get(t.id)?.de;
      if (de && de !== c.id) cbs.current.onMoveu?.({ tarefa: t, de, para: c.id, indice, colunas: novo });
    }));
  };
  const depois = () => setTimeout(sincroniza, 0);
  useEvento(el, 'moveu', depois);
  useEvento(el, 'drop', depois);
  useEvento(el, 'dragend', depois);
  useEvento(el, 'keydown', depois);
  useEvento(el, 'pointerup', depois);
  useEvento(el, 'pointercancel', depois);
  useEvento(el, 'focusout', depois);

  return (
    <div ref={juntaRefs(el, refFora)} className={cx('e-kanban', className)} {...resto}>
      {estado.map((c) => (
        <section key={c.id} data-coluna={c.id}>
          <header>
            {c.titulo} <span />
          </header>
          <div className="e-cartoes">
            {c.tarefas.map((t) => (
              <article key={t.id} data-id={t.id} className="e-tarefa">
                {t.conteudo}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
