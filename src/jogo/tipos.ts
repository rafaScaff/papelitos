export type Time = 'A' | 'B';
export type Rodada = 1 | 2 | 3;
export type Fase = 'sala' | 'preparacao' | 'turno' | 'revisao' | 'fimRodada' | 'resultado';
export type Pontos = Record<Time, number>;

export type Config = {
  papeisPorPessoa: number;
  maxCaracteres: number;
  /** Segundos de cada rodada. */
  tempos: [number, number, number];
  modo: 'umCelular' | 'cadaUm';
};

export type Jogador = { nome: string; time: Time; ordem: number; aparelhoUid: string };
export type Papel = { texto: string; autorId: string };

export type Turno = {
  representanteId: string;
  /** Milissegundos, em hora do servidor. */
  terminaEm: number;
  /** null quando o turno já acabou. */
  papelAtualId: string | null;
  papelPuladoId: string | null;
  acertos: Record<string, { ordem: number; valido: boolean }>;
};

export type Sala = {
  codigo: string;
  anfitriaoUid: string;
  fase: Fase;
  config: Config;
  jogadores: Record<string, Jogador>;
  papeis: Record<string, Papel>;
  rodada: Rodada;
  /** Papéis ainda não acertados na rodada, inclusive o que está na tela. */
  cesta: Record<string, true>;
  timeDaVez: Time;
  /** Quantos turnos cada time já jogou. A posição na fila é o resto da divisão. */
  filas: Pontos;
  /** Existe apenas nas fases 'turno' e 'revisao'. */
  turno: Turno | null;
  /** Só inclui turnos com a revisão confirmada. */
  placar: Record<Rodada, Pontos>;
  /** Acertos confirmados nos turnos em que cada pessoa deu as dicas, somando as rodadas. */
  acertosPorPessoa: Record<string, number>;
};

export type Acao =
  // Sala
  | { tipo: 'entrar'; jogadorId: string; nome: string; aparelhoUid: string }
  | { tipo: 'renomear'; jogadorId: string; nome: string }
  | { tipo: 'remover'; jogadorId: string }
  | { tipo: 'mover'; jogadorId: string; time: Time }
  | { tipo: 'sortearTimes' }
  | { tipo: 'enviarPapeis'; jogadorId: string; textos: string[] }
  | { tipo: 'comecarJogo' }
  // Partida
  | { tipo: 'comecarTurno' }
  | { tipo: 'acertar'; papelId: string }
  | { tipo: 'pular'; papelId: string }
  | { tipo: 'encerrarTurno' }
  | { tipo: 'marcarAcerto'; papelId: string; valido: boolean }
  | { tipo: 'confirmarRevisao' }
  | { tipo: 'avancarRodada' }
  | { tipo: 'jogarDeNovo' };

/** Tudo que não é previsível entra por aqui. */
export type Contexto = {
  /** Hora atual em milissegundos, corrigida para a hora do servidor. */
  agora: number;
  /** Devolve um número de 0 (inclusive) a 1 (exclusive), como Math.random. */
  sorteio: () => number;
};
