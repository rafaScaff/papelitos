import type { Acao, Config, Sala } from '../jogo';

export type EstadoSync = {
  /** 'abrindo' até saber se este aparelho já estava em uma sala. */
  situacao: 'abrindo' | 'pronto' | 'falhou';
  conectado: boolean;
  /** Sala aberta neste aparelho. */
  sala: Sala | null;
  /** Por que a pessoa voltou ao início sem pedir. */
  aviso: 'naoEncontrada' | 'encerrada' | null;
};

/** Tudo que as telas podem pedir. Elas não sabem se há Firebase por trás. */
export type Sincronizacao = {
  /** Identifica este aparelho. Só vale depois de 'abrindo'. */
  uid(): string;
  /** Hora do servidor, em milissegundos. */
  agora(): number;
  /** O objeto só muda quando algo muda. */
  estado(): EstadoSync;
  /** Avisa a cada mudança e devolve a função que cancela o aviso. */
  observar(aviso: () => void): () => void;
  /** Endereço que abre a sala em outro aparelho, ou null se não houver. */
  convite(codigo: string): string | null;
  /** Devolve false se não conseguiu criar. */
  criarSala(config: Config): Promise<boolean>;
  /** Devolve false se a sala não existe. */
  abrirSala(codigo: string): Promise<boolean>;
  /** Devolve false quando a ação é recusada. */
  enviar(acao: Acao): Promise<boolean>;
  /** Deixa de acompanhar a sala neste aparelho, sem apagá-la. */
  sair(): void;
  /** Apaga os dados da sala para todos. */
  encerrar(): Promise<void>;
};
