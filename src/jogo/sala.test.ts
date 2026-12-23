import { describe, expect, it } from 'vitest';
import {
  ajustarConfig,
  CONFIG_PADRAO,
  enviouPapeis,
  jogadoresDoTime,
  podeComecarJogo,
  posicoesRepetidas,
} from './index';
import { Mesa, mesaPronta } from './apoioTestes';

const entrar = (jogadorId: string, nome = jogadorId) =>
  ({ tipo: 'entrar', jogadorId, nome, aparelhoUid: 'x' }) as const;

describe('configuração', () => {
  it('mantém os padrões e corrige valores fora da faixa ou do passo', () => {
    expect(ajustarConfig(CONFIG_PADRAO)).toEqual(CONFIG_PADRAO);
    expect(
      ajustarConfig({ papeisPorPessoa: 0, maxCaracteres: 99, tempos: [5, 42, 500], modo: 'cadaUm' }),
    ).toEqual({ papeisPorPessoa: 1, maxCaracteres: 60, tempos: [10, 40, 120], modo: 'cadaUm' });
  });
});

describe('times', () => {
  it('quem entra vai para o time menor', () => {
    for (let semente = 1; semente <= 20; semente++) {
      const mesa = new Mesa({}, semente);
      for (let i = 1; i <= 7; i++) {
        mesa.faz(entrar(`p${i}`));
        const tamanhos = [jogadoresDoTime(mesa.sala, 'A').length, jogadoresDoTime(mesa.sala, 'B').length];
        expect(Math.abs(tamanhos[0]! - tamanhos[1]!)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('com times iguais, o time de quem entra é sorteado', () => {
    const times = new Set<string>();
    for (let semente = 1; semente <= 20; semente++) {
      const mesa = new Mesa({}, semente);
      mesa.faz(entrar('p1'));
      times.add(mesa.sala.jogadores.p1!.time);
    }
    expect(times.size).toBe(2);
  });

  it('recusa nome vazio e pessoa repetida', () => {
    const mesa = new Mesa();
    expect(mesa.faz(entrar('p1', '   '))).toBe(false);
    expect(mesa.faz(entrar('p1', ' Ana '))).toBe(true);
    expect(mesa.sala.jogadores.p1!.nome).toBe('Ana');
    expect(mesa.faz(entrar('p1', 'Outra'))).toBe(false);
  });

  it('recusa nome já usado, mesmo com outras maiúsculas ou espaços', () => {
    const mesa = new Mesa();
    mesa.faz(entrar('p1', 'Ana Paula'));
    expect(mesa.faz(entrar('p2', 'Ana Paula'))).toBe(false);
    expect(mesa.faz(entrar('p2', ' ana  PAULA '))).toBe(false);
    expect(mesa.faz(entrar('p2', 'Ana'))).toBe(true);
    // O nome fica livre quando a pessoa sai.
    mesa.faz({ tipo: 'remover', jogadorId: 'p1' });
    expect(mesa.faz(entrar('p3', 'Ana Paula'))).toBe(true);
  });

  it('o anfitrião monta times desiguais, e quem é movido vai para o fim da fila', () => {
    const mesa = new Mesa().comPessoas(3, 2);
    mesa.faz({ tipo: 'mover', jogadorId: 'a1', time: 'B' });
    expect(jogadoresDoTime(mesa.sala, 'A')).toEqual(['a2', 'a3']);
    expect(jogadoresDoTime(mesa.sala, 'B')).toEqual(['b1', 'b2', 'a1']);
    mesa.faz({ tipo: 'mover', jogadorId: 'a1', time: 'A' });
    expect(jogadoresDoTime(mesa.sala, 'A')).toEqual(['a2', 'a3', 'a1']);
  });

  it('sortear de novo equilibra os times e preserva pessoas e papéis', () => {
    const mesa = new Mesa().comPessoas(5, 2).todosEnviam();
    const { papeis } = mesa.sala;
    mesa.faz({ tipo: 'sortearTimes' });
    const a = jogadoresDoTime(mesa.sala, 'A');
    const b = jogadoresDoTime(mesa.sala, 'B');
    expect([a.length, b.length].sort()).toEqual([3, 4]);
    expect([...a, ...b].sort()).toEqual(['a1', 'a2', 'a3', 'a4', 'a5', 'b1', 'b2']);
    expect(mesa.sala.papeis).toEqual(papeis);
  });
});

describe('papéis', () => {
  const enviar = (mesa: Mesa, textos: string[]) =>
    mesa.faz({ tipo: 'enviarPapeis', jogadorId: 'a1', textos });

  it('só aceita o envio completo, sem papéis em branco ou longos demais', () => {
    const mesa = new Mesa({ papeisPorPessoa: 2, maxCaracteres: 10 }).comPessoas(2, 2);
    expect(enviar(mesa, ['um'])).toBe(false);
    expect(enviar(mesa, ['um', 'dois', 'três'])).toBe(false);
    expect(enviar(mesa, ['um', '   '])).toBe(false);
    expect(enviar(mesa, ['um', '12345678901'])).toBe(false);
    expect(enviouPapeis(mesa.sala, 'a1')).toBe(false);
    expect(enviar(mesa, [' um ', '1234567890'])).toBe(true);
    expect(enviouPapeis(mesa.sala, 'a1')).toBe(true);
    expect(Object.values(mesa.sala.papeis).map((p) => p.texto)).toEqual(['um', '1234567890']);
  });

  it('recusa papéis repetidos da mesma pessoa, mas aceita entre pessoas', () => {
    const mesa = new Mesa({ papeisPorPessoa: 2 }).comPessoas(2, 2);
    expect(enviar(mesa, ['cadeira', 'cadeira'])).toBe(false);
    expect(enviar(mesa, ['pão de queijo', ' Pão  de QUEIJO '])).toBe(false);
    expect(enviar(mesa, ['avó', 'avô'])).toBe(true);
    expect(mesa.faz({ tipo: 'enviarPapeis', jogadorId: 'b1', textos: ['avó', 'avô'] })).toBe(true);
    expect(posicoesRepetidas(['a', '', 'A', '', 'b', 'a'])).toEqual([2, 5]);
  });

  it('enviar de novo substitui os anteriores', () => {
    const mesa = new Mesa({ papeisPorPessoa: 1 }).comPessoas(2, 2);
    enviar(mesa, ['antes']);
    enviar(mesa, ['depois']);
    expect(Object.values(mesa.sala.papeis).map((p) => p.texto)).toEqual(['depois']);
  });

  it('remover alguém apaga os papéis dessa pessoa', () => {
    const mesa = new Mesa({ papeisPorPessoa: 1 }).comPessoas(3, 2).todosEnviam();
    mesa.faz({ tipo: 'remover', jogadorId: 'a1' });
    expect(mesa.sala.jogadores).not.toHaveProperty('a1');
    expect(Object.values(mesa.sala.papeis).map((p) => p.autorId)).not.toContain('a1');
    expect(podeComecarJogo(mesa.sala)).toBe(true);
  });
});

describe('começar o jogo', () => {
  it('exige 2 pessoas por time', () => {
    const mesa = new Mesa().comPessoas(3, 1).todosEnviam();
    expect(mesa.faz({ tipo: 'comecarJogo' })).toBe(false);
  });

  it('exige os papéis de todos', () => {
    const mesa = new Mesa({ papeisPorPessoa: 1 }).comPessoas(2, 2).todosEnviam();
    mesa.faz(entrar('atrasada'));
    expect(mesa.faz({ tipo: 'comecarJogo' })).toBe(false);
    mesa.faz({ tipo: 'enviarPapeis', jogadorId: 'atrasada', textos: ['pronto'] });
    expect(mesa.faz({ tipo: 'comecarJogo' })).toBe(true);
  });

  it('sorteia o time que começa', () => {
    const times = new Set<string>();
    for (let semente = 1; semente <= 20; semente++) {
      times.add(mesaPronta(2, 2, { papeisPorPessoa: 1 }, semente).sala.timeDaVez);
    }
    expect(times.size).toBe(2);
  });

  it('depois do início, ninguém entra, sai, muda de time ou troca papéis', () => {
    const mesa = mesaPronta();
    expect(mesa.faz(entrar('novo'))).toBe(false);
    expect(mesa.faz({ tipo: 'remover', jogadorId: 'a1' })).toBe(false);
    expect(mesa.faz({ tipo: 'mover', jogadorId: 'a1', time: 'B' })).toBe(false);
    expect(mesa.faz({ tipo: 'sortearTimes' })).toBe(false);
    expect(mesa.faz({ tipo: 'enviarPapeis', jogadorId: 'a1', textos: ['outro'] })).toBe(false);
    expect(mesa.faz({ tipo: 'comecarJogo' })).toBe(false);
  });
});
