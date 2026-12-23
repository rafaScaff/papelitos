// Sem I e O, que se confundem com 1 e 0.
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

export function novoCodigo(sorteio: () => number = Math.random): string {
  return Array.from({ length: 4 }, () => LETRAS[Math.floor(sorteio() * LETRAS.length)]).join('');
}

/** crypto.randomUUID não existe em http:// no wifi, por isso não é usado aqui. */
export function novoId(): string {
  const parte = () => Math.random().toString(36).slice(2, 10);
  return `p${parte()}${parte()}`;
}
