import { representanteDaVez } from './consultas';
import type { Acao, Sala } from './tipos';

/** Aparelho em que o turno acontece. */
export function aparelhoDoTurno(sala: Sala): string | null {
  if (sala.config.modo === 'umCelular') return sala.anfitriaoUid;
  return sala.jogadores[representanteDaVez(sala) ?? '']?.aparelhoUid ?? null;
}

/** Diz se este aparelho pode pedir a ação. `aplicar` cuida do resto das regras. */
export function podeAgir(sala: Sala, uid: string, acao: Acao): boolean {
  const anfitriao = sala.anfitriaoUid === uid;
  switch (acao.tipo) {
    case 'entrar':
      return acao.aparelhoUid === uid;
    // Nem o anfitrião mexe nos papéis de quem está em outro aparelho.
    case 'renomear':
    case 'enviarPapeis':
      return sala.jogadores[acao.jogadorId]?.aparelhoUid === uid;
    case 'remover':
      return anfitriao || sala.jogadores[acao.jogadorId]?.aparelhoUid === uid;
    case 'comecarTurno':
    case 'acertar':
    case 'pular':
      return aparelhoDoTurno(sala) === uid;
    // O anfitrião também encerra, para o caso de o representante perder a conexão.
    case 'encerrarTurno':
      return anfitriao || aparelhoDoTurno(sala) === uid;
    case 'mover':
    case 'sortearTimes':
    case 'comecarJogo':
    case 'marcarAcerto':
    case 'confirmarRevisao':
    case 'avancarRodada':
    case 'jogarDeNovo':
      return anfitriao;
  }
}
