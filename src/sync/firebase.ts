import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  signInAnonymously,
} from 'firebase/auth';
import {
  connectDatabaseEmulator,
  get,
  getDatabase,
  onValue,
  ref,
  remove,
  runTransaction,
  serverTimestamp,
} from 'firebase/database';
import { aplicar, criarSala, podeAgir } from '../jogo';
import { criarEstado } from './estado';
import { firebaseConfig } from './firebaseConfig';
import { novoCodigo } from './ids';
import { normalizar, VALIDADE_MS } from './normalizar';
import type { SalaGravada } from './normalizar';
import type { Sincronizacao } from './tipos';

/** Lembra a sala deste aparelho, para voltar a ela depois de recarregar. */
const CHAVE = 'papelitos:codigo';
const TENTATIVAS_DE_CODIGO = 10;

export const codigoValido = (codigo: string) => /^[A-HJ-NP-Z]{4}$/.test(codigo);

/** `codigoDoEndereco` vem do QR code e tem preferência sobre a sala lembrada. */
export function criarSincronizacaoFirebase(codigoDoEndereco: string | null): Sincronizacao {
  const app = initializeApp(firebaseConfig);
  // getAuth também carregaria o login por janela do Google, que atrasa a abertura à toa.
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  });
  const banco = getDatabase(app);
  if (import.meta.env.VITE_EMULADOR) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectDatabaseEmulator(banco, '127.0.0.1', 9000);
  }

  const estado = criarEstado({ situacao: 'abrindo', conectado: false, sala: null, aviso: null });
  let uid = '';
  let diferenca = 0;
  let pararDeOuvir = () => {};

  const agora = () => Date.now() + diferenca;
  const refSala = (codigo: string) => ref(banco, `salas/${codigo}`);

  onValue(ref(banco, '.info/serverTimeOffset'), (s) => {
    diferenca = (s.val() as number | null) ?? 0;
  });
  onValue(ref(banco, '.info/connected'), (s) => {
    estado.mudar({ conectado: s.val() === true });
  });

  function esquecer(): void {
    pararDeOuvir();
    pararDeOuvir = () => {};
    localStorage.removeItem(CHAVE);
  }

  /** Passa a acompanhar a sala. Devolve false se ela não existe. */
  function acompanhar(codigo: string): Promise<boolean> {
    pararDeOuvir();
    return new Promise((responder, falhar) => {
      let primeira = true;
      let ativo = true;
      const cancelar = onValue(
        refSala(codigo),
        (s) => {
          if (!ativo) return;
          const sala = normalizar(s.val() as SalaGravada | null);
          if (sala) {
            localStorage.setItem(CHAVE, codigo);
            estado.mudar({ sala, aviso: null });
          } else {
            esquecer();
            estado.mudar({ sala: null, aviso: primeira ? 'naoEncontrada' : 'encerrada' });
          }
          if (primeira) responder(sala !== null);
          primeira = false;
        },
        falhar,
      );
      pararDeOuvir = () => {
        ativo = false;
        cancelar();
      };
    });
  }

  async function iniciar(): Promise<void> {
    try {
      uid = (await signInAnonymously(auth)).user.uid;
      const codigo = codigoDoEndereco ?? localStorage.getItem(CHAVE);
      if (codigo !== null) {
        if (codigoValido(codigo)) await acompanhar(codigo);
        else estado.mudar({ aviso: 'naoEncontrada' });
      }
      estado.mudar({ situacao: 'pronto' });
    } catch (erro) {
      console.error(erro);
      estado.mudar({ situacao: 'falhou' });
    }
  }
  void iniciar();

  const livre = (gravada: SalaGravada | null) =>
    gravada === null || gravada.atualizadaEm < agora() - VALIDADE_MS;

  return {
    uid: () => uid,
    agora,
    estado: estado.ler,
    observar: estado.observar,
    convite: (codigo) => `${location.origin}/?sala=${codigo}`,

    async criarSala(config) {
      try {
        for (let i = 0; i < TENTATIVAS_DE_CODIGO; i++) {
          const codigo = novoCodigo();
          if (!livre((await get(refSala(codigo))).val() as SalaGravada | null)) continue;
          // A transação cobre o caso de outra pessoa pegar o mesmo código neste instante.
          const { committed } = await runTransaction(
            refSala(codigo),
            (gravada: SalaGravada | null) =>
              livre(gravada)
                ? { ...criarSala({ codigo, anfitriaoUid: uid, config }), atualizadaEm: serverTimestamp() }
                : undefined,
          );
          if (committed) return await acompanhar(codigo);
        }
      } catch (erro) {
        console.error(erro);
      }
      return false;
    },

    async abrirSala(codigo) {
      if (!codigoValido(codigo)) return false;
      return acompanhar(codigo);
    },

    async enviar(acao) {
      const codigo = estado.ler().sala?.codigo;
      if (!codigo) return false;
      let aceita = false;
      try {
        const { committed } = await runTransaction(
          refSala(codigo),
          (gravada: SalaGravada | null) => {
            aceita = false;
            const sala = normalizar(gravada);
            // Sem cópia local, devolver null faz o Firebase tentar de novo com o dado real.
            if (!sala) return null;
            if (!podeAgir(sala, uid, acao)) return undefined;
            const nova = aplicar(sala, acao, { agora: agora(), sorteio: Math.random });
            if (nova === sala) return undefined;
            aceita = true;
            return { ...nova, atualizadaEm: serverTimestamp() };
          },
        );
        return committed && aceita;
      } catch (erro) {
        console.error(erro);
        return false;
      }
    },

    sair() {
      esquecer();
      estado.mudar({ sala: null, aviso: null });
    },

    async encerrar() {
      const codigo = estado.ler().sala?.codigo;
      esquecer();
      estado.mudar({ sala: null, aviso: null });
      if (codigo) await remove(refSala(codigo));
    },
  };
}
