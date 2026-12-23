import type { Rodada, Sala } from '../jogo';
import { Botao, Tela } from './pecas';
import { RODADAS } from './textos';

export function FimRodada(props: {
  sala: Sala;
  anfitriao: boolean;
  nomeDoAnfitriao: string;
  aoAvancar: () => void;
}) {
  const { sala } = props;
  const pontos = sala.placar[sala.rodada];
  const proxima = (sala.rodada + 1) as Rodada;
  const papeis = Object.keys(sala.papeis).length;
  return (
    <Tela fundo="neutro">
      <h1>Fim da rodada {sala.rodada}</h1>
      <div className="placar">
        <div className="time-A">
          <span>Time A</span>
          <strong>{pontos.A}</strong>
        </div>
        <div className="time-B">
          <span>Time B</span>
          <strong>{pontos.B}</strong>
        </div>
      </div>
      <div className="bilhete">
        <h2>{RODADAS[proxima].chamada}</h2>
        <p>
          Os mesmos {papeis} papéis voltam para a cesta. {RODADAS[proxima].detalhe} São{' '}
          {sala.config.tempos[proxima - 1]} segundos.
        </p>
      </div>
      <div className="rodape">
        {props.anfitriao ? (
          <Botao aoTocar={props.aoAvancar}>Ir para a rodada {proxima}</Botao>
        ) : (
          <p className="dica" role="status">
            Aguarde {props.nomeDoAnfitriao} continuar.
          </p>
        )}
      </div>
    </Tela>
  );
}
