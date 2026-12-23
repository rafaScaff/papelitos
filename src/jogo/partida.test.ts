import { describe, expect, it } from 'vitest';
import {
  acertosDoTurno,
  papeisRestantes,
  placarTotal,
  podePular,
  representanteDaVez,
  vencedor,
} from './index';
import { mesaPronta } from './apoioTestes';

/** Cada rodada termina em um turno só, em que o time da vez acerta tudo. */
function jogaAteOFim(mesa = mesaPronta()) {
  while (mesa.sala.fase !== 'resultado') {
    if (mesa.sala.fase === 'fimRodada') mesa.faz({ tipo: 'avancarRodada' });
    mesa.jogaTurno(papeisRestantes(mesa.sala));
  }
  return mesa;
}

describe('turno', () => {
  it('usa o tempo da rodada, contado a partir de Começar', () => {
    const mesa = mesaPronta();
    for (const segundos of [30, 40, 50]) {
      mesa.agora += 12_345;
      mesa.faz({ tipo: 'comecarTurno' });
      expect(mesa.sala.turno!.terminaEm).toBe(mesa.agora + segundos * 1000);
      mesa.acerta(4);
      mesa.faz({ tipo: 'confirmarRevisao' });
      mesa.faz({ tipo: 'avancarRodada' });
    }
  });

  it('não encerra antes da hora nem recomeça com toque duplo em Começar', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.agora = mesa.sala.turno!.terminaEm - 1;
    expect(mesa.faz({ tipo: 'comecarTurno' })).toBe(false);
    expect(mesa.faz({ tipo: 'encerrarTurno' })).toBe(false);
    expect(mesa.faz({ tipo: 'acertar', papelId: mesa.atual() })).toBe(true);
  });

  it('termina na hora quando a cesta esvazia', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.acerta(4);
    expect(mesa.sala.fase).toBe('revisao');
    expect(mesa.sala.turno!.papelAtualId).toBeNull();
  });

  it('não deixa pular o único papel da cesta', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.acerta(3);
    expect(podePular(mesa.sala)).toBe(false);
    expect(mesa.faz({ tipo: 'pular', papelId: mesa.atual() })).toBe(false);
  });

  it('pular não tira ponto nem papel da cesta', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.faz({ tipo: 'pular', papelId: mesa.atual() });
    expect(papeisRestantes(mesa.sala)).toBe(4);
    expect(acertosDoTurno(mesa.sala)).toEqual([]);
  });
});

describe('revisão', () => {
  it('um turno sem acertos também passa pela revisão', () => {
    const mesa = mesaPronta();
    const time = mesa.sala.timeDaVez;
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.acabaTempo();
    expect(mesa.sala.fase).toBe('revisao');
    expect(acertosDoTurno(mesa.sala)).toEqual([]);
    mesa.faz({ tipo: 'confirmarRevisao' });
    expect(mesa.sala.fase).toBe('preparacao');
    expect(mesa.sala.timeDaVez).not.toBe(time);
  });

  it('lista na ordem dos acertos e permite desfazer uma anulação', () => {
    const mesa = mesaPronta();
    const time = mesa.sala.timeDaVez;
    mesa.faz({ tipo: 'comecarTurno' });
    const primeiro = mesa.atual();
    mesa.acerta();
    const segundo = mesa.atual();
    mesa.acerta();
    expect(mesa.faz({ tipo: 'marcarAcerto', papelId: primeiro, valido: false })).toBe(false);
    mesa.acabaTempo();

    mesa.faz({ tipo: 'marcarAcerto', papelId: primeiro, valido: false });
    expect(acertosDoTurno(mesa.sala).map((a) => [a.papelId, a.valido])).toEqual([
      [primeiro, false],
      [segundo, true],
    ]);
    mesa.faz({ tipo: 'marcarAcerto', papelId: primeiro, valido: true });
    mesa.faz({ tipo: 'confirmarRevisao' });
    expect(mesa.sala.placar[1][time]).toBe(2);
    expect(mesa.faz({ tipo: 'confirmarRevisao' })).toBe(false);
  });
});

describe('rodadas e resultado', () => {
  it('a rodada seguinte começa com a cesta cheia e o outro time', () => {
    const mesa = mesaPronta();
    const time = mesa.sala.timeDaVez;
    mesa.jogaTurno(4);
    expect(mesa.sala.fase).toBe('fimRodada');
    mesa.faz({ tipo: 'avancarRodada' });
    expect(mesa.sala.rodada).toBe(2);
    expect(papeisRestantes(mesa.sala)).toBe(4);
    expect(mesa.sala.timeDaVez).not.toBe(time);
    expect(mesa.faz({ tipo: 'avancarRodada' })).toBe(false);
  });

  it('a rodada 3 vai direto para o resultado, com o vencedor pela soma', () => {
    const mesa = mesaPronta();
    const quemComecou = mesa.sala.timeDaVez;
    jogaAteOFim(mesa);
    // Cada rodada foi de um time: quem começou venceu a 1 e a 3.
    expect(mesa.sala.rodada).toBe(3);
    expect(placarTotal(mesa.sala)[quemComecou]).toBe(8);
    expect(vencedor(mesa.sala)).toBe(quemComecou);
  });

  it('jogar de novo mantém pessoas, times e configurações e zera o resto', () => {
    const mesa = jogaAteOFim();
    const { jogadores, config } = mesa.sala;
    mesa.faz({ tipo: 'jogarDeNovo' });
    expect(mesa.sala).toMatchObject({ fase: 'sala', rodada: 1, turno: null, jogadores, config });
    expect(mesa.sala.papeis).toEqual({});
    expect(mesa.sala.cesta).toEqual({});
    expect(placarTotal(mesa.sala)).toEqual({ A: 0, B: 0 });
    expect(mesa.faz({ tipo: 'comecarJogo' })).toBe(false);

    mesa.todosEnviam();
    expect(mesa.faz({ tipo: 'comecarJogo' })).toBe(true);
    expect(representanteDaVez(mesa.sala)).toMatch(/^[ab]1$/);
  });
});

it('aplicar não altera o estado recebido', () => {
  const mesa = mesaPronta();
  const congelar = (valor: unknown): void => {
    if (typeof valor !== 'object' || valor === null || Object.isFrozen(valor)) return;
    Object.freeze(valor);
    Object.values(valor).forEach(congelar);
  };
  const fazOriginal = mesa.faz.bind(mesa);
  mesa.faz = (acao) => {
    congelar(mesa.sala); // Qualquer alteração indevida passa a lançar erro.
    return fazOriginal(acao);
  };
  jogaAteOFim(mesa);
  mesa.faz({ tipo: 'jogarDeNovo' });
  mesa.faz({ tipo: 'sortearTimes' });
  mesa.todosEnviam();
  mesa.faz({ tipo: 'remover', jogadorId: 'a1' });
  expect(mesa.sala.fase).toBe('sala');
});
