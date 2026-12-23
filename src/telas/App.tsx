import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { aparelhoDoTurno, enviouPapeis, representanteDaVez } from '../jogo';
import type { Acao, Sala as EstadoSala } from '../jogo';
import { novoId } from '../sync/ids';
import type { Sincronizacao } from '../sync';
import { Configuracao } from './Configuracao';
import { Demais } from './Demais';
import { Escrever } from './Escrever';
import { preencherComExemplos } from './exemplos';
import { FimRodada } from './FimRodada';
import { useTelaLigada } from './ganchos';
import { Inicio } from './Inicio';
import { Botao, Painel } from './pecas';
import { Preparacao } from './Preparacao';
import { Recado } from './Recado';
import { Resultado } from './Resultado';
import { Revisao } from './Revisao';
import { Sala } from './Sala';
import { nomeDoAnfitriao } from './textos';
import { Turno } from './Turno';

export function App({ sync }: { sync: Sincronizacao }) {
  const { situacao, conectado, sala, aviso } = useSyncExternalStore(sync.observar, sync.estado);
  const [configurando, setConfigurando] = useState(false);
  useTelaLigada(sala !== null && sala.fase !== 'sala');

  const tela = () => {
    if (situacao === 'falhou') {
      return (
        <Recado
          titulo="Não deu para conectar"
          botao={{ texto: 'Tentar de novo', aoTocar: () => location.reload() }}
        >
          Confira a internet deste aparelho.
        </Recado>
      );
    }
    if (situacao === 'abrindo') return <Recado titulo="Abrindo…" />;
    if (sala) {
      const joga =
        sala.anfitriaoUid === sync.uid() || sala.fase === 'sala' || sala.config.modo === 'cadaUm';
      return joga ? (
        <Partida key={sala.codigo} sync={sync} sala={sala} />
      ) : (
        <Convidado sync={sync} sala={sala} />
      );
    }
    if (configurando) {
      return (
        <Configuracao
          aoVoltar={() => setConfigurando(false)}
          aoAbrir={async (config) => {
            const abriu = await sync.criarSala(config);
            if (abriu) setConfigurando(false);
            return abriu;
          }}
        />
      );
    }
    return (
      <Inicio
        key={aviso}
        aviso={aviso}
        aoCriar={() => setConfigurando(true)}
        aoEntrar={sync.abrirSala}
      />
    );
  };

  return (
    <>
      {tela()}
      {!conectado && <SemConexao />}
    </>
  );
}

/** Espera um pouco, porque toda abertura começa desconectada. */
function SemConexao() {
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setVisivel(true), 3000);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className="sem-conexao" role="status">
      {visivel && 'Sem conexão. Tentando de novo…'}
    </div>
  );
}

/** Outros celulares, depois que o jogo começa no modo de um celular só. */
function Convidado({ sync, sala }: { sync: Sincronizacao; sala: EstadoSala }) {
  const sair = { texto: 'Sair da sala', aoTocar: sync.sair };
  const participa = Object.values(sala.jogadores).some((j) => j.aparelhoUid === sync.uid());
  return participa ? (
    <Recado titulo="Acompanhe no celular do anfitrião" botao={sair} />
  ) : (
    <Recado titulo="O jogo desta sala já começou" botao={sair}>
      Peça para entrar na próxima partida.
    </Recado>
  );
}

/** Guarda na aba qual turno o anfitrião assumiu, para resistir a uma página recarregada. */
const CHAVE_ASSUMIDO = 'papelitos:turnoAssumido';

