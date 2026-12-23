import { ajustarConfig, CONFIG_PADRAO } from './config';
import {
  jogadoresDoTime,
  nomeEmUso,
  papeisRestantes,
  podeComecarJogo,
  podePular,
  posicoesRepetidas,
  representanteDaVez,
  textoValido,
} from './consultas';
import type { Acao, Config, Contexto, Jogador, Rodada, Sala, Time, Turno } from './tipos';

type Sorteio = Contexto['sorteio'];

export function criarSala(dados: {
  codigo: string;
  anfitriaoUid: string;
  config?: Config;
}): Sala {
  return {
    codigo: dados.codigo,
    anfitriaoUid: dados.anfitriaoUid,
    fase: 'sala',
    config: ajustarConfig(dados.config ?? CONFIG_PADRAO),
    jogadores: {},
    papeis: {},
    ...partidaZerada(),
  };
}

/**
 * Única porta de entrada para mudar a sala. Não altera o estado recebido.
 * Uma ação inválida devolve o mesmo objeto, então `novo === antigo` indica recusa.
 */
export function aplicar(sala: Sala, acao: Acao, contexto: Contexto): Sala {
  const { agora, sorteio } = contexto;
  switch (acao.tipo) {
    case 'entrar':
      return entrar(sala, acao, sorteio);
    case 'renomear':
      return renomear(sala, acao.jogadorId, acao.nome);
    case 'remover':
      return remover(sala, acao.jogadorId);
    case 'mover':
      return mover(sala, acao.jogadorId, acao.time);
    case 'sortearTimes':
      return sortearTimes(sala, sorteio);
    case 'enviarPapeis':
      return enviarPapeis(sala, acao.jogadorId, acao.textos);
    case 'comecarJogo':
      return comecarJogo(sala, sorteio);
    case 'comecarTurno':
      return comecarTurno(sala, agora, sorteio);
    case 'acertar':
      return acertar(sala, acao.papelId, agora, sorteio);
    case 'pular':
      return pular(sala, acao.papelId, agora, sorteio);
    case 'encerrarTurno':
      return encerrarTurno(sala, agora);
    case 'marcarAcerto':
      return marcarAcerto(sala, acao.papelId, acao.valido);
    case 'confirmarRevisao':
      return confirmarRevisao(sala);
    case 'avancarRodada':
      return avancarRodada(sala);
    case 'jogarDeNovo':
      return jogarDeNovo(sala);
  }
}

// ---------- Sala ----------

function entrar(
  sala: Sala,
  dados: { jogadorId: string; nome: string; aparelhoUid: string },
  sorteio: Sorteio,
): Sala {
  const nome = dados.nome.trim();
  if (sala.fase !== 'sala' || nome === '' || sala.jogadores[dados.jogadorId]) return sala;
  if (nomeEmUso(sala, nome)) return sala;

  const diferenca = jogadoresDoTime(sala, 'A').length - jogadoresDoTime(sala, 'B').length;
  const time = diferenca === 0 ? sortearTime(sorteio) : diferenca < 0 ? 'A' : 'B';
  const jogador: Jogador = {
    nome,
    time,
    ordem: fimDaFila(sala, time),
    aparelhoUid: dados.aparelhoUid,
  };
  return { ...sala, jogadores: { ...sala.jogadores, [dados.jogadorId]: jogador } };
}

function renomear(sala: Sala, jogadorId: string, novoNome: string): Sala {
  const jogador = sala.jogadores[jogadorId];
  const nome = novoNome.trim();
  if (sala.fase !== 'sala' || !jogador || nome === '' || nome === jogador.nome) return sala;
  if (nomeEmUso(sala, nome, jogadorId)) return sala;
  return { ...sala, jogadores: { ...sala.jogadores, [jogadorId]: { ...jogador, nome } } };
}

function remover(sala: Sala, jogadorId: string): Sala {
  if (sala.fase !== 'sala' || !sala.jogadores[jogadorId]) return sala;
  return {
    ...sala,
    jogadores: semChave(sala.jogadores, jogadorId),
    papeis: semPapeisDe(sala, jogadorId),
  };
}

function mover(sala: Sala, jogadorId: string, time: Time): Sala {
  const jogador = sala.jogadores[jogadorId];
  if (sala.fase !== 'sala' || !jogador || jogador.time === time) return sala;
  const movido: Jogador = { ...jogador, time, ordem: fimDaFila(sala, time) };
  return { ...sala, jogadores: { ...sala.jogadores, [jogadorId]: movido } };
}

