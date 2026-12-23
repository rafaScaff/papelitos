import { aplicar, criarSala, CONFIG_PADRAO } from './index';
import type { Acao, Config, Sala, Time } from './index';

/** Sorteio previsível: a mesma semente gera sempre a mesma sequência. */
export function sorteioFixo(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Conduz uma sala, com relógio e sorteio controlados pelo teste. */
export class Mesa {
  sala: Sala;
  agora = 1_000_000;
  sorteio: () => number;

  constructor(config: Partial<Config> = {}, semente = 1) {
    this.sala = criarSala({
      codigo: 'KTZP',
      anfitriaoUid: 'aparelho',
      config: { ...CONFIG_PADRAO, ...config },
    });
    this.sorteio = sorteioFixo(semente);
  }

  /** Aplica a ação e informa se ela foi aceita. */
  faz(acao: Acao): boolean {
    const antes = this.sala;
    this.sala = aplicar(antes, acao, { agora: this.agora, sorteio: this.sorteio });
    return this.sala !== antes;
  }

  /** Coloca as pessoas a1, a2... no Time A e b1, b2... no Time B. */
  comPessoas(noA: number, noB: number): this {
    const incluir = (time: Time, total: number) => {
      for (let i = 1; i <= total; i++) {
        const jogadorId = `${time.toLowerCase()}${i}`;
        this.faz({ tipo: 'entrar', jogadorId, nome: jogadorId, aparelhoUid: 'aparelho' });
        this.faz({ tipo: 'mover', jogadorId, time });
      }
    };
    incluir('A', noA);
    incluir('B', noB);
    return this;
  }

  todosEnviam(texto = (id: string, n: number) => `${id} papel ${n}`): this {
    for (const jogadorId of Object.keys(this.sala.jogadores)) {
      const textos = Array.from({ length: this.sala.config.papeisPorPessoa }, (_, i) =>
        texto(jogadorId, i + 1),
      );
      this.faz({ tipo: 'enviarPapeis', jogadorId, textos });
    }
    return this;
  }

  atual(): string {
    const id = this.sala.turno?.papelAtualId;
    if (!id) throw new Error('Não há papel na tela');
    return id;
  }

  acerta(vezes = 1): void {
    for (let i = 0; i < vezes; i++) this.faz({ tipo: 'acertar', papelId: this.atual() });
  }

  acabaTempo(): void {
    this.agora = this.sala.turno!.terminaEm;
    this.faz({ tipo: 'encerrarTurno' });
  }

  /** Turno inteiro, da preparação até a revisão confirmada. */
  jogaTurno(acertos: number): void {
    this.faz({ tipo: 'comecarTurno' });
    this.acerta(acertos);
    if (this.sala.fase === 'turno') this.acabaTempo();
    this.faz({ tipo: 'confirmarRevisao' });
  }
}

/** Mesa já na preparação do primeiro turno. */
export function mesaPronta(
  noA = 2,
  noB = 2,
  config: Partial<Config> = { papeisPorPessoa: 1 },
  semente = 1,
): Mesa {
  const mesa = new Mesa(config, semente).comPessoas(noA, noB).todosEnviam();
  mesa.faz({ tipo: 'comecarJogo' });
  return mesa;
}
