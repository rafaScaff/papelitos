import { useEffect, useRef, useState } from 'react';
import { nomeEmUso, posicoesRepetidas } from '../jogo';
import type { Sala } from '../jogo';
import { Tela } from './pecas';
import { apagarRascunho, guardarRascunho, lerRascunho } from './rascunho';
import { plural } from './textos';

export function Escrever(props: {
  sala: Sala;
  /** Pode ainda não existir na sala, quando é alguém novo. */
  jogadorId: string;
  voltar: { texto: string; aoTocar: () => void };
  /** Coloca a pessoa na sala, ou atualiza o nome, antes de os papéis ficarem prontos. */
  aoNomear: (nome: string) => Promise<boolean>;
  aoEnviar: (nome: string, textos: string[]) => Promise<boolean>;
}) {
  const { sala, jogadorId } = props;
  const { codigo } = sala;
  const { papeisPorPessoa: total, maxCaracteres } = sala.config;

  const [inicial] = useState(() => {
    const rascunho = lerRascunho(codigo, jogadorId);
    return {
      nome: rascunho?.nome ?? sala.jogadores[jogadorId]?.nome ?? '',
      textos: Array.from(
        { length: total },
        (_, i) => rascunho?.textos[i] ?? sala.papeis[`${jogadorId}_${i + 1}`]?.texto ?? '',
      ),
    };
  });
  const [nome, setNome] = useState(inicial.nome);
  const [textos, setTextos] = useState(inicial.textos);
  const [passouDoNome, setPassouDoNome] = useState(false);
  const [tentou, setTentou] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    guardarRascunho(codigo, jogadorId, { nome, textos });
  }, [codigo, jogadorId, nome, textos]);

  const faltaNome = nome.trim() === '';
  const emBranco = textos.filter((texto) => texto.trim() === '').length;
  const pendencias = [
    faltaNome && 'seu nome',
    emBranco > 0 && plural(emBranco, 'papel', 'papéis'),
  ].filter(Boolean);

  const nomeRepetido = nomeEmUso(sala, nome, jogadorId);
  const repetidas = posicoesRepetidas(textos);
  const erroDoNome = nomeRepetido && `Já existe ${nome.trim()} na sala. Use outro nome.`;
  const erros = [
    erroDoNome,
    repetidas.length > 0 && 'Você repetiu um papel. Troque o que está marcado.',
    pendencias.length > 0 && `Ainda falta: ${pendencias.join(' e ')}.`,
  ].filter((erro) => erro !== false);

  const nomeInvalido = faltaNome || nomeRepetido;
  const papelInvalido = (i: number) => textos[i]!.trim() === '' || repetidas.includes(i);

  const avisos = tentou ? [...erros] : passouDoNome && erroDoNome ? [erroDoNome] : [];
  if (falhou) avisos.push('Não deu para enviar. Confira a internet e tente de novo.');

  const enviar = async () => {
    setFalhou(false);
    if (erros.length > 0) {
      setTentou(true);
      const campos = [...(formulario.current?.querySelectorAll('input') ?? [])];
      const invalidos = [nomeInvalido, ...textos.map((_, i) => papelInvalido(i))];
      campos[invalidos.indexOf(true)]?.focus();
      return;
    }
    setEnviando(true);
    // O rascunho sai antes: com sucesso, esta tela fecha.
    apagarRascunho(codigo, jogadorId);
    if (await props.aoEnviar(nome, textos)) return;
    guardarRascunho(codigo, jogadorId, { nome, textos });
    setEnviando(false);
    setFalhou(true);
  };

  return (
    <Tela fundo="neutro">
      <button
        type="button"
        className="voltar"
        onClick={() => {
          apagarRascunho(codigo, jogadorId);
          props.voltar.aoTocar();
        }}
      >
        {props.voltar.texto}
      </button>
      <form
        ref={formulario}
        className="escrever"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!enviando) void enviar();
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
        <label htmlFor="nome">Seu nome</label>
        <input
          id="nome"
          className="campo-nome"
          maxLength={20}
          autoComplete="off"
          enterKeyHint="next"
          aria-invalid={(tentou && nomeInvalido) || (passouDoNome && nomeRepetido)}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <h1>Escreva {plural(total, 'papel', 'papéis')}</h1>
        <p className="dica">
          Pode ser qualquer coisa: objeto, pessoa, filme, expressão. Até {maxCaracteres} letras.
        </p>
        <div
          className="campos"
          onFocus={() => {
            // Ao começar a escrever, a pessoa já aparece na sala como "Escrevendo".
            setPassouDoNome(true);
            if (!nomeInvalido) void props.aoNomear(nome);
          }}
        >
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
            {avisos.map((aviso) => (
              <p key={aviso}>{aviso}</p>
            ))}
          </div>
          <button type="submit" className="botao botao-principal" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Colocar na cesta'}
          </button>
        </div>
      </form>
    </Tela>
  );
}
