import { papeisRestantes, representanteDaVez } from '../jogo';
import type { Sala } from '../jogo';
import { Botao, Tela, TextoAjustado } from './pecas';
import { nomeDoTime, plural, RODADAS } from './textos';

const alturaDoNome = () => window.innerHeight * (window.innerHeight > 700 ? 0.26 : 0.16);

export function Preparacao(props: {
  sala: Sala;
  aoComecar: () => void;
  aoEncerrar: () => void;
}) {
  const { sala } = props;
  const nome = sala.jogadores[representanteDaVez(sala) ?? '']?.nome ?? '';
  const rodada = RODADAS[sala.rodada];
  const segundos = sala.config.tempos[sala.rodada - 1];
  return (
    <Tela fundo={sala.timeDaVez}>
      <div className="topo">
        <span>Rodada {sala.rodada} de 3</span>
        <span>{plural(papeisRestantes(sala), 'papel', 'papéis')} na cesta</span>
      </div>
      <div className="vez">
        <p>{sala.config.modo === 'umCelular' ? 'Passe o celular para' : 'É a vez de'}</p>
        <h1>
          <TextoAjustado texto={nome} maior={104} menor={32} alturaMaxima={alturaDoNome} />
        </h1>
        <p>do {nomeDoTime(sala.timeDaVez)}</p>
      </div>
      <div className="bilhete">
        <h2>{rodada.nome}</h2>
        <p>
          {rodada.regra} Você tem {segundos} segundos e pode pular 1 papel.
        </p>
      </div>
      <div className="rodape">
        <Botao grande aoTocar={props.aoComecar}>
          Começar
        </Botao>
        <Botao tipo="texto" aoTocar={props.aoEncerrar}>
          Encerrar sala
        </Botao>
      </div>
    </Tela>
  );
}
