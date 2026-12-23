import { aplicar, criarSala, podeAgir } from '../jogo';
import type { Sala } from '../jogo';
import { criarEstado } from './estado';
import { novoCodigo } from './ids';
import { normalizar } from './normalizar';
import type { Sincronizacao } from './tipos';

const CHAVE = 'papelitos:sala';
const UID = 'local';

type Armazem = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Partida em um só aparelho, sem internet, guardada no navegador.
 * Outra aba do mesmo navegador acompanha a partida. Serve para testar.
 */
export function criarSincronizacaoLocal(armazem: Armazem = localStorage): Sincronizacao {
  function ler(): Sala | null {
    try {
      return normalizar(JSON.parse(armazem.getItem(CHAVE) ?? 'null') as Sala | null);
    } catch {
      return null;
    }
  }

  const estado = criarEstado({ situacao: 'pronto', conectado: true, sala: ler(), aviso: null });

  function trocar(sala: Sala | null): void {
    if (sala) armazem.setItem(CHAVE, JSON.stringify(sala));
    else armazem.removeItem(CHAVE);
    estado.mudar({ sala });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (evento) => {
      if (evento.key === CHAVE || evento.key === null) estado.mudar({ sala: ler() });
    });
  }

  return {
    uid: () => UID,
    agora: () => Date.now(),
    estado: estado.ler,
    observar: estado.observar,
    convite: () => null,
    async criarSala(config) {
      trocar(criarSala({ codigo: novoCodigo(), anfitriaoUid: UID, config }));
      return true;
    },
    async abrirSala() {
      return false;
    },
    async enviar(acao) {
      const { sala } = estado.ler();
      if (!sala || !podeAgir(sala, UID, acao)) return false;
      const nova = aplicar(sala, acao, { agora: Date.now(), sorteio: Math.random });
      if (nova === sala) return false;
      trocar(nova);
      return true;
    },
    sair: () => trocar(null),
    async encerrar() {
      trocar(null);
    },
  };
}
