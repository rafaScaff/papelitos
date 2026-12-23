import type { EstadoSync } from './tipos';

/** Guarda o estado e avisa quem observa. */
export function criarEstado(inicial: EstadoSync) {
  const avisos = new Set<() => void>();
  let estado = inicial;
  return {
    ler: () => estado,
    mudar(parte: Partial<EstadoSync>) {
      estado = { ...estado, ...parte };
      avisos.forEach((aviso) => aviso());
    },
    observar(aviso: () => void) {
      avisos.add(aviso);
      return () => {
        avisos.delete(aviso);
      };
    },
  };
}
