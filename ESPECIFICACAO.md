# Papelitos: especificação da V0

Jogo de festa para celular, em português do Brasil. Dois times adivinham os mesmos papéis em três rodadas: descrição livre, uma única palavra e mímica. Também é conhecido como "África".

**Objetivo da V0:** jogar com amigos. Não é um produto público.

**Principal problema a resolver:** no jogo com papel, faltam canetas e todos esperam vários minutos até as palavras ficarem prontas. No app, cada pessoa escreve do próprio celular, ao mesmo tempo.

Itens marcados com **[suposição]** não foram confirmados pelo dono do projeto. Siga-os, mas avise antes de construir algo grande em cima deles.

## 1. Vocabulário

| Termo | Significado |
|---|---|
| Papel | Um texto escrito por um jogador. Cada papel tem um id próprio. |
| Cesta | Os papéis ainda não acertados na rodada atual. |
| Rodada | Uma das 3 fases do jogo. |
| Turno | A vez de um representante, limitada por tempo. |
| Representante | Quem vê o papel e dá as dicas ao próprio time. |
| Anfitrião | Quem criou a sala. Configura, começa o jogo e confirma a revisão. |

## 2. Regras

### Preparação
1. São 2 times, A e B. Quem entra vai para o time menor, com sorteio se houver igualdade. O anfitrião pode sortear todos de novo e mover pessoas como quiser. Quem muda de time vai para o fim da fila.
2. Cada jogador escreve N papéis (padrão: 5) e envia todos de uma vez, sem deixar nenhum em branco. Exemplo: 6 pessoas geram 30 papéis.
3. Vale qualquer texto, inclusive nomes próprios e expressões com várias palavras, até o limite de caracteres.
4. Uma pessoa não pode repetir os próprios papéis. Já textos iguais de pessoas diferentes são papéis separados, e **o app não avisa que há repetição**: descobrir isso faz parte do jogo.
5. Quem está sem celular pode ser adicionado e escrever no aparelho de outra pessoa.
6. O time que começa a rodada 1 é sorteado.

### Turno
1. O representante toca em Começar. O cronômetro inicia e um papel aleatório da cesta aparece só para ele.
2. **Acertou:** o papel sai da cesta, o time ganha 1 ponto e aparece outro papel.
3. **Pular:** permitido **1 vez por turno**, sem perda de pontos. O papel volta para a cesta e só reaparece no mesmo turno se não houver outro.
4. Quando o tempo acaba, o papel em andamento volta para a cesta sem pontuar.
5. Se a cesta esvaziar, o turno termina na hora e o tempo restante é perdido.
6. Só o representante toca em Acertou e Pular, inclusive na mímica.

### Revisão, ao fim de todo turno
1. O app lista os papéis acertados no turno. Sem acertos, a revisão aparece com a lista vazia.
2. O time adversário pode contestar, por exemplo se o representante disse a própria palavra ou fez som na mímica. A decisão é tomada na conversa, entre as pessoas.
3. Cada acerto anulado perde o ponto, e o papel volta para a cesta.
4. Todos podem ver a lista, mas só o anfitrião altera e confirma.
5. **O papel pulado e o interrompido pelo tempo não aparecem na lista.** Mostrá-los entregaria a palavra.

### Rodadas

| Rodada | Dica permitida | Tempo padrão |
|---|---|---|
| 1 | Descrição livre, sem dizer o que está escrito | 30 s |
| 2 | Uma única palavra, que pode ser repetida, mas não trocada | 40 s |
| 3 | Só mímica | 50 s |

- Os times alternam a cada turno, e essa alternância continua entre as rodadas.
- Cada time tem sua própria fila de representantes, em ordem fixa. A fila continua de uma rodada para a outra e funciona com times de tamanhos diferentes.
- **A rodada só termina depois da revisão, se a cesta continuar vazia.** Se um papel voltar para a cesta, a rodada continua com o outro time.
- Ao fim da rodada, os pontos são anotados e todos os papéis voltam para a cesta.
- **O placar só aparece no fim de cada rodada**, para manter a emoção. Durante a rodada, nenhuma tela mostra a pontuação dos times.
- Depois da rodada 3, o jogo vai direto para o Resultado, sem passar pela tela 9.

### Vencedor
Vence a maior soma das 3 rodadas. Pode haver empate.

O **ranking** mostra quantos acertos confirmados o time fez enquanto cada pessoa dava as dicas, somando as 3 rodadas. O app não sabe quem adivinhou. Empates dividem a posição.

### Configurações

| Item | Padrão | Faixa | Passo |
|---|---|---|---|
| Papéis por pessoa | 5 | 1 a 10 | 1 |
| Máximo de caracteres, com espaços | 30 | 10 a 60 | 5 |
| Tempo da rodada 1 | 30 s | 10 a 120 s | 5 s |
| Tempo da rodada 2 | 40 s | 10 a 120 s | 5 s |
| Tempo da rodada 3 | 50 s | 10 a 120 s | 5 s |
| Modo de jogo | Um celular só | Um celular só / Cada um no seu | |

