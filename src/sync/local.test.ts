import { expect, it } from 'vitest';
import { CONFIG_PADRAO } from '../jogo';
import { novoCodigo } from './ids';
import { criarSincronizacaoLocal } from './local';

function armazemDeTeste() {
  const dados = new Map<string, string>();
  return {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
  };
}

it('recarregar a página devolve a mesma sala, e encerrar apaga tudo', async () => {
  const armazem = armazemDeTeste();
  const sync = criarSincronizacaoLocal(armazem);
  let avisos = 0;
  sync.observar(() => avisos++);

  await sync.criarSala(CONFIG_PADRAO);
  const entrar = { tipo: 'entrar', jogadorId: 'p1', nome: 'Ana', aparelhoUid: sync.uid() } as const;
  expect(await sync.enviar(entrar)).toBe(true);
  expect(await sync.enviar(entrar)).toBe(false);
  expect(avisos).toBe(2);
  expect(criarSincronizacaoLocal(armazem).estado().sala).toEqual(sync.estado().sala);

  await sync.encerrar();
  expect(criarSincronizacaoLocal(armazem).estado().sala).toBeNull();
});

it('o código tem 4 letras, sem I nem O', () => {
  for (let i = 0; i < 500; i++) expect(novoCodigo()).toMatch(/^[A-HJ-NP-Z]{4}$/);
});
