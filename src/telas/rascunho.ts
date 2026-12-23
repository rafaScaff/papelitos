/**
 * Guarda na aba o que a pessoa está digitando. No celular, trocar de aplicativo pode
 * recarregar a página, e ninguém quer escrever os papéis duas vezes.
 */
export type Rascunho = { nome: string; textos: string[] };

const chave = (codigo: string, jogadorId: string) => `papelitos:rascunho:${codigo}:${jogadorId}`;

export function lerRascunho(codigo: string, jogadorId: string): Rascunho | null {
  try {
    return JSON.parse(sessionStorage.getItem(chave(codigo, jogadorId)) ?? 'null') as Rascunho;
  } catch {
    return null;
  }
}

export function guardarRascunho(codigo: string, jogadorId: string, rascunho: Rascunho): void {
  sessionStorage.setItem(chave(codigo, jogadorId), JSON.stringify(rascunho));
}

export function apagarRascunho(codigo: string, jogadorId: string): void {
  sessionStorage.removeItem(chave(codigo, jogadorId));
}
