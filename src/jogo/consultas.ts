import { MINIMO_POR_TIME } from './config';
import type { Pontos, Sala, Time } from './tipos';

/** Ids dos jogadores do time, na ordem da fila. */
export function jogadoresDoTime(sala: Sala, time: Time): string[] {
  return Object.entries(sala.jogadores)
    .filter(([, jogador]) => jogador.time === time)
    .sort(([idA, a], [idB, b]) => a.ordem - b.ordem || (idA < idB ? -1 : 1))
    .map(([id]) => id);
}

/** Quem dá as dicas no turno atual ou no próximo. */
export function representanteDaVez(sala: Sala): string | null {
  if (sala.turno) return sala.turno.representanteId;
  const fila = jogadoresDoTime(sala, sala.timeDaVez);
  return fila[sala.filas[sala.timeDaVez] % fila.length] ?? null;
}

export function papeisRestantes(sala: Sala): number {
  return Object.keys(sala.cesta).length;
}

export function enviouPapeis(sala: Sala, jogadorId: string): boolean {
  const enviados = Object.values(sala.papeis).filter((papel) => papel.autorId === jogadorId);
  return enviados.length === sala.config.papeisPorPessoa;
}

/** Conta como a pessoa vê: um emoji simples vale 1. */
export function contarCaracteres(texto: string): number {
  return [...texto].length;
}

export function textoValido(sala: Sala, texto: string): boolean {
  const limpo = texto.trim();
  return limpo !== '' && contarCaracteres(limpo) <= sala.config.maxCaracteres;
}

/** Ignora maiúsculas e espaços a mais. Acentos contam: "avó" e "avô" são diferentes. */
function paraComparar(texto: string): string {
  return texto.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
}

/** `exceto` é a própria pessoa, que pode manter o nome que já tem. */
export function nomeEmUso(sala: Sala, nome: string, exceto?: string): boolean {
  const procurado = paraComparar(nome);
  return Object.entries(sala.jogadores).some(
    ([id, jogador]) => id !== exceto && paraComparar(jogador.nome) === procurado,
  );
}

/**
 * Posições dos textos que repetem um anterior da mesma lista. Ignora os que estão em branco.
 * Serve para os papéis de uma só pessoa: repetições entre pessoas são permitidas e não são avisadas.
 */
export function posicoesRepetidas(textos: string[]): number[] {
  const vistos = new Set<string>();
  const repetidas: number[] = [];
  textos.forEach((texto, i) => {
    const chave = paraComparar(texto);
    if (chave === '') return;
    if (vistos.has(chave)) repetidas.push(i);
    vistos.add(chave);
  });
  return repetidas;
}

export function podeComecarJogo(sala: Sala): boolean {
  return (
    sala.fase === 'sala' &&
    jogadoresDoTime(sala, 'A').length >= MINIMO_POR_TIME &&
    jogadoresDoTime(sala, 'B').length >= MINIMO_POR_TIME &&
    Object.keys(sala.jogadores).every((id) => enviouPapeis(sala, id))
  );
}

/** Não considera o relógio: `aplicar` também recusa o pulo depois do fim do tempo. */
export function podePular(sala: Sala): boolean {
  return (
    sala.fase === 'turno' &&
    sala.turno !== null &&
    sala.turno.papelPuladoId === null &&
    papeisRestantes(sala) > 1
  );
}

/** Papéis da revisão, na ordem em que foram acertados. Nunca inclui o pulado nem o interrompido. */
export function acertosDoTurno(sala: Sala): { papelId: string; texto: string; valido: boolean }[] {
  return Object.entries(sala.turno?.acertos ?? {})
    .sort(([, a], [, b]) => a.ordem - b.ordem)
    .map(([papelId, { valido }]) => ({
      papelId,
      texto: sala.papeis[papelId]?.texto ?? '',
      valido,
    }));
}

export function placarTotal(sala: Sala): Pontos {
  const { 1: r1, 2: r2, 3: r3 } = sala.placar;
  return { A: r1.A + r2.A + r3.A, B: r1.B + r2.B + r3.B };
}

/** Todos os jogadores, de quem teve mais acertos para quem teve menos. Empates dividem a posição. */
export function ranking(sala: Sala): { jogadorId: string; acertos: number; posicao: number }[] {
  const acertosDe = (id: string) => sala.acertosPorPessoa[id] ?? 0;
  const { jogadores } = sala;
  const ids = Object.keys(jogadores).sort(
    (a, b) =>
      acertosDe(b) - acertosDe(a) || jogadores[a]!.nome.localeCompare(jogadores[b]!.nome, 'pt-BR'),
  );
  return ids.map((jogadorId) => ({
    jogadorId,
    acertos: acertosDe(jogadorId),
    posicao: 1 + ids.filter((id) => acertosDe(id) > acertosDe(jogadorId)).length,
  }));
}

/** null enquanto o jogo não terminou. */
export function vencedor(sala: Sala): Time | 'empate' | null {
  if (sala.fase !== 'resultado') return null;
  const { A, B } = placarTotal(sala);
  if (A === B) return 'empate';
  return A > B ? 'A' : 'B';
}
