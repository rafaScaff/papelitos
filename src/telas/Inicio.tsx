import { useState } from 'react';
import { Botao, Tela } from './pecas';

export function Inicio({ aoCriar }: { aoCriar: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState('');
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
        <Botao aoTocar={aoCriar}>Criar sala</Botao>
        <form
          className="codigo"
          onSubmit={(e) => {
            e.preventDefault();
            setAviso('Entrar em uma sala por código chega na próxima etapa.');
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
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            />
            <button type="submit">Entrar</button>
          </div>
          <p role="status">{aviso}</p>
        </form>
      </div>
    </Tela>
  );
}
