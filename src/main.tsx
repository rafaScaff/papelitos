import '@fontsource-variable/gabarito';
import '@fontsource/patrick-hand';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { criarSincronizacaoFirebase, criarSincronizacaoLocal } from './sync';
import type { Sincronizacao } from './sync';
import { App, Espectador } from './telas/App';
import './telas/estilo.css';

const parametros = new URLSearchParams(location.search);

/** Mantém o código da sala no endereço, para recarregar ou compartilhar. */
function acompanharEndereco(sync: Sincronizacao): void {
  sync.observar(() => {
    const { situacao, sala } = sync.estado();
    if (situacao !== 'pronto') return;
    const endereco = new URL(location.href);
    if (sala) endereco.searchParams.set('sala', sala.codigo);
    else endereco.searchParams.delete('sala');
    if (endereco.href !== location.href) history.replaceState(null, '', endereco);
  });
}

/** Com ?local, a partida fica só neste navegador, sem internet. */
function criarSincronizacao(): Sincronizacao {
  if (parametros.has('local')) return criarSincronizacaoLocal();
  const sync = criarSincronizacaoFirebase(parametros.get('sala')?.toUpperCase() ?? null);
  acompanharEndereco(sync);
  return sync;
}

const sync = criarSincronizacao();
const espectador = parametros.has('local') && parametros.has('demais');

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>{espectador ? <Espectador sync={sync} /> : <App sync={sync} />}</StrictMode>,
);
