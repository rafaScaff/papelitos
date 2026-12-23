import { aplicar, criarSala } from '../jogo';
import type { Sala } from '../jogo';
import { novoCodigo } from './ids';
import type { Sincronizacao } from './tipos';

const CHAVE = 'papelitos:sala';
const UID = 'local';

type Armazem = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Partida em um só aparelho, guardada no navegador para sobreviver a um recarregamento.
 * Outra aba do mesmo navegador acompanha a partida.
 */
export function criarSincronizacaoLocal(armazem: Armazem = localStorage): Sincronizacao {
  const avisos = new Set<() => void>();
  let sala = ler();

  function ler(): Sala | null {
    try {
      return JSON.parse(armazem.getItem(CHAVE) ?? 'null') as Sala | null;
    } catch {
      return null;
    }
  }

  function trocar(nova: Sala | null): void {
    sala = nova;
    if (nova) armazem.setItem(CHAVE, JSON.stringify(nova));
    else armazem.removeItem(CHAVE);
    avisos.forEach((aviso) => aviso());
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (evento) => {
      if (evento.key !== CHAVE && evento.key !== null) return;
      sala = ler();
      avisos.forEach((aviso) => aviso());
    });
  }

  return {
    uid: UID,
    agora: () => Date.now(),
    atual: () => sala,
    observar(aviso) {
      avisos.add(aviso);
      return () => avisos.delete(aviso);
    },
    async criarSala(config) {
      trocar(criarSala({ codigo: novoCodigo(), anfitriaoUid: UID, config }));
    },
    async enviar(acao) {
      if (!sala) return false;
      const nova = aplicar(sala, acao, { agora: Date.now(), sorteio: Math.random });
      if (nova === sala) return false;
      trocar(nova);
      return true;
    },
    async encerrar() {
      trocar(null);
    },
  };
}
