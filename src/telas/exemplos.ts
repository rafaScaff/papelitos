import { enviouPapeis, textoValido } from '../jogo';
import { novoId } from '../sync/ids';
import type { Sincronizacao } from '../sync';

const PESSOAS = ['Ana', 'Bruno', 'Carla', 'Davi', 'Elisa', 'Fábio'];

const PAPEIS = [
  'cadeira', 'Senhor dos Anéis', 'jacaré', 'fita crepe', 'saudade', 'pão de queijo', 'girafa',
  'chuveiro elétrico', 'carnaval', 'abacaxi', 'Pelé', 'guarda-chuva', 'segunda-feira', 'brigadeiro',
  'elevador', 'Cristo Redentor', 'pipoca', 'dentista', 'festa junina', 'bicicleta', 'Turma da Mônica',
  'fila do banco', 'sorvete', 'astronauta', 'pé de moleque', 'violão', 'engarrafamento', 'tatu',
  'Santos Dumont', 'escova de dentes', 'vulcão', 'samba', 'chinelo', 'lua de mel', 'pinguim',
  'despertador', 'feijoada', 'montanha-russa', 'goleiro', 'capivara', 'matar dois coelhos', 'novela',
  'berimbau', 'travesseiro', 'Titanic', 'churrasco', 'mosquito', 'biblioteca', 'caipirinha', 'zebra',
  'trem-bala', 'rapadura', 'espelho', 'futebol de botão', 'arco-íris', 'dinossauro', 'padaria',
  'karaokê', 'tesoura', 'papagaio',
];

/** Só para testar: cria 6 pessoas, se a sala estiver vazia, e escreve os papéis que faltam. */
export async function preencherComExemplos(sync: Sincronizacao): Promise<void> {
  const aparelhoUid = sync.uid();
  if (Object.keys(sync.estado().sala?.jogadores ?? {}).length === 0) {
    for (const nome of PESSOAS) {
      await sync.enviar({ tipo: 'entrar', jogadorId: novoId(), nome, aparelhoUid });
    }
  }
  const { sala } = sync.estado();
  if (!sala) return;
  const opcoes = PAPEIS.filter((texto) => textoValido(sala, texto));
  let proximo = Math.floor(Math.random() * opcoes.length);
  for (const jogadorId of Object.keys(sala.jogadores)) {
    if (enviouPapeis(sala, jogadorId)) continue;
    if (sala.jogadores[jogadorId]!.aparelhoUid !== aparelhoUid) continue;
    const textos = Array.from(
      { length: sala.config.papeisPorPessoa },
      () => opcoes[proximo++ % opcoes.length]!,
    );
    await sync.enviar({ tipo: 'enviarPapeis', jogadorId, textos });
  }
}
