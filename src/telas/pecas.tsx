import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useTrava } from './ganchos';

type Fundo = 'A' | 'B' | 'neutro' | 'tinta';

/** Cor em toda a largura, com o conteúdo limitado à largura de um celular. */
export function Tela(props: { fundo: Fundo; classe?: string; children: ReactNode }) {
  const { fundo, classe = '', children } = props;
  // Sem isto, a tela seguinte a uma lista longa abriria já rolada.
  // As chaves importam: em navegadores novos, scrollTo devolve uma Promise.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className={`fundo fundo-${fundo}`}>
      <main className={`tela ${classe}`}>{children}</main>
    </div>
  );
}

export function Botao(props: {
  children: ReactNode;
  aoTocar: () => void;
  tipo?: 'principal' | 'contorno' | 'texto';
  grande?: boolean;
  desativado?: boolean;
}) {
  const travar = useTrava(null);
  const { tipo = 'principal', grande, desativado } = props;
  return (
    <button
      type="button"
      className={`botao botao-${tipo}${grande ? ' botao-grande' : ''}`}
      disabled={desativado}
      onClick={() => travar(props.aoTocar)}
    >
      {props.children}
    </button>
  );
}

/** Reduz a fonte até o texto caber na largura e na altura máxima. */
export function TextoAjustado(props: {
  texto: string;
  maior: number;
  menor: number;
  alturaMaxima: () => number;
}) {
  const { texto, maior, menor, alturaMaxima } = props;
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const ajustar = () => {
      const el = ref.current;
      if (!el) return;
      const cabe = () => el.scrollWidth <= el.clientWidth && el.scrollHeight <= alturaMaxima();
      el.style.overflowWrap = 'normal';
      let tamanho = maior;
      el.style.fontSize = `${tamanho}px`;
      while (tamanho > menor && !cabe()) {
        tamanho -= 2;
        el.style.fontSize = `${tamanho}px`;
      }
      // Última saída para uma palavra enorme: quebrar no meio.
      if (!cabe()) el.style.overflowWrap = 'anywhere';
    };
    ajustar();
    let ativo = true;
    void document.fonts.ready.then(() => ativo && ajustar());
    window.addEventListener('resize', ajustar);
    return () => {
      ativo = false;
      window.removeEventListener('resize', ajustar);
    };
  }, [texto, maior, menor, alturaMaxima]);

  return (
    <span ref={ref} className="texto-ajustado">
      {texto}
    </span>
  );
}

/** Painel sobre a tela, para escolhas rápidas e confirmações. */
export function Painel(props: {
  titulo: string;
  fechar?: string;
  aoFechar: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialogo = ref.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="painel"
      aria-label={props.titulo}
      onCancel={(e) => {
        e.preventDefault();
        props.aoFechar();
      }}
      onClick={(e) => e.target === ref.current && props.aoFechar()}
    >
      <div className="painel-conteudo">
        <h2>{props.titulo}</h2>
        {props.children}
        <Botao tipo="texto" aoTocar={props.aoFechar}>
          {props.fechar ?? 'Cancelar'}
        </Botao>
      </div>
    </dialog>
  );
}
