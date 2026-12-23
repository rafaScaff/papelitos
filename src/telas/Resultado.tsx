import { jogadoresDoTime, placarTotal, vencedor } from '../jogo';
import type { Rodada, Sala } from '../jogo';
import { Botao, Tela } from './pecas';
import { juntar, nomeDoTime, RODADAS } from './textos';

const ORDEM: Rodada[] = [1, 2, 3];

export function Resultado(props: {
  sala: Sala;
  aoJogarDeNovo: () => void;
  aoEncerrar: () => void;
}) {
  const { sala } = props;
  const quem = vencedor(sala);
  const total = placarTotal(sala);
  const venceu = quem === 'A' || quem === 'B' ? quem : null;
  return (
    <Tela fundo={venceu ?? 'neutro'}>
      <h1 className="resultado-titulo">{venceu ? `${nomeDoTime(venceu)} venceu!` : 'Empate!'}</h1>
      <p className="resultado-nomes">
        {venceu
          ? juntar(jogadoresDoTime(sala, venceu).map((id) => sala.jogadores[id]!.nome))
          : 'Os dois times fizeram a mesma pontuação.'}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Rodada</th>
            <th scope="col">Time A</th>
            <th scope="col">Time B</th>
          </tr>
        </thead>
        <tbody>
          {ORDEM.map((rodada) => (
            <tr key={rodada}>
              <th scope="row">{RODADAS[rodada].curto}</th>
              <td>{sala.placar[rodada].A}</td>
              <td>{sala.placar[rodada].B}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{total.A}</td>
            <td>{total.B}</td>
          </tr>
        </tfoot>
      </table>
      <div className="rodape">
        <Botao aoTocar={props.aoJogarDeNovo}>Jogar de novo</Botao>
        <Botao tipo="texto" aoTocar={props.aoEncerrar}>
          Encerrar sala
        </Botao>
      </div>
    </Tela>
  );
}