Os padrões de 30 caracteres e do modo de jogo, além das faixas e dos passos, são **[suposição]**.

### Casos de borda [suposição]
- Mínimo de 2 pessoas por time.
- As configurações travam quando a sala é aberta.
- O jogo só começa quando todos enviaram seus papéis. O anfitrião pode remover alguém da sala antes disso.
- Cada pessoa pode editar os próprios papéis até o jogo começar.
- Ninguém entra nem sai da partida depois do início.
- Se o papel na tela for o único da cesta, Pular fica desativado.
- "Jogar de novo" mantém pessoas, times e configurações, zera o placar, reinicia as filas, pede papéis novos e sorteia de novo quem começa.
- Não pode haver dois nomes iguais na sala. Na comparação de nomes e de papéis, maiúsculas e espaços a mais não contam, mas acentos contam.
- Remover alguém da sala apaga os papéis dessa pessoa.
- O papel na tela ainda conta como "na cesta" até ser acertado.

## 3. Modos de jogo

**Envio de papéis:** sempre em vários aparelhos, nos dois modos.

**Um celular só:** o aparelho do anfitrião passa de mão em mão e mostra as telas 5, 6, 8, 9 e 10. Os outros celulares mostram apenas "Acompanhe no celular do anfitrião" **[suposição]**.

**Cada um no seu:** o turno aparece no aparelho do representante, e os demais mostram a tela 7. Se o representante não tem celular, o turno aparece no aparelho em que ele foi cadastrado **[suposição]**. Quando um aparelho é usado por mais de uma pessoa, ele pergunta "Você é Ana?" e só mostra Começar depois da confirmação. Se alguém ficar sem celular no meio da partida, o anfitrião pode assumir aquele turno no próprio aparelho. Todos veem as telas 5, 8, 9 e 10, mas só o anfitrião avança.

## 4. Telas

Protótipo: https://claude.ai/artifact/32xELEF5fZYNYq5uiWSxwA (privado do dono). Os arquivos-fonte estão na pasta `telas/`. Use-os como referência de layout, textos e medidas, **não como código de produção**: dependem do editor em que foram criados.

| # | Tela | Arquivo | Conteúdo |
|---|---|---|---|
| 1 | Início | `Main` | Criar sala, ou entrar com código |
| 2 | Configuração | `Configuracao` | Itens da tabela acima, só para o anfitrião |
| 3 | Sala | `Sala` | QR code, código, times, progresso de cada um, adicionar alguém sem celular |
| 4 | Escrever papéis | `Escrever` | Nome e N campos |
| 5 | Preparação | `Preparacao` | De quem é a vez, regra da rodada, Começar. Nenhuma palavra aparece aqui |
| 6 | Turno, representante | `Turno` | Cronômetro, papel, Acertou, Pular |
| 7 | Turno, demais | `Demais` | Cronômetro, papéis restantes. **Nunca mostra a palavra** |
| 8 | Revisão | `Revisao` | Acertos do turno, com opção de anular |
| 9 | Fim da rodada | `FimRodada` | Placar da rodada e regra da próxima |
| 10 | Resultado | `Resultado` | Pontos por rodada, total, vencedor ou empate, e botão para o ranking |

O protótipo mostra só a rodada 1 e turnos do Time A. Diferenças a implementar:
- Turnos do Time B usam fundo azul `#2447C9` e texto branco.
- O cronômetro começa em Começar, não no primeiro toque.
- A tela 6 não mostra o contador de acertos, e a tela 7 não mostra o placar.
- Quando o tempo acaba, a tela 6 esconde o papel e mostra "Tempo!" com o botão "Revisar acertos". Assim, um toque atrasado em Acertou não anula um ponto na revisão.
- A tela 3 mostra só "Escrevendo" ou "Pronto" para cada pessoa, sem "3 de 5".
- "Passe o celular para" só vale no modo de um celular. No outro, use "É a vez de".
- A tela 3 do anfitrião tem controles que os convidados não veem: sortear, mover e começar.
- Textos longos, de até 60 caracteres, precisam caber no papel da tela 6. Reduza a fonte conforme o tamanho.

### Identidade visual

| Uso | Cor |
|---|---|
| Tinta, texto e botão principal | `#16205B` |
| Time A | `#FFC72E`, com texto `#16205B` |
| Time B e letra dos papéis | `#2447C9`, com texto branco quando for fundo |
| Fundo neutro | `#E6ECFA` |
| Papel | `#FFFFFF`, com margem esquerda de 3 px `#E8487F` |
| Texto secundário | `#4A5288` |
| Detalhes claros | `#C9D6FA`, `#A9BAE8` |

- Interface: fonte **Gabarito**. Textos escritos pelos jogadores: **Patrick Hand**.
- A tela do turno assume a cor do time da vez.
- Área de toque mínima de 44 px. Acertou é o maior botão da tela.
- Base de 390 × 844. Deve funcionar a partir de 320 px de largura.

## 5. Arquitetura