function sortearTimes(sala: Sala, sorteio: Sorteio): Sala {
  if (sala.fase !== 'sala') return sala;
  const ids = embaralhar(Object.keys(sala.jogadores).sort(), sorteio);
  // Com número ímpar de pessoas, o time com uma a mais também é sorteado.
  const primeiro = sortearTime(sorteio);
  const jogadores: Sala['jogadores'] = {};
  ids.forEach((id, i) => {
    const time = i % 2 === 0 ? primeiro : outroTime(primeiro);
    jogadores[id] = { ...sala.jogadores[id]!, time, ordem: Math.floor(i / 2) };
  });
  return { ...sala, jogadores };
}

/** Substitui os papéis que a pessoa já tinha enviado. */
function enviarPapeis(sala: Sala, jogadorId: string, textos: string[]): Sala {
  if (
    sala.fase !== 'sala' ||
    !sala.jogadores[jogadorId] ||
    textos.length !== sala.config.papeisPorPessoa ||
    !textos.every((texto) => textoValido(sala, texto)) ||
    posicoesRepetidas(textos).length > 0
  ) {
    return sala;
  }
  const papeis = semPapeisDe(sala, jogadorId);
  textos.forEach((texto, i) => {
    papeis[`${jogadorId}_${i + 1}`] = { texto: texto.trim(), autorId: jogadorId };
  });
  return { ...sala, papeis };
}

function comecarJogo(sala: Sala, sorteio: Sorteio): Sala {
  if (!podeComecarJogo(sala)) return sala;
  return {
    ...sala,
    ...partidaZerada(),
    fase: 'preparacao',
    cesta: cestaCheia(sala),
    timeDaVez: sortearTime(sorteio),
  };
}

// ---------- Turno ----------

function comecarTurno(sala: Sala, agora: number, sorteio: Sorteio): Sala {
  const representanteId = representanteDaVez(sala);
  if (sala.fase !== 'preparacao' || representanteId === null) return sala;
  return {
    ...sala,
    fase: 'turno',
    turno: {
      representanteId,
      terminaEm: agora + sala.config.tempos[sala.rodada - 1]! * 1000,
      papelAtualId: proximoPapel(sala.cesta, null, sorteio),
      papelPuladoId: null,
      acertos: {},
    },
  };
}

/**
 * O toque só vale para o papel que a pessoa estava vendo e antes do fim do tempo.
 * É isso que impede um toque duplo de valer 2 pontos.
 */
function turnoAceitaToque(sala: Sala, papelId: string, agora: number): Turno | null {
  const { fase, turno } = sala;
  if (fase !== 'turno' || !turno) return null;
  return turno.papelAtualId === papelId && agora < turno.terminaEm ? turno : null;
}

function acertar(sala: Sala, papelId: string, agora: number, sorteio: Sorteio): Sala {
  const turno = turnoAceitaToque(sala, papelId, agora);
  if (!turno) return sala;

  const cesta = semChave(sala.cesta, papelId);
  const papelAtualId = proximoPapel(cesta, turno.papelPuladoId, sorteio);
  const ordem = Object.keys(turno.acertos).length;
  return {
    ...sala,
    fase: papelAtualId === null ? 'revisao' : 'turno',
    cesta,
    turno: {
      ...turno,
      papelAtualId,
      acertos: { ...turno.acertos, [papelId]: { ordem, valido: true } },
    },
  };
}

function pular(sala: Sala, papelId: string, agora: number, sorteio: Sorteio): Sala {
  const turno = turnoAceitaToque(sala, papelId, agora);
  if (!turno || !podePular(sala)) return sala;
  return {
    ...sala,
    turno: {
      ...turno,
      papelAtualId: proximoPapel(sala.cesta, papelId, sorteio),
      papelPuladoId: papelId,
    },
  };
}

/** O papel em andamento nunca saiu da cesta, então basta tirá-lo da tela. */
function encerrarTurno(sala: Sala, agora: number): Sala {
  const { fase, turno } = sala;
  if (fase !== 'turno' || !turno || agora < turno.terminaEm) return sala;
  return { ...sala, fase: 'revisao', turno: { ...turno, papelAtualId: null } };
}

