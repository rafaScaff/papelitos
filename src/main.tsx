import '@fontsource-variable/gabarito';
import '@fontsource/patrick-hand';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { criarSincronizacaoLocal } from './sync';
import { App, Espectador } from './telas/App';
import './telas/estilo.css';

const sync = criarSincronizacaoLocal();
const espectador = new URLSearchParams(location.search).has('demais');

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>{espectador ? <Espectador sync={sync} /> : <App sync={sync} />}</StrictMode>,
);
