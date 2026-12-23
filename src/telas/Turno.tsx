import { useEffect } from 'react';
import { papeisRestantes, podePular } from '../jogo';
import type { Acao, Sala } from '../jogo';
import { useSegundos, useTrava } from './ganchos';
import { Tela, TextoAjustado } from './pecas';
import { RODADAS } from './textos';

const INCLINACOES = ['-2deg', '1.5deg', '-1deg'];
/** O que sobra para o papel depois do cronômetro, dos botões e das margens. */
const alturaDoPapel = () => Math.max(110, window.innerHeight - 440);

/** Cobre o turno e a parada em "Tempo!", que vem antes da lista de acertos. */
export function Turno(props: {
  sala: Sala;
  agora: () => number;
  agir: (acao: Acao) => void;
  textoRevisar: string;
  aoRevisar: () => void;
}) {
  const { sala, agir } = props;
  const turno = sala.turno!;
  const segundos = useSegundos(turno.terminaEm, props.agora);
  const papelId = turno.papelAtualId;
  const jogando = sala.fase === 'turno' && papelId !== null && segundos > 0;
  const travar = useTrava(jogando ? papelId : null);

  const venceu = sala.fase === 'turno' && segundos === 0;
  useEffect(() => {
    if (venceu) agir({ tipo: 'encerrarTurno' });
  }, [venceu, agir]);

  const cestaVazia = papeisRestantes(sala) === 0;
  const texto = jogando
    ? (sala.papeis[papelId]?.texto ?? '')
    : cestaVazia
      ? 'Acabaram os papéis!'
      : 'Tempo!';
  const inclinacao = INCLINACOES[Object.keys(turno.acertos).length % INCLINACOES.length];
  const jaPulou = turno.papelPuladoId !== null;

  return (
    <Tela fundo={sala.timeDaVez}>
      <div className="turno-topo">
        <div className="relogio" role="timer">
          {jogando ? segundos : cestaVazia ? 'Fim' : 0}
        </div>
        <div>{RODADAS[sala.rodada].nome}</div>
      </div>
      <div className="turno-meio">
        <div className="papel" style={{ rotate: inclinacao }}>
          <TextoAjustado texto={texto} maior={62} menor={24} alturaMaxima={alturaDoPapel} />
        </div>
      </div>
      <div className="rodape turno-botoes">
        {jogando ? (
          <>
            <button
              type="button"
              className="botao botao-principal botao-acertou"
              onClick={() => travar(() => agir({ tipo: 'acertar', papelId }))}
            >
              Acertou
            </button>
            <button
              type="button"
              className="botao botao-contorno"
              disabled={!podePular(sala)}
              onClick={() => travar(() => agir({ tipo: 'pular', papelId }))}
            >
              {jaPulou
                ? 'Você já pulou neste turno'
                : podePular(sala)
                  ? 'Pular (1 por turno)'
                  : 'Último papel da cesta'}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="botao botao-principal botao-acertou"
            onClick={() => travar(props.aoRevisar)}
          >
            {props.textoRevisar}
          </button>
        )}
      </div>
    </Tela>
  );
}
