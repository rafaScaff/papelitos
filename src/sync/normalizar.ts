import type { Pontos, Sala, Turno } from '../jogo';

/** O que fica gravado no banco: a sala e a hora da última mudança. */
export type SalaGravada = Sala & { atualizadaEm: number };

/** Uma sala parada há mais tempo que isto pode ter o código reaproveitado. */
export const VALIDADE_MS = 24 * 60 * 60 * 1000;

const SEM_PONTOS: Pontos = { A: 0, B: 0 };

/**
 * O Realtime Database apaga nulos e objetos vazios, e devolve como lista os objetos
 * com chaves 1, 2 e 3. Aqui a sala volta ao formato que as regras esperam.
 */
export function normalizar(gravada: Partial<SalaGravada> | null): Sala | null {
  if (!gravada) return null;
  const { atualizadaEm: _, ...sala } = gravada as SalaGravada;
  const placar = (gravada.placar ?? {}) as Partial<Sala['placar']>;
  return {
    ...sala,
    jogadores: sala.jogadores ?? {},
    papeis: sala.papeis ?? {},
    cesta: sala.cesta ?? {},
    acertosPorPessoa: sala.acertosPorPessoa ?? {},
    turno: normalizarTurno(sala.turno),
    placar: {
      1: placar[1] ?? SEM_PONTOS,
      2: placar[2] ?? SEM_PONTOS,
      3: placar[3] ?? SEM_PONTOS,
    },
  };
}

function normalizarTurno(turno: Partial<Turno> | null | undefined): Turno | null {
  if (!turno) return null;
  return {
    ...(turno as Turno),
    papelAtualId: turno.papelAtualId ?? null,
    papelPuladoId: turno.papelPuladoId ?? null,
    acertos: turno.acertos ?? {},
  };
}
