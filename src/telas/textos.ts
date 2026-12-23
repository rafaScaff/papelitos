import type { Rodada, Sala, Time } from '../jogo';

type TextoRodada = {
  nome: string;
  curto: string;
  regra: string;
  /** Título e regra na tela de fim da rodada anterior. */
  chamada: string;
  detalhe: string;
};

export const RODADAS: Record<Rodada, TextoRodada> = {
  1: {
    nome: 'Descrição livre',
    curto: 'Descrição',
    regra: 'Explique o que está no papel sem dizer o que está escrito.',
    chamada: 'Primeiro, descrição livre',
    detalhe: 'Explique o que está no papel sem dizer o que está escrito.',
  },
  2: {
    nome: 'Uma palavra só',
    curto: 'Uma palavra',
    regra: 'Escolha uma única palavra como dica: pode repetir, mas não trocar.',
    chamada: 'Agora, uma palavra só',
    detalhe: 'Escolha uma única palavra como dica: pode repetir, mas não trocar.',
  },
  3: {
    nome: 'Só mímica',
    curto: 'Mímica',
    regra: 'Faça gestos, sem falar nem fazer sons.',
    chamada: 'Agora, só mímica',
    detalhe: 'Faça gestos, sem falar nem fazer sons.',
  },
};

/** Com espaço que não quebra, para "A" não cair sozinho na linha de baixo. */
export const nomeDoTime = (time: Time) => `Time\u00a0${time}`;
/** O id de quem escreve no próprio celular é o do aparelho. */
export const nomeDoAnfitriao = (sala: Sala) =>
  sala.jogadores[sala.anfitriaoUid]?.nome ?? 'o anfitrião';
export const outroTime = (time: Time): Time => (time === 'A' ? 'B' : 'A');

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

const lista = new Intl.ListFormat('pt-BR', { type: 'conjunction' });
export const juntar = (nomes: string[]) => lista.format(nomes);