- **React + TypeScript + Vite.** É um site aberto pelo navegador, sem instalação.
- **Firebase Realtime Database** para sincronizar, **Authentication anônima** para identificar aparelhos e **Hosting** para publicar.
- **Plano gratuito (Spark).** Não use Cloud Functions nem crie servidor próprio: o dono não quer manter um. O limite de 100 conexões simultâneas é suficiente.
- **Vitest** para os testes das regras.

### Separação obrigatória

```
src/
  jogo/    regras puras: sem React, sem Firebase, sem relógio nem sorteio embutidos
  sync/    interface de sincronização e implementação com Firebase
  telas/   componentes React
```

- `jogo/` expõe algo como `aplicar(estado, acao) => novoEstado`. Hora atual e sorteios entram como parâmetros, para que os testes sejam previsíveis.
- `telas/` nunca chama o Firebase diretamente, só a interface de `sync/`.
- Motivo: no futuro pode haver uma versão em wifi local, sem internet, ou um app instalável, talvez em Flutter. A troca deve afetar o mínimo possível.

### Estado sugerido

```ts
type Sala = {
  codigo: string;
  anfitriaoUid: string;
  fase: 'sala' | 'preparacao' | 'turno' | 'revisao' | 'fimRodada' | 'resultado';
  config: {
    papeisPorPessoa: number;
    maxCaracteres: number;
    tempos: [number, number, number];
    modo: 'umCelular' | 'cadaUm';
  };
  jogadores: Record<string, { nome: string; time: 'A' | 'B'; ordem: number; aparelhoUid: string }>;
  papeis: Record<string, { texto: string; autorId: string }>;
  rodada: 1 | 2 | 3;
  cesta: Record<string, true>;
  timeDaVez: 'A' | 'B';
  filas: { A: number; B: number };
  turno?: {
    representanteId: string;
    terminaEm: number;
    papelAtualId: string | null;
    papelPuladoId: string | null;
    acertos: Record<string, { ordem: number; valido: boolean }>;
  };
  placar: Record<'1' | '2' | '3', { A: number; B: number }>;
  acertosPorPessoa: Record<string, number>;
};
```

### Cuidados técnicos
- **Cronômetro:** grave `terminaEm` em hora do servidor, corrigida por `.info/serverTimeOffset`, e calcule o restante em cada aparelho. Não sincronize segundo a segundo. Ignore toques depois do fim.
- **Representante desconectado:** o aparelho do anfitrião também pode encerrar um turno vencido.
- **Escritas concorrentes:** use transações. Um toque duplo em Acertou não pode valer 2 pontos; confira se o papel da ação ainda é o atual.
- **Realtime Database apaga objetos vazios:** uma cesta vazia volta como `null`. Normalize na leitura.
- **Recarregar a página** deve devolver a pessoa ao mesmo ponto da partida.
- **Tela ligada:** use a Wake Lock API durante o jogo, quando existir. Ela exige HTTPS, então não funciona ao testar por `http://` no wifi.
- **Código da sala:** 4 letras, sem as que se confundem, como I e O. Verifique se já está em uso. O QR code abre o endereço da sala diretamente.
- **Regras de segurança:** exija autenticação e não permita listar salas, só abrir uma pelo código.
- **Sigilo:** na V0, as palavras só ficam escondidas na interface. Alguém técnico poderia lê-las no tráfego, o que é aceitável entre amigos.
- **Limpeza:** apague os dados da sala ao encerrá-la. Sem servidor, uma sala abandonada continua gravada, mas o código dela pode ser reaproveitado depois de 24 horas parada.
- **Quem pode o quê:** o anfitrião organiza a sala e conduz a partida. Cada aparelho só vê e edita os papéis das pessoas cadastradas nele. As ações são conferidas em `jogo/permissoes.ts`, e o banco tem as próprias regras em `database.rules.json`.
- **Rascunho:** o que a pessoa digita fica guardado na aba até o envio, porque trocar de aplicativo pode recarregar a página.

## 6. Testes obrigatórios das regras

1. Ao fim de cada rodada, a soma dos pontos dos dois times é igual ao total de papéis.
2. O segundo pulo no mesmo turno é recusado.
3. O papel pulado só reaparece no mesmo turno quando é o único restante.
4. O papel interrompido pelo tempo volta para a cesta e não aparece na revisão.
5. Anular o último acerto da rodada mantém a rodada aberta, com a vez do outro time.
6. Textos iguais contam como papéis independentes.
7. A alternância de times e as filas continuam entre rodadas, inclusive com times de 3 e 4 pessoas.
8. Toque duplo ou toque após o fim do tempo não pontua.
9. O empate é reconhecido no resultado.

## 7. Ordem de construção

1. **Regras** em `jogo/`, com os testes acima.
2. **Partida local** em um só aparelho, com papéis de exemplo e todas as telas.
3. **Salas com Firebase:** entrada por QR code, envio simultâneo e modo "um celular só".
4. **Modo "cada um no seu".**
5. **Publicação** no Firebase Hosting e teste com celulares Android e iPhone.

Ao fim de cada etapa, pare e mostre como testar antes de seguir.

## 8. Fora da V0

Contas de usuário, histórico de partidas, listas prontas de palavras, mais de 2 times, publicação em lojas, jogo sem internet e versão em Flutter.