// ---------- Revisão e rodadas ----------

function marcarAcerto(sala: Sala, papelId: string, valido: boolean): Sala {
  const { fase, turno } = sala;
  const acerto = turno?.acertos[papelId];
  if (fase !== 'revisao' || !turno || !acerto || acerto.valido === valido) return sala;
  return {
    ...sala,
    turno: { ...turno, acertos: { ...turno.acertos, [papelId]: { ...acerto, valido } } },
  };
}

function confirmarRevisao(sala: Sala): Sala {
  const { fase, turno, rodada, timeDaVez: time } = sala;
  if (fase !== 'revisao' || !turno) return sala;

  const cesta = { ...sala.cesta };
  let pontos = 0;
  for (const [papelId, { valido }] of Object.entries(turno.acertos)) {
    if (valido) pontos += 1;
    else cesta[papelId] = true;
  }

  const placarDaRodada = sala.placar[rodada];
  const confirmada: Sala = {
    ...sala,
    cesta,
    turno: null,
    timeDaVez: outroTime(time),
    filas: { ...sala.filas, [time]: sala.filas[time] + 1 },
    placar: {
      ...sala.placar,
      [rodada]: { ...placarDaRodada, [time]: placarDaRodada[time] + pontos },
    },
    acertosPorPessoa: {
      ...sala.acertosPorPessoa,
      [turno.representanteId]: (sala.acertosPorPessoa[turno.representanteId] ?? 0) + pontos,
    },
  };
  if (papeisRestantes(confirmada) > 0) return { ...confirmada, fase: 'preparacao' };
  return { ...confirmada, fase: rodada === 3 ? 'resultado' : 'fimRodada' };
}

function avancarRodada(sala: Sala): Sala {
  if (sala.fase !== 'fimRodada') return sala;
  return {
    ...sala,
    fase: 'preparacao',
    rodada: (sala.rodada + 1) as Rodada,
    cesta: cestaCheia(sala),
  };
}

/** Quem começa é sorteado de novo em `comecarJogo`. */
function jogarDeNovo(sala: Sala): Sala {
  if (sala.fase !== 'resultado') return sala;
  return { ...sala, ...partidaZerada(), fase: 'sala', papeis: {} };
}

// ---------- Apoio ----------

function partidaZerada() {
  return {
    rodada: 1,
    cesta: {},
    timeDaVez: 'A',
    filas: { A: 0, B: 0 },
    turno: null,
    placar: { 1: { A: 0, B: 0 }, 2: { A: 0, B: 0 }, 3: { A: 0, B: 0 } },
    acertosPorPessoa: {},
  } satisfies Partial<Sala>;
}

/** Sorteia um papel da cesta. O pulado só sai se for o único. null se a cesta estiver vazia. */
function proximoPapel(
  cesta: Sala['cesta'],
  puladoId: string | null,
  sorteio: Sorteio,
): string | null {
  const ids = Object.keys(cesta).sort();
  const candidatos = ids.filter((id) => id !== puladoId);
  const opcoes = candidatos.length > 0 ? candidatos : ids;
  return opcoes[Math.floor(sorteio() * opcoes.length)] ?? null;
}

function cestaCheia(sala: Sala): Sala['cesta'] {
  const cesta: Sala['cesta'] = {};
  for (const id of Object.keys(sala.papeis)) cesta[id] = true;
  return cesta;
}

function semPapeisDe(sala: Sala, jogadorId: string): Sala['papeis'] {
  return Object.fromEntries(
    Object.entries(sala.papeis).filter(([, papel]) => papel.autorId !== jogadorId),
  );
}

function semChave<T>(registro: Record<string, T>, chave: string): Record<string, T> {
  const { [chave]: _, ...resto } = registro;
  return resto;
}

function fimDaFila(sala: Sala, time: Time): number {
  const ordens = jogadoresDoTime(sala, time).map((id) => sala.jogadores[id]!.ordem);
  return Math.max(-1, ...ordens) + 1;
}

function outroTime(time: Time): Time {
  return time === 'A' ? 'B' : 'A';
}

function sortearTime(sorteio: Sorteio): Time {
  return sorteio() < 0.5 ? 'A' : 'B';
}

function embaralhar(ids: string[], sorteio: Sorteio): string[] {
  const lista = [...ids];
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
  }
  return lista;
}
