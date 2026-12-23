import { useEffect } from 'react';
import { papeisRestantes } from '../jogo';
import type { Sala } from '../jogo';
import { useSegundos } from './ganchos';
import { Tela } from './pecas';
import { nomeDoTime, plural, RODADAS } from './textos';

/** Nunca mostra a palavra nem o placar. */
export function Demais(props: {
  sala: Sala;
  agora: () => number;
  /** Só no anfitrião, que encerra o turno se o celular do representante cair. */
  aoVencer?: () => void;
}) {
  const { sala, aoVencer } = props;
  const turno = sala.turno!;
  const segundos = useSegundos(turno.terminaEm, props.agora);
  const venceu = segundos === 0;
  useEffect(() => {
    if (venceu) aoVencer?.();
  }, [venceu, aoVencer]);
  const restantes = papeisRestantes(sala);
  return (
    <Tela fundo={sala.timeDaVez}>
      <div className="topo">
        <span>Rodada {sala.rodada} de 3</span>
        <span>{RODADAS[sala.rodada].nome}</span>
      </div>
      <div className="relogio-gigante" role="timer">
        {segundos}
      </div>
      <div className="demais-texto">
        <h1>{sala.jogadores[turno.representanteId]?.nome} está dando as dicas</h1>
        <p>{nomeDoTime(sala.timeDaVez)}, adivinhem em voz alta!</p>
      </div>
      <p className="rodape demais-restam">
        {restantes === 1 ? 'Resta' : 'Restam'} {plural(restantes, 'papel', 'papéis')} na cesta
      </p>
    </Tela>
  );
}