/** A sala, para todos, e a partida: no celular do anfitrião ou em todos, conforme o modo. */
function Partida({ sync, sala }: { sync: Sincronizacao; sala: EstadoSala }) {
  const uid = sync.uid();
  const anfitriao = sala.anfitriaoUid === uid;
  const agir = useCallback((acao: Acao) => void sync.enviar(acao), [sync]);
  const preencher = useCallback(() => void preencherComExemplos(sync), [sync]);

  /** Quem está escrevendo papéis. O id pode ainda não existir na sala. */
  const [escolhido, setEscolhido] = useState<string | null>(null);
  /** Vira true quando alguém passa da parada em "Tempo!" para a lista de acertos. */
  const [revisando, setRevisando] = useState(false);
  const [encerrando, setEncerrando] = useState(false);
  const pedirFim = () => setEncerrando(true);

  /** Muda a cada turno, então uma confirmação nunca vale para a pessoa seguinte. */
  const turnoId = `${sala.codigo}:${sala.rodada}:${sala.filas.A}:${sala.filas.B}`;
  const [confirmado, setConfirmado] = useState('');
  const [assumido, setAssumido] = useState(() => sessionStorage.getItem(CHAVE_ASSUMIDO) ?? '');
  const assumir = () => {
    sessionStorage.setItem(CHAVE_ASSUMIDO, turnoId);
    setAssumido(turnoId);
  };
  const minhaVez = aparelhoDoTurno(sala) === uid || (anfitriao && assumido === turnoId);
  const encerrarTurno = useCallback(() => agir({ tipo: 'encerrarTurno' }), [agir]);
  const papel = { anfitriao, nomeDoAnfitriao: nomeDoAnfitriao(sala) };

  /** Convidado que ainda não enviou os papéis vai direto escrever. */
  const obrigatorio = !anfitriao && !enviouPapeis(sala, uid);
  const escrevendo = escolhido ?? (obrigatorio ? uid : null);

  const sairDaSala = () => {
    // Quem já aparece na sala sai da lista, para o jogo não ficar esperando.
    const meus = Object.entries(sala.jogadores).filter(([, j]) => j.aparelhoUid === uid);
    void Promise.all(
      meus.map(([jogadorId]) => sync.enviar({ tipo: 'remover', jogadorId })),
    ).then(sync.sair);
  };

  const nomear = async (jogadorId: string, novoNome: string): Promise<boolean> => {
    const nome = novoNome.trim();
    const atual = () => sync.estado().sala?.jogadores[jogadorId];
    if (atual()?.nome === nome) return true;
    const aceito = await sync.enviar(
      atual()
        ? { tipo: 'renomear', jogadorId, nome }
        : { tipo: 'entrar', jogadorId, nome, aparelhoUid: uid },
    );
    // Dois pedidos seguidos com o mesmo nome: o segundo é recusado, mas o nome já vale.
    return aceito || atual()?.nome === nome;
  };

  const turno = () => (
    <Turno
      sala={sala}
      agora={sync.agora}
      agir={agir}
      textoRevisar={anfitriao ? 'Revisar acertos' : 'Ver acertos'}
      aoRevisar={() => setRevisando(true)}
    />
  );

  const botoesDaPreparacao = () => {
    const nome = sala.jogadores[representanteDaVez(sala) ?? '']?.nome ?? '';
    const pessoasAqui = Object.values(sala.jogadores).filter((j) => j.aparelhoUid === uid).length;
    const perguntar =
      sala.config.modo === 'cadaUm' &&
      confirmado !== turnoId &&
      assumido !== turnoId &&
      pessoasAqui > 1;
    const sair = anfitriao ? (
      <Botao tipo="texto" aoTocar={pedirFim}>
        Encerrar sala
      </Botao>
    ) : (
      <Botao tipo="texto" aoTocar={sync.sair}>
        Sair da sala
      </Botao>
    );
    if (!minhaVez) {
      return (
        <>
          <p className="espera" role="status">
            Aguarde {nome} começar.
          </p>
          {anfitriao && (
            <Botao tipo="contorno" aoTocar={assumir}>
              {nome} vai jogar neste celular
            </Botao>
          )}
          {sair}
        </>
      );
    }
    if (perguntar) {
      return (
        <>
          <p className="espera">Você é {nome}? Se não for, entregue o celular.</p>
          <Botao key="confirmar" grande aoTocar={() => setConfirmado(turnoId)}>
            Sim, sou eu
          </Botao>
          {sair}
        </>
      );
    }
    return (
      <>
        <Botao
          key="comecar"
          grande
          aoTocar={() => {
            setRevisando(false);
            agir({ tipo: 'comecarTurno' });
          }}
        >
          Começar
        </Botao>
        {sair}
      </>
    );
  };

  const tela = () => {
    switch (sala.fase) {
      case 'sala':
        return escrevendo !== null ? (
          <Escrever
            key={escrevendo}
            sala={sala}
            jogadorId={escrevendo}
            voltar={
              escolhido === null
                ? { texto: 'Sair da sala', aoTocar: sairDaSala }
                : { texto: 'Voltar', aoTocar: () => setEscolhido(null) }
            }
            aoNomear={(nome) => nomear(escrevendo, nome)}
            aoEnviar={async (nome, textos) => {
              if (!(await nomear(escrevendo, nome))) return false;
              const jogadorId = escrevendo;
              if (!(await sync.enviar({ tipo: 'enviarPapeis', jogadorId, textos }))) return false;
              setEscolhido(null);
              return true;
            }}
          />
        ) : (
          <Sala
            sala={sala}
            uid={uid}
            convite={sync.convite(sala.codigo)}
            agir={agir}
            aoEscrever={(id) => setEscolhido(id ?? novoId())}
            aoPreencher={import.meta.env.DEV ? preencher : undefined}
            aoEncerrar={pedirFim}
            aoSair={sairDaSala}
          />
        );
      case 'preparacao':
        return (
          <Preparacao key={turnoId} sala={sala}>
            {botoesDaPreparacao()}
          </Preparacao>
        );
      case 'turno':
        return minhaVez ? turno() : (
          <Demais
            sala={sala}
            agora={sync.agora}
            aoVencer={anfitriao ? encerrarTurno : undefined}
          />
        );
      case 'revisao':
        // Quem deu as dicas passa antes por "Tempo!", para um toque atrasado não anular um ponto.
        return minhaVez && !revisando ? turno() : (
          <Revisao
            {...papel}
            sala={sala}
            agir={agir}
            aoConfirmar={() => agir({ tipo: 'confirmarRevisao' })}
          />
        );
      case 'fimRodada':
        return (
          <FimRodada {...papel} sala={sala} aoAvancar={() => agir({ tipo: 'avancarRodada' })} />
        );
      case 'resultado':
        return (
          <Resultado
            {...papel}
            sala={sala}
            aoJogarDeNovo={() => agir({ tipo: 'jogarDeNovo' })}
            aoEncerrar={pedirFim}
            aoSair={sync.sair}
          />
        );
    }
  };

  return (
    <>
      {tela()}
      {encerrando && (
        <Painel titulo="Encerrar a sala?" aoFechar={() => setEncerrando(false)}>
          <p>Os papéis e o placar serão apagados para todos.</p>
          <Botao aoTocar={() => void sync.encerrar()}>Encerrar sala</Botao>
        </Painel>
      )}
    </>
  );
}

/** Aberto com ?local&demais: mostra a tela 7 em outra aba, durante um turno. */
export function Espectador({ sync }: { sync: Sincronizacao }) {
  const { sala } = useSyncExternalStore(sync.observar, sync.estado);
  return sala?.fase === 'turno' ? (
    <Demais sala={sala} agora={sync.agora} />
  ) : (
    <Recado titulo="Acompanhe no celular do anfitrião" />
  );
}
