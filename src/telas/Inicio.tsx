import { useState } from 'react';
import type { EstadoSync } from '../sync';
import { Botao, Tela } from './pecas';

const AVISOS = {
  naoEncontrada: 'Não encontramos essa sala. Confira o código.',
  encerrada: 'A sala foi encerrada.',
};

export function Inicio(props: {
  aviso: EstadoSync['aviso'];
  aoCriar: () => void;
  aoEntrar: (codigo: string) => Promise<boolean>;
}) {
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState(props.aviso ? AVISOS[props.aviso] : '');
  const [abrindo, setAbrindo] = useState(false);

  const entrar = async () => {
    if (codigo.length < 4) {
      setAviso('O código tem 4 letras.');
      return;
    }
    setAviso('');
    setAbrindo(true);
    try {
      if (!(await props.aoEntrar(codigo))) setAviso(AVISOS.naoEncontrada);
    } catch {
      setAviso('Não deu para abrir a sala. Confira a internet e tente de novo.');
    }
    setAbrindo(false);
  };

  return (
    <Tela fundo="tinta">
      <div className="enfeite" aria-hidden="true">
        <div>jacaré</div>
        <div>fita crepe</div>
        <div>saudade</div>
        <div>pão de queijo</div>
        <div>cadeira</div>
      </div>
      <h1 className="marca">Papelitos</h1>
      <p className="inicio-texto">
        Descreva, resuma em uma palavra, faça mímica. Sempre com os mesmos papéis.
      </p>
      <div className="rodape inicio-rodape">
        <Botao aoTocar={props.aoCriar}>Criar sala</Botao>
        <form
          className="codigo"
          onSubmit={(e) => {
            e.preventDefault();
            void entrar();
          }}
        >
          <label htmlFor="codigo">Ou digite o código de uma sala</label>
          <div>
            <input
              id="codigo"
              placeholder="ABCD"
              maxLength={4}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
            />
            <button type="submit" disabled={abrindo}>
              {abrindo ? 'Abrindo' : 'Entrar'}
            </button>
          </div>
          <p role="status">{aviso}</p>
        </form>
      </div>
    </Tela>
  );
}
