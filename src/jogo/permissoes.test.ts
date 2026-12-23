import { describe, expect, it } from 'vitest';
import { podeAgir } from './index';
import type { Acao, Sala } from './index';
import { Mesa, mesaPronta } from './apoioTestes';

/** Cada pessoa no próprio aparelho, com o mesmo id. O anfitrião é "aparelho". */
function comAparelhosProprios(sala: Sala): Sala {
  const jogadores = Object.fromEntries(
    Object.entries(sala.jogadores).map(([id, j]) => [id, { ...j, aparelhoUid: id }]),
  );
  return { ...sala, jogadores };
}

describe('permissões', () => {
  const sala = comAparelhosProprios(new Mesa().comPessoas(2, 2).sala);

  it('só o anfitrião organiza a sala e conduz a partida', () => {
    const acoes: Acao[] = [
      { tipo: 'mover', jogadorId: 'a1', time: 'B' },
      { tipo: 'sortearTimes' },
      { tipo: 'comecarJogo' },
      { tipo: 'marcarAcerto', papelId: 'x', valido: false },
      { tipo: 'confirmarRevisao' },
      { tipo: 'avancarRodada' },
      { tipo: 'jogarDeNovo' },
    ];
    for (const acao of acoes) {
      expect(podeAgir(sala, 'aparelho', acao)).toBe(true);
      expect(podeAgir(sala, 'a1', acao)).toBe(false);
    }
  });

  it('cada aparelho só escreve pelas pessoas cadastradas nele', () => {
    const enviar: Acao = { tipo: 'enviarPapeis', jogadorId: 'a1', textos: [] };
    expect(podeAgir(sala, 'a1', enviar)).toBe(true);
    expect(podeAgir(sala, 'a2', enviar)).toBe(false);
    expect(podeAgir(sala, 'aparelho', enviar)).toBe(false);
    expect(podeAgir(sala, 'a2', { tipo: 'remover', jogadorId: 'a1' })).toBe(false);
    expect(podeAgir(sala, 'aparelho', { tipo: 'remover', jogadorId: 'a1' })).toBe(true);
  });

  it('o turno acontece no celular do anfitrião ou no do representante, conforme o modo', () => {
    const comecar: Acao = { tipo: 'comecarTurno' };
    const umCelular = comAparelhosProprios(mesaPronta().sala);
    expect(podeAgir(umCelular, 'aparelho', comecar)).toBe(true);
    expect(podeAgir(umCelular, 'a1', comecar)).toBe(false);

    const cadaUm: Sala = { ...umCelular, timeDaVez: 'A', config: { ...umCelular.config, modo: 'cadaUm' } };
    expect(podeAgir(cadaUm, 'a1', comecar)).toBe(true);
    expect(podeAgir(cadaUm, 'a2', comecar)).toBe(false);
    // O anfitrião pode assumir o turno de quem ficou sem celular.
    expect(podeAgir(cadaUm, 'aparelho', comecar)).toBe(true);
    expect(podeAgir(cadaUm, 'aparelho', { tipo: 'encerrarTurno' })).toBe(true);
  });
});

it('renomear recusa nome vazio ou de outra pessoa e preserva os papéis', () => {
  const mesa = new Mesa().comPessoas(2, 2).todosEnviam();
  const { papeis } = mesa.sala;
  const renomear = (nome: string) => mesa.faz({ tipo: 'renomear', jogadorId: 'a1', nome });
  expect(renomear(' ')).toBe(false);
  expect(renomear('B1')).toBe(false);
  expect(renomear('A1')).toBe(true); // Só mudou a maiúscula do próprio nome.
  expect(renomear(' Ana ')).toBe(true);
  expect(mesa.sala.jogadores.a1!.nome).toBe('Ana');
  expect(mesa.sala.papeis).toEqual(papeis);
});
