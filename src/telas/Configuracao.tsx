import { useState } from 'react';
import { CONFIG_PADRAO, FAIXAS } from '../jogo';
import type { Config } from '../jogo';
import { Botao, Tela } from './pecas';

const MODOS = [
  {
    modo: 'umCelular',
    titulo: 'Um celular só',
    texto: 'O aparelho passa de mão em mão.',
    pronto: true,
  },
  // A etapa 4 implementa este modo e tira a trava.
  { modo: 'cadaUm', titulo: 'Cada um no seu', texto: 'Chega na próxima etapa.', pronto: false },
] as const;

function Linha(props: {
  nome: string;
  valor: number;
  unidade?: string;
  faixa: { min: number; max: number; passo: number };
  aoMudar: (valor: number) => void;
}) {
  const { nome, valor, faixa, aoMudar } = props;
  return (
    <div className="linha-config">
      <span>{nome}</span>
      <div>
        <button
          type="button"
          aria-label={`Diminuir: ${nome}`}
          disabled={valor <= faixa.min}
          onClick={() => aoMudar(valor - faixa.passo)}
        >
          −
        </button>
        <output>
          {valor}
          {props.unidade}
        </output>
        <button
          type="button"
          aria-label={`Aumentar: ${nome}`}
          disabled={valor >= faixa.max}
          onClick={() => aoMudar(valor + faixa.passo)}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function Configuracao(props: {
  aoVoltar: () => void;
  aoAbrir: (config: Config) => Promise<boolean>;
}) {
  const [config, setConfig] = useState(CONFIG_PADRAO);
  const [abrindo, setAbrindo] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const abrir = async () => {
    setFalhou(false);
    setAbrindo(true);
    setFalhou(!(await props.aoAbrir(config)));
    setAbrindo(false);
  };
  const mudar = (parte: Partial<Config>) => setConfig({ ...config, ...parte });
  const [t1, t2, t3] = config.tempos;
  return (
    <Tela fundo="neutro">
      <button type="button" className="voltar" onClick={props.aoVoltar}>
        Voltar
      </button>
      <h1>Como vai ser o jogo?</h1>
      <Linha
        nome="Papéis por pessoa"
        valor={config.papeisPorPessoa}
        faixa={FAIXAS.papeisPorPessoa}
        aoMudar={(papeisPorPessoa) => mudar({ papeisPorPessoa })}
      />
      <Linha
        nome="Máximo de letras"
        valor={config.maxCaracteres}
        faixa={FAIXAS.maxCaracteres}
        aoMudar={(maxCaracteres) => mudar({ maxCaracteres })}
      />
      <Linha
        nome="Tempo da descrição"
        valor={t1}
        unidade=" s"
        faixa={FAIXAS.tempo}
        aoMudar={(t) => mudar({ tempos: [t, t2, t3] })}
      />
      <Linha
        nome="Tempo de uma palavra"
        valor={t2}
        unidade=" s"
        faixa={FAIXAS.tempo}
        aoMudar={(t) => mudar({ tempos: [t1, t, t3] })}
      />
      <Linha
        nome="Tempo da mímica"
        valor={t3}
        unidade=" s"
        faixa={FAIXAS.tempo}
        aoMudar={(t) => mudar({ tempos: [t1, t2, t] })}
      />
      <h2 className="titulo-modos">Na hora de jogar</h2>
      <div className="modos">
        {MODOS.map(({ modo, titulo, texto, pronto }) => (
          <button
            key={modo}
            type="button"
            disabled={!pronto}
            aria-pressed={config.modo === modo}
            onClick={() => mudar({ modo })}
          >
            <strong>{titulo}</strong>
            <span>{texto}</span>
          </button>
        ))}
      </div>
      <div className="rodape">
        <p className="erro" role="alert">
          {falhou && 'Não deu para abrir a sala. Confira a internet e tente de novo.'}
        </p>
        <Botao desativado={abrindo} aoTocar={() => void abrir()}>
          {abrindo ? 'Abrindo…' : 'Abrir sala'}
        </Botao>
      </div>
    </Tela>
  );
}
