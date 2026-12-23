import { expect, it } from 'vitest';
import { mesaPronta } from './apoioTestes';
import { acertosDoTurno, papeisRestantes, placarTotal, ranking, representanteDaVez } from './index';

it('o ranking soma os acertos confirmados de quem deu as dicas', () => {
  const mesa = mesaPronta();
  const esperado: Record<string, number> = {};
  let anulou = false;
  while (mesa.sala.fase !== 'resultado') {
    if (mesa.sala.fase === 'fimRodada') mesa.faz({ tipo: 'avancarRodada' });
    const quem = representanteDaVez(mesa.sala)!;
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.acerta(papeisRestantes(mesa.sala));
    const primeiro = acertosDoTurno(mesa.sala)[0]!;
    if (!anulou) {
      anulou = mesa.faz({ tipo: 'marcarAcerto', papelId: primeiro.papelId, valido: false });
    }
    const validos = acertosDoTurno(mesa.sala).filter((acerto) => acerto.valido).length;
    esperado[quem] = (esperado[quem] ?? 0) + validos;
    mesa.faz({ tipo: 'confirmarRevisao' });
  }
  expect(anulou).toBe(true);

  const lista = ranking(mesa.sala);
  expect(lista).toHaveLength(Object.keys(mesa.sala.jogadores).length);
  for (const { jogadorId, acertos } of lista) expect(acertos).toBe(esperado[jogadorId] ?? 0);
  const { A, B } = placarTotal(mesa.sala);
  expect(lista.reduce((soma, { acertos }) => soma + acertos, 0)).toBe(A + B);

  mesa.faz({ tipo: 'jogarDeNovo' });
  expect(ranking(mesa.sala).every(({ acertos }) => acertos === 0)).toBe(true);
});

it('empates dividem a posição, e a seguinte é pulada', () => {
  const { sala } = mesaPronta();
  const [a, b, c, d] = Object.keys(sala.jogadores) as [string, string, string, string];
  const lista = ranking({ ...sala, acertosPorPessoa: { [a]: 2, [b]: 5, [c]: 5 } });
  expect(lista.map(({ posicao }) => posicao).slice(0, 4)).toEqual([1, 1, 3, 4]);
  expect(lista[2]!.jogadorId).toBe(a);
  expect(lista[3]).toEqual({ jogadorId: d, acertos: 0, posicao: 4 });
});
