import type { Acao, Config, Sala } from '../jogo';

/** Tudo que as telas podem pedir. A etapa 3 traz outra implementação, com Firebase. */
export type Sincronizacao = {
  /** Identifica este aparelho. */
  uid: string;
  /** Hora do servidor, em milissegundos. */
  agora(): number;
  /** Sala aberta neste aparelho. O objeto só muda quando a sala muda. */
  atual(): Sala | null;
  /** Avisa a cada mudança e devolve a função que cancela o aviso. */
  observar(aviso: () => void): () => void;
  criarSala(config: Config): Promise<void>;
  /** Devolve false quando as regras recusam a ação. */
  enviar(acao: Acao): Promise<boolean>;
  /** Apaga os dados da sala. */
  encerrar(): Promise<void>;
};
