import type { ReactNode } from 'react';
import { Botao, Tela } from './pecas';

/** Tela de uma frase só, para quem está esperando. */
export function Recado(props: {
  titulo: string;
  children?: ReactNode;
  botao?: { texto: string; aoTocar: () => void };
}) {
  return (
    <Tela fundo="neutro">
      <div className="recado">
        <h1>{props.titulo}</h1>
        {props.children && <p className="dica">{props.children}</p>}
      </div>
      {props.botao && (
        <Botao tipo="texto" aoTocar={props.botao.aoTocar}>
          {props.botao.texto}
        </Botao>
      )}
    </Tela>
  );
}
