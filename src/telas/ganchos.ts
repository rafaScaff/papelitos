import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const TRAVA_MS = 400;

/**
 * Ignora toques logo depois que a tela muda. Sem isso, um toque duplo em Acertou valeria
 * também para o papel seguinte, e um em Começar cairia no botão Pular.
 */
export function useTrava(chave: unknown): (acao: () => void) => void {
  const mudouEm = useRef(0);
  useLayoutEffect(() => {
    mudouEm.current = performance.now();
  }, [chave]);
  return useCallback((acao) => {
    if (performance.now() - mudouEm.current >= TRAVA_MS) acao();
  }, []);
}

/** Segundos que faltam, de acordo com a hora do servidor. */
export function useSegundos(terminaEm: number, agora: () => number): number {
  const calcular = () => Math.max(0, Math.ceil((terminaEm - agora()) / 1000));
  const [, atualizar] = useState(0);
  useEffect(() => {
    const id = setInterval(() => atualizar((n) => n + 1), 100);
    return () => clearInterval(id);
  }, []);
  return calcular();
}

/** Mantém a tela do celular ligada, quando o navegador permite. */
export function useTelaLigada(ativo: boolean): void {
  useEffect(() => {
    if (!ativo || !('wakeLock' in navigator)) return;
    let trava: WakeLockSentinel | null = null;
    let cancelado = false;
    const pedir = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const nova = await navigator.wakeLock.request('screen');
        if (cancelado) void nova.release();
        else trava = nova;
      } catch {
        // Bateria fraca ou permissão negada: o jogo segue normalmente.
      }
    };
    void pedir();
    // O navegador solta a trava quando a pessoa troca de aplicativo.
    document.addEventListener('visibilitychange', pedir);
    return () => {
      cancelado = true;
      document.removeEventListener('visibilitychange', pedir);
      void trava?.release();
    };
  }, [ativo]);
}
