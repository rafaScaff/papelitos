import { useState } from 'react';
import { enviouPapeis, jogadoresDoTime, MINIMO_POR_TIME, podeComecarJogo } from '../jogo';
import type { Acao, Sala as EstadoSala, Time } from '../jogo';
import { Botao, Painel, Tela } from './pecas';
import { QrCode } from './QrCode';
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
  uid: string;
  /** Endereço do QR code, ou null na partida sem internet. */
  convite: string | null;
  agir: (acao: Acao) => void;
  /** null para cadastrar alguém novo. */
  aoEscrever: (jogadorId: string | null) => void;
  /** Só existe durante o desenvolvimento. */
  aoPreencher?: () => void;
  aoEncerrar: () => void;
  aoSair: () => void;
}) {
  const { sala, uid, convite, agir } = props;
  const anfitriao = sala.anfitriaoUid === uid;
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const jogador = escolhido === null ? undefined : sala.jogadores[escolhido];
  const total = Object.keys(sala.jogadores).length;
  const falta = oQueFalta(sala);
  const nomeDoAnfitriao = sala.jogadores[sala.anfitriaoUid]?.nome ?? 'o anfitrião';
  /** Os papéis só podem ser vistos no aparelho em que foram escritos. */
  const desteAparelho = (id: string) => sala.jogadores[id]?.aparelhoUid === uid;

  const escolher = (acao: () => void) => {
    setEscolhido(null);
    acao();
  };

  return (
    <Tela fundo="neutro">
      <div className="convite">
        {convite ? <QrCode texto={convite} /> : <div className="qr qr-vazio">Partida sem internet</div>}
        <div>
          <h1>Leia o QR code para entrar</h1>
          <p>ou use o código</p>
          <strong>{sala.codigo}</strong>
        </div>
      </div>
      {convite?.startsWith('http://localhost') && (
        <p className="dica">
          Teste: neste endereço, o QR code só funciona neste computador. Abra o jogo pelo endereço
          do wifi.
        </p>
      )}

      <div className="sala-titulo">
        <h2>{plural(total, 'jogador', 'jogadores')}</h2>
        {anfitriao && (
          <button type="button" disabled={total < 2} onClick={() => agir({ tipo: 'sortearTimes' })}>
            Sortear de novo
          </button>
        )}
      </div>

      <div className="times">
        {TIMES.map((time) => (
          <section key={time} className={`time time-${time}`} aria-label={nomeDoTime(time)}>
            <h3>{nomeDoTime(time)}</h3>
            {jogadoresDoTime(sala, time).map((id) => (
              <button
                key={id}
                type="button"
                disabled={!anfitriao && !desteAparelho(id)}
                onClick={() => setEscolhido(id)}
              >
                <strong>{sala.jogadores[id]!.nome}</strong>
                <span>{enviouPapeis(sala, id) ? 'Pronto' : 'Escrevendo'}</span>
              </button>
            ))}
          </section>
        ))}
      </div>

      {anfitriao && total > 0 && (
        <p className="dica">Toque em um nome para trocar de time ou remover.</p>
      )}
      <button type="button" className="ligacao" onClick={() => props.aoEscrever(null)}>
        Adicionar alguém sem celular
      </button>
      {anfitriao && props.aoPreencher && (total === 0 || falta.startsWith('Faltam')) && (
        <button type="button" className="ligacao" onClick={props.aoPreencher}>
          Preencher com exemplos (teste)
        </button>
      )}

      <div className="rodape">
        <p className="dica" role="status">
          {falta || (anfitriao ? '' : `Tudo pronto. Aguarde ${nomeDoAnfitriao} começar.`)}
        </p>
        <Botao tipo="contorno" aoTocar={() => props.aoEscrever(uid)}>
          {sala.jogadores[uid] ? 'Editar meus papéis' : 'Escrever meus papéis'}
        </Botao>
        {anfitriao ? (
          <>
            <Botao
              desativado={!podeComecarJogo(sala)}
              aoTocar={() => agir({ tipo: 'comecarJogo' })}
            >
              Começar o jogo
            </Botao>
            <Botao tipo="texto" aoTocar={props.aoEncerrar}>
              Encerrar sala
            </Botao>
          </>
        ) : (
          <Botao tipo="texto" aoTocar={props.aoSair}>
            Sair da sala
          </Botao>
        )}
      </div>

      {escolhido !== null && jogador && (
        <Painel titulo={jogador.nome} aoFechar={() => setEscolhido(null)}>
          {anfitriao && (
            <Botao
              aoTocar={() =>
                escolher(() =>
                  agir({ tipo: 'mover', jogadorId: escolhido, time: outroTime(jogador.time) }),
                )
              }
            >
              Passar para o {nomeDoTime(outroTime(jogador.time))}
            </Botao>
          )}
          {desteAparelho(escolhido) && (
            <Botao tipo="contorno" aoTocar={() => escolher(() => props.aoEscrever(escolhido))}>
              {enviouPapeis(sala, escolhido) ? 'Editar nome e papéis' : 'Escrever papéis'}
            </Botao>
          )}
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
