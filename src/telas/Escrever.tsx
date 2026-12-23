import { useRef, useState } from 'react';
import { nomeEmUso, posicoesRepetidas } from '../jogo';
import type { Sala } from '../jogo';
import { Tela } from './pecas';
import { plural } from './textos';

export function Escrever(props: {
  sala: Sala;
  /** Pessoa que já está na sala, ou undefined para alguém novo. */
  jogadorId: string | undefined;
  aoVoltar: () => void;
  aoEnviar: (nome: string, textos: string[]) => void;
}) {
  const { sala, jogadorId } = props;
  const { papeisPorPessoa: total, maxCaracteres } = sala.config;
  const existente = jogadorId === undefined ? undefined : sala.jogadores[jogadorId];

  const [nome, setNome] = useState('');
  const [textos, setTextos] = useState<string[]>(() =>
    Array.from({ length: total }, (_, i) => sala.papeis[`${jogadorId}_${i + 1}`]?.texto ?? ''),
  );
  const [tentou, setTentou] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  const faltaNome = !existente && nome.trim() === '';
  const emBranco = textos.filter((texto) => texto.trim() === '').length;
  const pendencias = [
    faltaNome && 'seu nome',
    emBranco > 0 && plural(emBranco, 'papel', 'papéis'),
  ].filter(Boolean);

  const nomeRepetido = !existente && nomeEmUso(sala, nome);
  const repetidas = posicoesRepetidas(textos);
  const erros = [
    nomeRepetido && `Já existe ${nome.trim()} na sala. Use outro nome.`,
    repetidas.length > 0 && 'Você repetiu um papel. Troque o que está marcado.',
    pendencias.length > 0 && `Ainda falta: ${pendencias.join(' e ')}.`,
  ].filter((erro) => erro !== false);

  const nomeInvalido = faltaNome || nomeRepetido;
  const papelInvalido = (i: number) => textos[i]!.trim() === '' || repetidas.includes(i);

  const enviar = () => {
    if (erros.length === 0) {
      props.aoEnviar(nome, textos);
      return;
    }
    setTentou(true);
    const campos = [...(formulario.current?.querySelectorAll('input') ?? [])];
    const invalidos = textos.map((_, i) => papelInvalido(i));
    if (!existente) invalidos.unshift(nomeInvalido);
    campos[invalidos.indexOf(true)]?.focus();
  };

  return (
    <Tela fundo="neutro">
      <button type="button" className="voltar" onClick={props.aoVoltar}>
        Voltar
      </button>
      <form
        ref={formulario}
        className="escrever"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
        onKeyDown={(e) => {
          // Enter vai para o próximo campo; só no último ele envia.
          if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
          const campos = [...e.currentTarget.querySelectorAll('input')];
          const proximo = campos[campos.indexOf(e.target) + 1];
          if (!proximo) return;
          e.preventDefault();
          proximo.focus();
        }}
      >
        {existente ? (
          <p className="escrever-nome">Papéis de {existente.nome}</p>
        ) : (
          <>
            <label htmlFor="nome">Seu nome</label>
            <input
              id="nome"
              className="campo-nome"
              maxLength={20}
              autoComplete="off"
              enterKeyHint="next"
              aria-invalid={tentou && nomeInvalido}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </>
        )}
        <h1>Escreva {plural(total, 'papel', 'papéis')}</h1>
        <p className="dica">
          Pode ser qualquer coisa: objeto, pessoa, filme, expressão. Até {maxCaracteres} letras.
        </p>
        <div className="campos">
          {textos.map((texto, i) => (
            <input
              key={i}
              className="campo-papel"
              aria-label={`Papel ${i + 1}`}
              placeholder={`Papel ${i + 1}`}
              maxLength={maxCaracteres}
              autoComplete="off"
              enterKeyHint={i === total - 1 ? 'done' : 'next'}
              aria-invalid={tentou && papelInvalido(i)}
              value={texto}
              onChange={(e) => setTextos(textos.map((t, j) => (j === i ? e.target.value : t)))}
            />
          ))}
        </div>
        <div className="rodape">
          <div className="erro" role="alert">
            {tentou && erros.map((erro) => <p key={erro}>{erro}</p>)}
          </div>
          <button type="submit" className="botao botao-principal">
            Colocar na cesta
          </button>
        </div>
      </form>
    </Tela>
  );
}
