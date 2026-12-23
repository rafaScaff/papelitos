import { useState } from 'react';
import { enviouPapeis, jogadoresDoTime, MINIMO_POR_TIME, podeComecarJogo } from '../jogo';
import type { Acao, Sala as EstadoSala, Time } from '../jogo';
import { Botao, Painel, Tela } from './pecas';
import { juntar, nomeDoTime, outroTime, plural } from './textos';

const TIMES: Time[] = ['A', 'B'];

function oQueFalta(sala: EstadoSala): string {
  const pequeno = TIMES.some((time) => jogadoresDoTime(sala, time).length < MINIMO_POR_TIME);
  if (pequeno) return `Cada time precisa de pelo menos ${MINIMO_POR_TIME} pessoas.`;
  const faltam = Object.entries(sala.jogadores)
    .filter(([id]) => !enviouPapeis(sala, id))
    .map(([, jogador]) => jogador.nome);
  return faltam.length > 0 ? `Faltam os papéis de ${juntar(faltam)}.` : '';
}

export function Sala(props: {
  sala: EstadoSala;
  meuId: string;
  agir: (acao: Acao) => void;
  aoEscrever: (jogadorId: string | null) => void;
  aoPreencher: () => void;
  aoEncerrar: () => void;
}) {
  const { sala, meuId, agir } = props;
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const jogador = escolhido === null ? undefined : sala.jogadores[escolhido];
  const total = Object.keys(sala.jogadores).length;
  const falta = oQueFalta(sala);

  const escolher = (acao: () => void) => {
    setEscolhido(null);
    acao();
  };

  return (
    <Tela fundo="neutro">
      <div className="convite">
        <div className="qr">O QR code entra na etapa 3</div>
        <div>
          <h1>Leia o QR code para entrar</h1>
          <p>ou use o código</p>
          <strong>{sala.codigo}</strong>
        </div>
      </div>

      <div className="sala-titulo">
        <h2>{plural(total, 'jogador', 'jogadores')}</h2>
        <button type="button" disabled={total < 2} onClick={() => agir({ tipo: 'sortearTimes' })}>
          Sortear de novo
        </button>
      </div>

      <div className="times">
        {TIMES.map((time) => (
          <section key={time} className={`time time-${time}`} aria-label={nomeDoTime(time)}>
            <h3>{nomeDoTime(time)}</h3>
            {jogadoresDoTime(sala, time).map((id) => (
              <button key={id} type="button" onClick={() => setEscolhido(id)}>
                <strong>{sala.jogadores[id]!.nome}</strong>
                <span>{enviouPapeis(sala, id) ? 'Pronto' : 'Escrevendo'}</span>
              </button>
            ))}
          </section>
        ))}
      </div>

      {total > 0 && (
        <p className="dica">Toque em um nome para trocar de time, editar os papéis ou remover.</p>
      )}
      <button type="button" className="ligacao" onClick={() => props.aoEscrever(null)}>
        Adicionar alguém sem celular
      </button>
      {(total === 0 || falta.startsWith('Faltam')) && (
        <button type="button" className="ligacao" onClick={props.aoPreencher}>
          Preencher com exemplos (teste)
        </button>
      )}

      <div className="rodape">
        {falta && <p className="dica">{falta}</p>}
        <Botao tipo="contorno" aoTocar={() => props.aoEscrever(meuId)}>
          {sala.jogadores[meuId] ? 'Editar meus papéis' : 'Escrever meus papéis'}
        </Botao>
        <Botao desativado={!podeComecarJogo(sala)} aoTocar={() => agir({ tipo: 'comecarJogo' })}>
          Começar o jogo
        </Botao>
        <Botao tipo="texto" aoTocar={props.aoEncerrar}>
          Encerrar sala
        </Botao>
      </div>

      {escolhido !== null && jogador && (
        <Painel titulo={jogador.nome} aoFechar={() => setEscolhido(null)}>
          <Botao
            aoTocar={() =>
              escolher(() =>
                agir({ tipo: 'mover', jogadorId: escolhido, time: outroTime(jogador.time) }),
              )
            }
          >
            Passar para o {nomeDoTime(outroTime(jogador.time))}
          </Botao>
          <Botao tipo="contorno" aoTocar={() => escolher(() => props.aoEscrever(escolhido))}>
            {enviouPapeis(sala, escolhido) ? 'Editar papéis' : 'Escrever papéis'}
          </Botao>
          <Botao
            tipo="contorno"
            aoTocar={() => escolher(() => agir({ tipo: 'remover', jogadorId: escolhido }))}
          >
            Remover da sala
          </Botao>
        </Painel>
      )}
    </Tela>
  );
}
