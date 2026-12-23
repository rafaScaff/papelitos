import { acertosDoTurno } from '../jogo';
import type { Acao, Sala } from '../jogo';
import { Botao, Tela } from './pecas';
import { nomeDoTime, outroTime, plural } from './textos';

export function Revisao(props: {
  sala: Sala;
  agir: (acao: Acao) => void;
  aoConfirmar: () => void;
}) {
  const { sala } = props;
  const acertos = acertosDoTurno(sala);
  const validos = acertos.filter((acerto) => acerto.valido).length;
  const nome = sala.jogadores[sala.turno!.representanteId]?.nome;
  return (
    <Tela fundo="neutro">
      {acertos.length > 0 ? (
        <>
          <h1>Valeu tudo, {nomeDoTime(outroTime(sala.timeDaVez))}?</h1>
          <p className="dica revisao-dica">
            Estes são os acertos de {nome}. Toque em um papel para anular o ponto e devolvê-lo à
            cesta.
          </p>
        </>
      ) : (
        <>
          <h1>Nenhum acerto desta vez</h1>
          <p className="dica revisao-dica">O turno de {nome} terminou sem pontos.</p>
        </>
      )}
      <div className="acertos">
        {acertos.map(({ papelId, texto, valido }) => (
          <button
            key={papelId}
            type="button"
            aria-pressed={valido}
            onClick={() => props.agir({ tipo: 'marcarAcerto', papelId, valido: !valido })}
          >
            <span>{texto}</span>
            <strong>{valido ? '1 ponto' : 'Volta à cesta'}</strong>
          </button>
        ))}
      </div>
      <div className="rodape rodape-fixo">
        <p className="dica">Só o anfitrião confirma.</p>
        <Botao aoTocar={props.aoConfirmar}>
          {acertos.length > 0 ? `Confirmar ${plural(validos, 'ponto', 'pontos')}` : 'Continuar'}
        </Botao>
      </div>
    </Tela>
  );
}
