'use client';
import { forwardRef, useId, useRef, version } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx, juntaRefs, useLiga } from './nucleo.js';

/** Um item do menu (ou um traço que separa). */
export type MenuItem =
  | {
      /** O nome da ação. */
      rotulo: ReactNode;
      /** Ícone à esquerda (um svg). */
      icone?: ReactNode;
      /** Atalho à direita (vira um <kbd>). */
      atalho?: string;
      /** Vermelho, para o que apaga. */
      perigo?: boolean;
      desativado?: boolean;
      /** Roda no clique (o menu fecha sozinho). */
      aoClicar?: () => void;
    }
  | 'separador';

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** O que vai no botão que abre. */
  rotulo: ReactNode;
  /** As ações. */
  itens: MenuItem[];
  /** Classes do botão que abre (padrão "e-bt e-sec"). */
  classeBotao?: string;
  /** Nome do botão para o leitor de tela (quando ele só tem ícone). */
  rotuloAria?: string;
}

// o React 19 conhece popoverTarget; o 18 passa o atributo como está
const r19 = parseInt(version, 10) >= 19;

/** Ações de um item num botão (e-menu com popover): abre embaixo dele, com teclado. */
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(
  { rotulo, itens, classeBotao = 'e-bt e-sec', rotuloAria, className, id, ...resto },
  ref,
) {
  const auto = useId();
  const mid = id ?? 'e-menu-' + auto.replace(/[^a-zA-Z0-9_-]/g, '');
  const el = useRef<HTMLDivElement>(null);
  useLiga(el, '.e-menu[popover][id]', (api, m, ja) => {
    if (!ja) { api.menu(m); api.deslize(m); }
  });
  const alvo = (r19 ? { popoverTarget: mid } : { popovertarget: mid }) as Record<string, string>;
  const pop = { popover: 'auto' } as Record<string, string>;
  return (
    <>
      <button type="button" className={classeBotao} aria-label={rotuloAria} aria-haspopup="menu" aria-expanded={false} {...alvo}>
        {rotulo}
      </button>
      <div ref={juntaRefs(el, ref)} id={mid} className={cx('e-menu', className)} {...pop} {...resto}>
        {itens.map((it, i) =>
          it === 'separador' ? (
            <hr key={'s' + i} />
          ) : (
            <button key={i} type="button" className={it.perigo ? 'e-perigo' : undefined} disabled={it.desativado} onClick={it.aoClicar}>
              {it.icone}
              {it.rotulo}
              {it.atalho && <kbd>{it.atalho}</kbd>}
            </button>
          ),
        )}
      </div>
    </>
  );
});
