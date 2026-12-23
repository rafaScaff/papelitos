import type { Config } from './tipos';

export const MINIMO_POR_TIME = 2;

export const CONFIG_PADRAO: Config = {
  papeisPorPessoa: 5,
  maxCaracteres: 30,
  tempos: [30, 40, 50],
  modo: 'umCelular',
};

export const FAIXAS = {
  papeisPorPessoa: { min: 1, max: 10, passo: 1 },
  maxCaracteres: { min: 10, max: 60, passo: 5 },
  tempo: { min: 10, max: 120, passo: 5 },
} as const;

type Faixa = { min: number; max: number; passo: number };

function ajustar(valor: number, { min, max, passo }: Faixa): number {
  const noPasso = min + Math.round((valor - min) / passo) * passo;
  return Math.max(min, Math.min(max, noPasso));
}

/** Traz cada valor para a faixa e o passo permitidos. */
export function ajustarConfig(config: Config): Config {
  const [t1, t2, t3] = config.tempos;
  return {
    papeisPorPessoa: ajustar(config.papeisPorPessoa, FAIXAS.papeisPorPessoa),
    maxCaracteres: ajustar(config.maxCaracteres, FAIXAS.maxCaracteres),
    tempos: [ajustar(t1, FAIXAS.tempo), ajustar(t2, FAIXAS.tempo), ajustar(t3, FAIXAS.tempo)],
    modo: config.modo,
  };
}
