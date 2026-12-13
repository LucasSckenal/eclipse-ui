'use client';
import { forwardRef, useEffect, useRef } from 'react';
import type { CSSProperties, InputHTMLAttributes, ReactNode } from 'react';
import { cx, juntaRefs } from './nucleo.js';

export interface CampoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'placeholder'> {
  /** O rótulo que mora dentro do campo e sobe ao digitar. */
  rotulo: ReactNode;
  /** Texto pequeno embaixo (dica). */
  mensagem?: ReactNode;
  /** Erro: true acende e treme; um texto também vai para embaixo do campo. */
  erro?: boolean | string;
  /** Certo (verde). */
  certo?: boolean;
  /** Classe do <label> de fora. */
  className?: string;
  /** Estilo do <label> de fora. */
  style?: CSSProperties;
}

/** Campo com o rótulo que sobe (e-flutua). As props de HTML vão para o <input>. */
export const Campo = forwardRef<HTMLInputElement, CampoProps>(function Campo(
  { rotulo, mensagem, erro, certo, className, style, ...resto },
  ref,
) {
  const label = useRef<HTMLLabelElement>(null);
  // a cada erro novo, treme de novo (tira a classe, força o desenho, põe de volta)
  useEffect(() => {
    const l = label.current;
    if (!l || !erro) return;
    l.classList.remove('e-erro');
    void l.offsetWidth;
    l.classList.add('e-erro');
  }, [erro]);
  const baixo = typeof erro === 'string' && erro ? erro : mensagem;
  return (
    <label ref={label} className={cx('e-flutua', erro && 'e-erro', certo && 'e-certo', className)} style={style}>
      <input ref={juntaRefs(ref)} placeholder=" " aria-invalid={erro ? true : undefined} {...resto} />
      <span>{rotulo}</span>
      {baixo != null && <small>{baixo}</small>}
    </label>
  );
});
