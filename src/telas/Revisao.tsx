import { acertosDoTurno } from '../jogo';
import type { Acao, Sala } from '../jogo';
import { Botao, Tela } from './pecas';
import { nomeDoTime, outroTime, plural } from './textos';

export function Revisao(props: {
  sala: Sala;
  agir: (acao: Acao) => void;
  /** Só o anfitrião anula e confirma. Os outros acompanham a lista. */
  anfitriao: boolean;
  nomeDoAnfitriao: string;
  aoConfirmar: () => void;
}) {
  const { sala, anfitriao } = props;
  const acertos = acertosDoTurno(sala);
  const validos = acertos.filter((acerto) => acerto.valido).length;
  const nome = sala.jogadores[sala.turno!.representanteId]?.nome;
  return (
    <Tela fundo="neutro">
      {acertos.length > 0 ? (
        <>
          <h1>Valeu tudo, {nomeDoTime(outroTime(sala.timeDaVez))}?</h1>
          <p className="dica revisao-dica">
            Estes são os acertos de {nome}.{' '}
            {anfitriao
              ? 'Toque em um papel para anular o ponto e devolvê-lo à cesta.'
              : `Se algum não valeu, avise ${props.nomeDoAnfitriao}.`}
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
            disabled={!anfitriao}
            onClick={() => props.agir({ tipo: 'marcarAcerto', papelId, valido: !valido })}
          >
            <span>{texto}</span>
            <strong>{valido ? '1 ponto' : 'Volta à cesta'}</strong>
          </button>
        ))}
      </div>
      <div className="rodape rodape-fixo">
        {anfitriao ? (
          <Botao aoTocar={props.aoConfirmar}>
            {acertos.length > 0 ? `Confirmar ${plural(validos, 'ponto', 'pontos')}` : 'Continuar'}
          </Botao>
        ) : (
          <p className="dica" role="status">
            Aguarde {props.nomeDoAnfitriao} confirmar.
          </p>
        )}
      </div>
    </Tela>
  );
}
