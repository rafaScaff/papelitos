import { useCallback, useState, useSyncExternalStore } from 'react';
import type { Acao } from '../jogo';
import { novoId } from '../sync';
import type { Sincronizacao } from '../sync';
import { Configuracao } from './Configuracao';
import { Acompanhe, Demais } from './Demais';
import { Escrever } from './Escrever';
import { preencherComExemplos } from './exemplos';
import { FimRodada } from './FimRodada';
import { useTelaLigada } from './ganchos';
import { Inicio } from './Inicio';
import { Botao, Painel } from './pecas';
import { Preparacao } from './Preparacao';
import { Resultado } from './Resultado';
import { Revisao } from './Revisao';
import { Sala } from './Sala';
import { Turno } from './Turno';

export function App({ sync }: { sync: Sincronizacao }) {
  const sala = useSyncExternalStore(sync.observar, sync.atual);
  const agir = useCallback((acao: Acao) => void sync.enviar(acao), [sync]);

  const [configurando, setConfigurando] = useState(false);
  /** Quem está escrevendo papéis. O id pode ainda não existir na sala. */
  const [escrevendo, setEscrevendo] = useState<string | null>(null);
  /** Vira true quando alguém passa da parada em "Tempo!" para a lista de acertos. */
  const [revisando, setRevisando] = useState(false);
  const [encerrando, setEncerrando] = useState(false);
  useTelaLigada(sala !== null && sala.fase !== 'sala');

  if (!sala) {
    return configurando ? (
      <Configuracao
        aoVoltar={() => setConfigurando(false)}
        aoAbrir={(config) => {
          setConfigurando(false);
          void sync.criarSala(config);
        }}
      />
    ) : (
      <Inicio aoCriar={() => setConfigurando(true)} />
    );
  }

  const pedirFim = () => setEncerrando(true);

  const enviarPapeis = async (jogadorId: string, nome: string, textos: string[]) => {
    if (!sala.jogadores[jogadorId]) {
      // Recusado se outra pessoa acabou de usar o nome: a tela continua aberta e avisa.
      const entrou = await sync.enviar({
        tipo: 'entrar',
        jogadorId,
        nome,
        aparelhoUid: sync.uid,
      });
      if (!entrou) return;
    }
    if (await sync.enviar({ tipo: 'enviarPapeis', jogadorId, textos })) setEscrevendo(null);
  };

  const tela = () => {
    switch (sala.fase) {
      case 'sala':
        return escrevendo !== null ? (
          <Escrever
            sala={sala}
            jogadorId={escrevendo}
            aoVoltar={() => setEscrevendo(null)}
            aoEnviar={(nome, textos) => void enviarPapeis(escrevendo, nome, textos)}
          />
        ) : (
          <Sala
            sala={sala}
            meuId={sync.uid}
            agir={agir}
            aoEscrever={(id) => setEscrevendo(id ?? novoId())}
            aoPreencher={() => void preencherComExemplos(sync)}
            aoEncerrar={pedirFim}
          />
        );
      case 'preparacao':
        return (
          <Preparacao
            sala={sala}
            aoComecar={() => {
              setRevisando(false);
              agir({ tipo: 'comecarTurno' });
            }}
            aoEncerrar={pedirFim}
          />
        );
      case 'turno':
      case 'revisao':
        return sala.fase === 'revisao' && revisando ? (
          <Revisao
            sala={sala}
            agir={agir}
            aoConfirmar={() => agir({ tipo: 'confirmarRevisao' })}
          />
        ) : (
          <Turno
            sala={sala}
            agora={sync.agora}
            agir={agir}
            aoRevisar={() => setRevisando(true)}
          />
        );
      case 'fimRodada':
        return <FimRodada sala={sala} aoAvancar={() => agir({ tipo: 'avancarRodada' })} />;
      case 'resultado':
        return (
          <Resultado
            sala={sala}
            aoJogarDeNovo={() => agir({ tipo: 'jogarDeNovo' })}
            aoEncerrar={pedirFim}
          />
        );
    }
  };

  return (
    <>
      {tela()}
      {encerrando && (
        <Painel titulo="Encerrar a sala?" aoFechar={() => setEncerrando(false)}>
          <p>Os papéis e o placar serão apagados.</p>
          <Botao
            aoTocar={() => {
              setEncerrando(false);
              setRevisando(false);
              setEscrevendo(null);
              void sync.encerrar();
            }}
          >
            Encerrar sala
          </Botao>
        </Painel>
      )}
    </>
  );
}

/** Aberto com ?demais: mostra em outra aba o que os outros celulares veriam. */
export function Espectador({ sync }: { sync: Sincronizacao }) {
  const sala = useSyncExternalStore(sync.observar, sync.atual);
  return sala?.fase === 'turno' ? <Demais sala={sala} agora={sync.agora} /> : <Acompanhe />;
}
