import { expect, it } from 'vitest';
import { Mesa, mesaPronta } from '../jogo/apoioTestes';
import type { Sala } from '../jogo';
import { normalizar } from './normalizar';

/** Imita o que o Realtime Database faz com os dados. */
function gravarELer(valor: unknown): unknown {
  if (typeof valor !== 'object' || valor === null) return valor;
  const pares = Object.entries(valor)
    .map(([chave, v]) => [chave, gravarELer(v)] as const)
    .filter(([, v]) => v !== null && v !== undefined);
  if (pares.length === 0) return null;
  if (pares.every(([chave]) => /^\d$/.test(chave))) {
    const lista: unknown[] = [];
    for (const [chave, v] of pares) lista[Number(chave)] = v;
    return Array.from(lista, (v) => v ?? null);
  }
  return Object.fromEntries(pares);
}

const idaEVolta = (sala: Sala) =>
  normalizar(gravarELer({ ...sala, atualizadaEm: 123 }) as Parameters<typeof normalizar>[0]);

it('a sala volta igual do banco em todas as fases', () => {
  const vazia = new Mesa();
  expect(idaEVolta(vazia.sala)).toEqual(vazia.sala);

  const mesa = mesaPronta();
  const fases = new Set<string>();
  const conferir = () => {
    fases.add(mesa.sala.fase);
    expect(idaEVolta(mesa.sala)).toEqual(mesa.sala);
  };
  conferir();
  while (mesa.sala.fase !== 'resultado') {
    if (mesa.sala.fase === 'fimRodada') mesa.faz({ tipo: 'avancarRodada' });
    mesa.faz({ tipo: 'comecarTurno' });
    conferir(); // Sem acertos nem pulo.
    mesa.acerta(4);
    conferir(); // Cesta vazia e nenhum papel na tela.
    mesa.faz({ tipo: 'confirmarRevisao' });
    conferir();
  }
  expect([...fases].sort()).toEqual(['fimRodada', 'preparacao', 'resultado', 'revisao', 'turno']);
  expect(normalizar(null)).toBeNull();
});
