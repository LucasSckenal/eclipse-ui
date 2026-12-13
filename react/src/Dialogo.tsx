'use client';
import { forwardRef, useEffect, useRef } from 'react';
import type { DialogHTMLAttributes } from 'react';
import { cx, juntaRefs, useEvento } from './nucleo.js';

export interface DialogoProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open'> {
  /** Aberto ou fechado (abre com showModal, por cima de tudo). */
  aberto: boolean;
  /** Fechou sozinho (Esc ou um form method="dialog"): ponha aberto em false. */
  onFechar?: () => void;
}

/** O diálogo da lib (e-dialogo): só para o que não volta atrás. */
export const Dialogo = forwardRef<HTMLDialogElement, DialogoProps>(function Dialogo(
  { aberto, onFechar, className, children, ...resto },
  ref,
) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = el.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    else if (!aberto && d.open) d.close();
  }, [aberto]);
  const abertoRef = useRef(aberto);
  abertoRef.current = aberto;
  useEvento(el, 'close', () => { if (abertoRef.current) onFechar?.(); });
  return (
    <dialog ref={juntaRefs(el, ref)} className={cx('e-dialogo', className)} {...resto}>
      {children}
    </dialog>
  );
});
