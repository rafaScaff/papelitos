// Os 9 testes da seção 6 da especificação, na mesma ordem.
import { describe, expect, it } from 'vitest';
import { acertosDoTurno, papeisRestantes, placarTotal, podePular, vencedor } from './index';
import type { Time } from './index';
import { Mesa, mesaPronta } from './apoioTestes';

describe('testes obrigatórios', () => {
  it('1. a soma dos pontos da rodada é o total de papéis, em partidas sorteadas', () => {
    for (let semente = 1; semente <= 200; semente++) {
      const mesa = mesaPronta(2 + (semente % 3), 2 + (semente % 2), { papeisPorPessoa: 3 }, semente);
      const total = Object.keys(mesa.sala.papeis).length;
      let rodadasConferidas = 0;
      let passos = 0;

      while (mesa.sala.fase !== 'resultado') {
        if (++passos > 5000) throw new Error(`Partida ${semente} não terminou`);
        const { fase, rodada } = mesa.sala;
        if (fase === 'preparacao') mesa.faz({ tipo: 'comecarTurno' });
        else if (fase === 'turno') {
          mesa.agora += Math.floor(mesa.sorteio() * 15_000);
          const papelId = mesa.atual();
          if (mesa.agora >= mesa.sala.turno!.terminaEm) mesa.faz({ tipo: 'encerrarTurno' });
          else mesa.faz({ tipo: mesa.sorteio() < 0.2 ? 'pular' : 'acertar', papelId });
        } else if (fase === 'revisao') {
          for (const { papelId } of acertosDoTurno(mesa.sala)) {
            if (mesa.sorteio() < 0.15) mesa.faz({ tipo: 'marcarAcerto', papelId, valido: false });
          }
          mesa.faz({ tipo: 'confirmarRevisao' });
          if (mesa.sala.turno === null && papeisRestantes(mesa.sala) === 0) {
            const { A, B } = mesa.sala.placar[rodada];
            expect(A + B).toBe(total);
            rodadasConferidas++;
          }
        } else mesa.faz({ tipo: 'avancarRodada' });
      }

      expect(rodadasConferidas).toBe(3);
      const soma = placarTotal(mesa.sala);
      expect(soma.A + soma.B).toBe(total * 3);
    }
  });

  it('2. o segundo pulo no mesmo turno é recusado', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    expect(mesa.faz({ tipo: 'pular', papelId: mesa.atual() })).toBe(true);
    expect(podePular(mesa.sala)).toBe(false);
    expect(mesa.faz({ tipo: 'pular', papelId: mesa.atual() })).toBe(false);

    // No turno seguinte, volta a ser permitido.
    mesa.acabaTempo();
    mesa.faz({ tipo: 'confirmarRevisao' });
    mesa.faz({ tipo: 'comecarTurno' });
    expect(mesa.faz({ tipo: 'pular', papelId: mesa.atual() })).toBe(true);
  });

  it('3. o papel pulado só reaparece no mesmo turno quando é o único restante', () => {
    for (let semente = 1; semente <= 50; semente++) {
      const mesa = mesaPronta(2, 2, { papeisPorPessoa: 2 }, semente);
      mesa.faz({ tipo: 'comecarTurno' });
      const pulado = mesa.atual();
      mesa.faz({ tipo: 'pular', papelId: pulado });
      while (papeisRestantes(mesa.sala) > 1) {
        expect(mesa.atual()).not.toBe(pulado);
        mesa.acerta();
      }
      expect(mesa.atual()).toBe(pulado);
      mesa.acerta();
      expect(mesa.sala.fase).toBe('revisao');
    }
  });

  it('4. o papel interrompido volta para a cesta e não aparece na revisão, nem o pulado', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    const pulado = mesa.atual();
    mesa.faz({ tipo: 'pular', papelId: pulado });
    const acertado = mesa.atual();
    mesa.acerta();
    const interrompido = mesa.atual();
    mesa.acabaTempo();

    expect(mesa.sala.fase).toBe('revisao');
    expect(mesa.sala.turno!.papelAtualId).toBeNull();
    expect(mesa.sala.cesta).toHaveProperty(interrompido);
    expect(mesa.sala.cesta).toHaveProperty(pulado);
    expect(acertosDoTurno(mesa.sala).map((a) => a.papelId)).toEqual([acertado]);
  });

  it('5. anular o último acerto mantém a rodada aberta, com a vez do outro time', () => {
    const mesa = mesaPronta();
    const time = mesa.sala.timeDaVez;
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.acerta(3);
    const ultimo = mesa.atual();
    mesa.acerta();
    expect(mesa.sala.fase).toBe('revisao');
    mesa.faz({ tipo: 'marcarAcerto', papelId: ultimo, valido: false });
    mesa.faz({ tipo: 'confirmarRevisao' });

    expect(mesa.sala.fase).toBe('preparacao');
    expect(mesa.sala.rodada).toBe(1);
    expect(mesa.sala.cesta).toEqual({ [ultimo]: true });
    expect(mesa.sala.timeDaVez).not.toBe(time);
    expect(mesa.sala.placar[1][time]).toBe(3);
  });

  it('6. textos iguais contam como papéis independentes', () => {
    // Uma pessoa não repete os próprios papéis, mas pessoas diferentes podem coincidir.
    const mesa = new Mesa({ papeisPorPessoa: 1 }).comPessoas(4, 4).todosEnviam(() => 'cadeira');
    mesa.faz({ tipo: 'comecarJogo' });
    expect(papeisRestantes(mesa.sala)).toBe(8);
    const time = mesa.sala.timeDaVez;
    mesa.faz({ tipo: 'comecarTurno' });
    mesa.acerta(2);
    expect(papeisRestantes(mesa.sala)).toBe(6);
    mesa.acabaTempo();
    expect(acertosDoTurno(mesa.sala).map((a) => a.texto)).toEqual(['cadeira', 'cadeira']);
    mesa.faz({ tipo: 'confirmarRevisao' });
    expect(mesa.sala.placar[1][time]).toBe(2);
  });

  it('7. a alternância e as filas continuam entre rodadas, com times de 3 e 4 pessoas', () => {
    const mesa = mesaPronta(3, 4);
    const vistos: Record<Time, string[]> = { A: [], B: [] };
    const times: Time[] = [];
    const rodadas = new Set<number>();

    while (mesa.sala.fase !== 'resultado') {
      if (mesa.sala.fase === 'fimRodada') mesa.faz({ tipo: 'avancarRodada' });
      const time = mesa.sala.timeDaVez;
      times.push(time);
      rodadas.add(mesa.sala.rodada);
      mesa.faz({ tipo: 'comecarTurno' });
      vistos[time].push(mesa.sala.turno!.representanteId);
      // 7 papéis, 2 por turno: 4 turnos por rodada, 12 no jogo.
      mesa.acerta(Math.min(2, papeisRestantes(mesa.sala)));
      if (mesa.sala.fase === 'turno') mesa.acabaTempo();
      mesa.faz({ tipo: 'confirmarRevisao' });
    }

    expect(rodadas.size).toBe(3);
    expect(times).toHaveLength(12);
    times.slice(1).forEach((time, i) => expect(time).not.toBe(times[i]));
    expect(vistos.A).toEqual(['a1', 'a2', 'a3', 'a1', 'a2', 'a3']);
    expect(vistos.B).toEqual(['b1', 'b2', 'b3', 'b4', 'b1', 'b2']);
  });

  it('8. toque duplo ou toque após o fim do tempo não pontua', () => {
    const mesa = mesaPronta();
    mesa.faz({ tipo: 'comecarTurno' });
    const papelId = mesa.atual();
    expect(mesa.faz({ tipo: 'acertar', papelId })).toBe(true);
    expect(mesa.faz({ tipo: 'acertar', papelId })).toBe(false);
    expect(mesa.faz({ tipo: 'pular', papelId })).toBe(false);

    mesa.agora = mesa.sala.turno!.terminaEm;
    expect(mesa.faz({ tipo: 'acertar', papelId: mesa.atual() })).toBe(false);
    expect(mesa.faz({ tipo: 'pular', papelId: mesa.atual() })).toBe(false);
    expect(acertosDoTurno(mesa.sala)).toHaveLength(1);
  });

  it('9. o empate é reconhecido no resultado', () => {
    const mesa = mesaPronta();
    for (const rodada of [1, 2, 3]) {
      mesa.jogaTurno(2);
      expect(vencedor(mesa.sala)).toBeNull();
      mesa.jogaTurno(2);
      if (rodada < 3) mesa.faz({ tipo: 'avancarRodada' });
    }
    expect(mesa.sala.fase).toBe('resultado');
    expect(placarTotal(mesa.sala)).toEqual({ A: 6, B: 6 });
    expect(vencedor(mesa.sala)).toBe('empate');
  });
});
