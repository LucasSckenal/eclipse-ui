'use client';
import { forwardRef, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx, juntaRefs, useEvento, useLiga } from './nucleo.js';
import { Lua } from './Lua.js';

export interface PilhaAviso {
  id: string;
  titulo?: ReactNode;
  texto?: ReactNode;
  /** Quando foi (padrão "agora"). */
  quando?: ReactNode;
  /** Ícone (padrão: a lua). */
  icone?: ReactNode;
}

export interface PilhaAvisosProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children'> {
  /** Os avisos; o primeiro fica por cima. Um id novo entra com a animação de chegar. */
  avisos: PilhaAviso[];
  /** O x tirou um aviso (depois da animação). Tire-o da lista. */
  onTirou?: (id: string) => void;
}

/**
 * O maço de avisos (e-pilha-avisos): abre com o mouse, o foco ou um toque.
 * O x é tratado aqui (e não pela lib), para o React continuar dono dos itens.
 */
export const PilhaAvisos = forwardRef<HTMLUListElement, PilhaAvisosProps>(function PilhaAvisos(
  { avisos, onTirou, className, ...resto },
  ref,
) {
  const el = useRef<HTMLUListElement>(null);
  useLiga(el, null, (api, ul) => api.pilha(ul)); // a lib guarda o controle: ligar de novo não duplica
  // os que já estavam na tela não animam a chegada
  const vistos = useRef<Set<string> | null>(null);
  if (!vistos.current) vistos.current = new Set(avisos.map((a) => a.id));
  // sem controle: quem saiu some daqui mesmo que a lista de fora não mude
  const [tirados, setTirados] = useState<Set<string>>(() => new Set());
  useEvento(el, 'click', (e) => {
    const b = (e.target as Element).closest?.('[data-e-tira]');
    const li = b?.closest('li');
    if (!b || !li || !el.current?.contains(li)) return;
    e.stopPropagation(); // a lib não tira o nó: quem tira é o React
    const id = li.dataset.id as string;
    li.classList.add('e-sai');
    setTimeout(() => {
      setTirados((t) => new Set(t).add(id));
      onTirou?.(id);
    }, 380);
  }, { captura: true });
  return (
    <ul ref={juntaRefs(el, ref)} className={cx('e-pilha-avisos', className)} {...resto}>
      {avisos.filter((a) => !tirados.has(a.id)).map((a) => (
        <li
          key={a.id}
          data-id={a.id}
          className={vistos.current!.has(a.id) ? undefined : 'e-chega'}
          onAnimationEnd={(ev) => {
            if (ev.target !== ev.currentTarget) return;
            vistos.current!.add(a.id);
            ev.currentTarget.classList.remove('e-chega');
          }}
        >
          {a.icone ?? <Lua tamanho={30} />}
          <span>
            {a.titulo != null && <b>{a.titulo}</b>}
            {a.texto}
          </span>
          <small>{a.quando ?? 'agora'}</small>
          <button type="button" data-e-tira="" aria-label="Tirar o aviso" />
        </li>
      ))}
    </ul>
  );
});
