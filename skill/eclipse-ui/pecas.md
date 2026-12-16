# As 138 peças da Eclipse UI

Gerado por `node skill/gerar.mjs` a partir da vitrine. Não edite à mão: mude `index.html` ou `skill/quando.json` e gere de novo.

Cada peça: quando usar, o que precisa de JS e o código mínimo.

## O básico

Botão · Interruptor · A lua · Seletor · Andamento · Ícone e dica · Lista · Campo que sobe e chip · Ilha e passos · Aviso · ASCII · Vazio · Diálogo · Menu · Selo · Deslizante e marcar · Esqueleto · Órbita · Gota · Tocando e onda · Dígitos e anel · Solte aqui · Abas · Acordeão · Avatar, teclas, número e escolha · Revelar ao rolar · Sem build · Código de verificação · Força da senha · Etiquetas · Avaliação

### Botão

A ação de uma tela. Uma só `e-destaque` por tela; o resto `e-sec`; `e-perigo` só para o que apaga. Com `data-e-estados` ele carrega (eclipse girando), confirma (certinho) ou treme (falhou): use quando a ação demora.

Na vitrine: clique, ele carrega e confirma. Precisa do `eclipse-ui.js`.

```html
<button class="e-bt e-destaque" data-e-estados>Salvar</button>
const b = EclipseUI.botao(el); b.carregar(); b.pronto();
```

### Interruptor

Ligar e desligar algo que vale na hora (sem botão Salvar). Para escolher numa lista, use Marcar.

```html
<label class="e-interruptor"><input type="checkbox"><i></i></label>
```

### A lua

O ícone da Ayla e o andamento de algo: `sombra` de 0 a 1 é quanto já foi. `humor="pensa"` enquanto carrega, `feliz` quando termina, `dorme` em vazio.

Na vitrine: a sombra é o andamento. Precisa do `eclipse-ui.js`.

```html
<eui-lua tamanho="48" sombra="0.5"></eui-lua>
<eui-lua humor="pensa"></eui-lua>
<eui-lua humor="feliz"></eui-lua>
```

### Seletor

Trocar entre 2 a 4 vistas do mesmo conteúdo (Dia, Semana, Mês). Mais que isso, use Abas ou Escolha.

```html
<div class="e-seletor">
  <button class="e-on">Dia</button><button>Semana</button>
</div>
```

### Andamento

Barra de progresso de algo que tem fim conhecido (envio, cópia). Sem fim conhecido, use a lua com `humor="pensa"`. Precisa do `eclipse-ui.js`.

```html
<div class="e-andamento" id="barra"><i></i></div>
<script>EclipseUI.andamento(barra, 0.6)</script>
```

### Ícone e dica

Ação frequente que cabe num ícone (barra de ferramentas). Sempre com `data-e-dica`: vira a dica e o nome para o leitor de tela.

```html
<button class="e-ic" data-e-dica="Cortar">…</button>
```

### Lista

Linhas clicáveis com um texto e um detalhe no fim (tarefas, arquivos, configurações).

```html
<button class="e-linha">Revisar derivadas<span class="e-fim">hoje</span></button>
```

### Campo que sobe e chip

Formulário: o rótulo mora dentro do campo e sobe ao digitar (`placeholder=" "` é obrigatório). Chips filtram uma lista.

```html
<label class="e-flutua"><input type="email" placeholder=" "><span>E-mail</span></label>
<button class="e-chip e-on">Tudo</button>
```

### Ilha e passos

Status de algo que roda em segundo plano, preso no alto da tela; no clique abre e mostra os passos.

Na vitrine: clique nela.

```html
<div class="e-ilha">
  <div class="e-curta">…</div>
  <div class="e-aberta-dentro"><ol class="e-passos"><li data-estado="feito">…</li></ol></div>
</div>
```

### Aviso

Confirmar que algo deu certo, sem interromper (Salvo, Copiado), com uma ação opcional como Desfazer. Cai do alto como a ilha.

Na vitrine: passe o mouse na pilha. Precisa do `eclipse-ui.js`.

```html
EclipseUI.aviso("Salvo", { acao: "Desfazer", aoClicar: () => desfazer() })

<ul class="e-pilha-avisos">
  <li><eui-lua></eui-lua><span><b>Resumo pronto</b>Três provas.</span><small>agora</small><button data-e-tira aria-label="Tirar"></button></li>
</ul>
EclipseUI.pilha(ul).poe({ titulo: "Backup feito", texto: "142 arquivos" })
```

### ASCII

Ilustração viva para vazio, busca, carregando ou erro, sem imagem. Formas: eclipse, lupa, engrenagem, onda, bússola, estrela. Precisa do `eclipse-ui.js`.

```html
<eui-ascii forma="lupa" vivo></eui-ascii>
```

### Vazio

Lista ou tela sem nada ainda: a lua dormindo, uma frase e (de preferência) a ação que cria o primeiro. Precisa do `eclipse-ui.js`.

```html
<div class="e-vazio"><eui-lua humor="dorme"></eui-lua>Nada por aqui ainda.</div>
```

### Diálogo

Só para o que precisa interromper: confirmar algo que não volta atrás. Use `showModal()`.

```html
<dialog class="e-dialogo">…<div class="e-acoes">…</div></dialog>
```

### Menu

Ações secundárias de um item (Renomear, Duplicar, Apagar) num botão. Usa `popover`, sem JS para abrir.

```html
<button popovertarget="m">Opções</button>
<div class="e-menu" popover id="m"><button>Renomear</button></div>
```

### Selo

Um estado curto ao lado de um título (Ao vivo, Rascunho, Erro). `e-ponto e-vivo` pulsa.

```html
<span class="e-selo e-destaque"><span class="e-ponto e-vivo"></span>Ao vivo</span>
```

### Deslizante e marcar

Deslizante para um valor contínuo (volume, cantos); Marcar para escolhas que se somam (checkbox e radio).

```html
<input type="range" class="e-deslizante">
<label class="e-marca"><input type="checkbox"><i></i>Lembrar</label>
```

### Esqueleto

Lugar de um conteúdo que ainda está chegando. Mantenha a forma do conteúdo real.

```html
<span class="e-esqueleto" style="height:12px"></span>
```

### Órbita

Vários trabalhos em paralelo, um anel por tarefa, a lua no meio.

Na vitrine: um anel por agente. Precisa do `eclipse-ui.js`.

```html
<eui-orbita valores="0.3,0.7,1"></eui-orbita>
```

### Gota

Um + que abre 2 a 4 ações rápidas. Bom em canto de tela ou em cima de uma imagem.

Na vitrine: clique no +. Precisa do `eclipse-ui.js`.

```html
<eui-gota><button>…</button><button>…</button></eui-gota>
```

### Tocando e onda

Algo tocando (música, voz) ou o desenho de um áudio. Precisa do `eclipse-ui.js`.

```html
<span class="e-barras"><i></i><i></i><i></i><i></i></span>
<eui-onda barras="48" vivo></eui-onda>
```

### Dígitos e anel

Números que mudam (relógio, contador) rolam sozinhos; o anel mostra quanto de um total. Precisa do `eclipse-ui.js`.

```html
<eui-digitos valor="12:04"></eui-digitos>
<eui-anel valor="0.6" texto="60%"></eui-anel>
```

### Solte aqui

Área para arrastar arquivos. O evento `soltou` traz os arquivos.

```html
<div class="e-soltar">Solte aqui</div>
el.addEventListener("soltou", e => e.detail)
```

### Abas

Trocar de conteúdo dentro de uma área; o traço desliza até a aba escolhida.

```html
<div class="e-abas"><button class="e-on">Tudo</button><button>Fotos</button></div>
```

### Acordeão

Perguntas e respostas ou detalhes que a maioria não precisa ver.

```html
<details class="e-acordeao"><summary>Pergunta</summary><p>Resposta</p></details>
```

### Avatar, teclas, número e escolha

Avatar e grupo de pessoas; tecla de atalho escrita; campo de número com − e +; select com a cara da lib.

```html
<span class="e-avatares"><span class="e-avatar">LS</span></span>
<kbd class="e-tecla">Ctrl</kbd>
<div class="e-numero"><button>−</button><input type="number"><button>+</button></div>
<span class="e-escolha"><select>…</select></span>
```

### Revelar ao rolar

Páginas que se leem rolando (landing, portfólio, documentação): títulos sobem palavra por palavra, imagens abrem como cortina, listas chegam em sequência. Use poucos por tela e só no que importa. `data-e-rola` dá o progresso da rolagem para efeitos presos a ela. Quem pede menos movimento vê tudo parado.

Na vitrine: role.

```html
<h2 data-e-revela="palavras">Uma frase que sobe</h2>
<p data-e-revela="sobe">Desfocado, depois nítido.</p>
<div data-e-revela="cortina">…imagem ou cartão…</div>
<ul data-e-revela="filhos"><li>…</li><li>…</li></ul>
<div data-e-rola style="transform:scale(calc(.9 + var(--e-rola) * .1))">…</div>
```

### Sem build

Não é uma peça: lembra que a lib são dois arquivos, sem build e sem framework.

_Sem código: é a própria lib (veja o SKILL.md)._

### Código de verificação

O código que chega por e-mail ou SMS. Pula sozinho para a próxima casa, aceita colar o código inteiro e avisa `completou`. `.erro()` treme quando não confere.

Na vitrine: digite ou cole. Precisa do `eclipse-ui.js`.

```html
<div class="e-verifica" data-casas="6"></div>
<!-- avisa "completou" com o código; EclipseUI.verifica(el).erro() treme -->
```

### Força da senha

Ao criar senha: a barra enche e diz o que falta (tamanho, número, maiúscula, símbolo). Ao entrar, não mostre.

Na vitrine: digite.

```html
<input type="password" data-e-forca="#forca">
<div class="e-forca" id="forca"></div>
```

### Etiquetas

Várias palavras soltas num campo (etiquetas, e-mails de convidados). Enter ou vírgula adiciona, o ✕ e o Apagar tiram. Avisa `mudou`.

Na vitrine: Enter vira etiqueta.

```html
<div class="e-etiquetas" data-e-etiquetas="design,ayla">
  <input placeholder="Adicionar etiqueta">
</div>
```

### Avaliação

Dar nota de 1 a 5 com as luas da Ayla no lugar das estrelas. Setas também escolhem. Avisa `escolheu`.

Na vitrine: com as luas. Precisa do `eclipse-ui.js`.

```html
<eui-avaliacao valor="3"></eui-avaliacao>
```

## Ferramentas

Conversa, escrever e brilho · Plano · Busca · Trilho · Vidro · Gravar · Linha do tempo · Atalhos · Camada · Novidade e alça

### Conversa, escrever e brilho

Chat com IA: balões (`e-eu`, `e-ela` com a lua), a caixa que cresce com o texto e o brilho em "Pensando…".

```html
<div class="e-conversa"><p class="e-eu">…</p><p class="e-ela">…</p></div>
<form class="e-escrever"><textarea></textarea><button>↑</button></form>
<span class="e-brilho">Pensando…</span>
```

### Plano

O plano que a IA vai seguir, com passos que se marcam sozinhos.

```html
<div class="e-plano"><header>Plano <span>1 de 3</span></header><ol class="e-passos">…</ol></div>
```

### Busca

Paleta de busca com resultados, ↑ ↓ e Enter. Para Ctrl K numa página inteira, use `EclipseUI.comandos`.

Na vitrine: digite.

```html
<div class="e-busca e-janela"><label><input></label>
  <div class="e-resultados"><button>…</button></div>
</div>
```

### Trilho

Navegação lateral só de ícones; o nome aparece ao lado no mouse.

```html
<nav class="e-trilho"><button class="e-on" data-e-nome="Início">…</button></nav>
```

### Vidro

Barra flutuante de vidro com ícones, por cima de conteúdo (editor, foto).

```html
<div class="e-barra e-vidro"><button class="e-ic">…</button></div>
```

### Gravar

Gravar áudio ou tela: o botão e o tempo gravando com parar.

Na vitrine: clique.

```html
<button class="e-gravar"></button>
<span class="e-gravando"><span>0:12</span>
  <span class="e-ondas"><i></i>…</span><button aria-label="Parar"></button></span>
```

### Linha do tempo

Editor de vídeo ou áudio em pedaços; arrastar a agulha. Eventos `mudou` e `escolheu`.

Na vitrine: arraste. Precisa do `eclipse-ui.js`.

```html
<eui-tempo pedacos="0,6;9,14;16,22"></eui-tempo>
```

### Atalhos

Lista de atalhos de teclado de um app ou ferramenta.

```html
<ul class="e-atalhos"><li><span>ícone</span>Girar<kbd class="e-tecla">G</kbd></li></ul>
```

### Camada

Lista de camadas (desenho, mapa) com visibilidade e opacidade.

```html
<button class="e-camada e-on"><i style="--e-p:.6"></i>Linha<span class="e-olho"></span></button>
```

### Novidade e alça

Anunciar uma novidade com ícone colorido; a alça é a pílula de arrastar no topo de painéis.

```html
<div class="e-novidade" style="--e-cor:#3A6FE0"><span class="e-icone">…</span><span><b>Título</b><span>Uma frase.</span></span></div>
<button class="e-alca"></button>
```

## Conversa com IA

Conversas · Agentes ao vivo · Pronto para ver · Pedido com faísca · Opções em cartão · Lua de etapa · Mapa de fluxo · Métrica · Mudanças, diff e commit · Trilha na margem · Artefato e anexos · Ao vivo, fio, digitando, girando · Ações da mensagem · Pensou por · Chip que liga · Sugestões

### Conversas

Lista de conversas, com quem está ativo agora.

Na vitrine: a última some.

```html
<button class="e-conversa-item e-viva">
  <span class="e-avatares"><span class="e-avatar">AY</span></span>
  <span class="e-tx"><b>Título</b><span>Prévia</span></span><small>agora</small>
</button>
```

### Agentes ao vivo

Linha de um agente trabalhando, esperando ou pronto, com o tempo.

```html
<div class="e-agente e-esperando"><i></i><span>tarefa</span><small>0:42</small></div>
```

### Pronto para ver

O resultado de um agente esperando revisão: Aceitar ou Ver.

```html
<div class="e-pronto"><header>Título<span>
  <button class="e-bt e-pq" data-e="aceitar">Aceitar</button></span></header>
  <div class="e-ajuste"><input class="e-campo"></div>
</div>
```

### Pedido com faísca

Caixa para pedir algo a uma IA, com a faísca de que é IA.

```html
<label class="e-pedido"><span class="e-faisca"></span><input><button>↑</button></label>
```

### Opções em cartão

Escolher entre 2 a 4 modos com título e frase (Rápido, Cuidadoso).

```html
<div class="e-opcoes"><button class="e-on"><b>Rápido</b><span>Frase</span></button></div>
```

### Lua de etapa

O estado de uma etapa numa lista: trabalhando, feito ou erro.

```html
<ol class="e-etapas">
  <li class="e-feito"><i class="e-etapa e-feito"></i>Ler</li>
  <li class="e-agora"><i class="e-etapa e-trabalhando"></i>Escrever</li>
  <li><i class="e-etapa"></i>Testar</li>
</ol>
```

### Mapa de fluxo

Um fluxo em etapas (pedido → pesquisa → resposta) com a gota andando entre elas.

Na vitrine: a gota anda. Precisa do `eclipse-ui.js`.

```html
<eui-fluxo><div class="e-colunas">
  <div class="e-coluna"><div class="e-no e-feito">Pedido</div></div>
  <div class="e-coluna"><div class="e-no e-trabalhando">Escrever</div></div>
</div></eui-fluxo>
```

### Métrica

Um número que importa, com a variação e o caminho até ele. A lib desenha a área e o ponto do último valor.

```html
<div class="e-metrica"><span>Rótulo</span><b>12,4<small>mil</small></b><svg>…</svg></div>
```

### Mudanças, diff e commit

O que um agente mudou no código: arquivos, linhas e o commit.

```html
<div class="e-mudancas"><header><b>3 arquivos</b><span class="e-mais">+42</span></header>
  <div class="e-arquivo"><code>src/dock.rs</code><button>Descartar</button></div>
  <div class="e-commit"><input class="e-campo"><button class="e-bt">Commit</button></div>
</div>
<pre class="e-diff"><span class="e-rem">…</span><span class="e-add">…</span></pre>
```

### Trilha na margem

Passos feitos e o de agora, discretos na margem.

```html
<ol class="e-trilha"><li class="e-feito">…</li><li class="e-agora">…</li></ol>
```

### Artefato e anexos

Um arquivo gerado pela IA para abrir, e anexos de uma mensagem com tirar.

```html
<button class="e-artefato"><i></i><span><b>arquivo.md</b><span>Documento</span></span></button>
<span class="e-anexo">print.png<button>×</button></span>
```

### Ao vivo, fio, digitando, girando

Sinais pequenos: algo ao vivo, uma linha de carregamento, alguém digitando, girando.

```html
<span class="e-ao-vivo">3 agentes</span>
<div class="e-fio"></div>
<span class="e-digitando"><i></i><i></i><i></i></span>
<span class="e-girando"></span>
```

### Ações da mensagem

Ações que aparecem no mouse sobre uma mensagem (copiar, refazer, curtir).

Na vitrine: passe o mouse.

```html
<div class="e-com-acoes">…<div class="e-acoes-msg"><button>…</button></div></div>
```

### Pensou por

Mostrar, sem atrapalhar, o que a IA fez antes de responder. Fica fechado; abre no clique.

Na vitrine: os passos dela.

```html
<details class="e-pensou"><summary>Pensou por 6s</summary>
  <ol><li>Li as suas notas</li></ol></details>
```

### Chip que liga

Ligar uma ferramenta só para a próxima mensagem. Avisa com o evento `mudou`. Para um ajuste que fica, use o Interruptor.

Na vitrine: ferramentas da caixa. Precisa do `eclipse-ui.js`.

```html
<button class="e-chip-liga" aria-pressed="false">
  <eui-icone nome="globo" tamanho="14"></eui-icone>Pesquisar</button>
```

### Sugestões

A tela vazia de uma conversa: 2 a 4 pedidos prontos, com o verbo em destaque.

Na vitrine: para começar.

```html
<div class="e-sugestoes">
  <button><i>Organizar</i>minha semana</button>
</div>
```

## Área de trabalho

Barra de gota · Dock · Aura da Ayla · Centro de Controle · Portal · Camadas em 3D · Galáxia do Cérebro · Alt+Tab · Bolha do timer · Kanban · Gaveta · Seletor 2D · Integração · Sino e avisos · Segurar para apagar · Lanterna · Estrelas · Carregando com a Ayla

### Barra de gota

Barra de ações com uma ação de perigo (a última, .e-perigo): num toque ela se solta como gota vermelha e confirma (dispara confirmou); dê o Desfazer num aviso. Só para o que não volta atrás use data-e-perguntar, que pede um segundo toque.

Na vitrine: apagar se solta como gota, num toque.

```html
<div class="e-barra-gota">
  <button data-e-dica="Arquivar">…</button>
  <button class="e-perigo" data-e-dica="Apagar">…</button>
</div>
```

### Dock

Barra de apps que cresce perto do mouse e pula ao abrir.

Na vitrine: passe o mouse e clique.

```html
<div class="e-dock">
  <button data-nome="Notas" style="--e-fundo:linear-gradient(…)"><svg>…</svg></button>
  <hr>
</div>
```

### Aura da Ayla

A borda viva de uma janela de assistente: ouvindo, pensando, falando.

```html
<div class="e-aura" data-estado="ouvindo|pensando|falando">…</div>
```

### Centro de Controle

Painel de ajustes rápidos com botões redondos e barras de arrastar.

Na vitrine: arraste as barras.

```html
<div class="e-centro">
  <div class="e-bloco e-grade-2"><button class="e-redondo e-on" style="--e-cor:#0A84FF">…</button>…</div>
  <div class="e-barra-cc" style="--e-v:70%"><i></i><svg>…</svg></div>
</div>
```

### Portal

Animação de mandar algo de um lugar para outro (arquivo para pasta, foto para álbum).

Na vitrine: jogue a foto. Precisa do `eclipse-ui.js`.

```html
<div class="e-portal" style="--e-t:120px"><i></i></div>
EclipseUI.portal(foto, portalA, portalB);
```

### Camadas em 3D

Mostrar de que é feito um desenho ou uma tela: as camadas se separam em 3D.

Na vitrine: passe o mouse.

```html
<div class="e-camadas3d"><div>
  <i style="--i:0;--e-fundo:…"><b>Esboço</b></i>
  <i style="--i:1;…"><b>Linha</b></i>
</div></div>
```

### Galáxia do Cérebro

Mapa de notas ou ideias como uma galáxia que gira.

Na vitrine: passe o mouse. Precisa do `eclipse-ui.js`.

```html
<eui-galaxia nomes="Cálculo,Prova,Ilha" quantas="46"></eui-galaxia>
```

### Alt+Tab

Trocar entre janelas ou documentos abertos com setas.

Na vitrine: setas ou mouse.

```html
<div class="e-alttab" tabindex="0">
  <button class="e-on"><span style="--e-fundo:…"></span>Vela</button>
</div>
```

### Bolha do timer

Um timer redondo (pausa, foco) que se esvazia.

Na vitrine: clique.

```html
<button class="e-bolha-tempo" data-segundos="300"><b></b><small>Pausa</small></button>
```

### Kanban

Tarefas em colunas. Arraste, ou use Espaço e as setas; avisa quando um cartão muda de coluna.

Na vitrine: arraste, ou Espaço e setas.

```html
<div class="e-kanban"><section><header>A fazer <span></span></header>
  <div class="e-cartoes"><article class="e-tarefa">…</article></div></section></div>
```

### Gaveta

Painel lateral para detalhes, filtros ou código, sem sair da tela.

```html
<aside class="e-gaveta" id="g">…</aside>
<button data-e-gaveta="g">Abrir</button>
```

### Seletor 2D

Escolher duas coisas de uma vez num quadrado (esperto e rápido, curto e longo).

Na vitrine: arraste.

```html
<div class="e-seletor2d"></div>
el.addEventListener("mudou", e => e.detail.x)
```

### Integração

Um serviço conectado (Agenda, GitHub) com o estado: bom, atenção ou ruim.

```html
<div class="e-integracao" style="--e-cor:#4285F4">
  <span class="e-ic-cor">…</span><b>Agenda<small>frase</small></b><i class="e-bom"></i>
</div>
```

### Sino e avisos

Notificações com contador e a lista que abre.

Na vitrine: clique.

```html
<button class="e-ic e-sino">…<span class="e-conta">2</span></button>
<div class="e-avisos-lista"><button class="e-nova">Aviso<span>quando</span></button></div>
```

### Segurar para apagar

Apagar sem diálogo: segurar o botão confirma. Evento `segurou`.

```html
<button class="e-segurar">Segure para apagar</button>
el.addEventListener("segurou", …)
```

### Lanterna

Um brilho que segue o mouse dentro de uma área (cartões, a capa de uma página). `e-escura` deixa o resto no escuro, como uma lanterna.

Na vitrine: passe o mouse.

```html
<div class="e-lanterna">…</div>
<!-- e-escura: o resto fica escuro, só onde o mouse está acende -->
```

### Estrelas

Comemorar algo que a pessoa terminou (a última tarefa, a meta do dia). Use pouco: só no que vale a festa.

Na vitrine: quando dá certo. Precisa do `eclipse-ui.js`.

```html
EclipseUI.estrelas(botao);
```

### Carregando com a Ayla

Esperar algo que demora mais de um segundo. A Ayla passa pelas fases. Para um botão, use o estado do Botão; para uma lista, o Esqueleto. Precisa do `eclipse-ui.js`.

```html
<eui-carrega texto="Carregando"></eui-carrega>
```

## Agentes

Trilho do agente · Pergunta do agente · O que ele pode fazer · Quando ele roda · Rotina · Linha do tempo da missão · Uso por dia · Limite · Nível e conquistas · Histórico que abre · Personalidade · A frase do agente · Fala e conversa entre agentes · Quem responde · Enquanto você estava fora · Toast, fila e passos · Vazio e carregando · Solte o arquivo · Proposta, cores e travado

### Trilho do agente

O que o agente está fazendo agora, ferramenta por ferramenta (Read, Bash), com a lua girando no passo atual.

Na vitrine: ao vivo. Precisa do `eclipse-ui.js`.

```html
<ol class="e-atividade">
  <li><span>Read</span><i></i><p>index.html</p></li>
  <li class="e-rodando"><span>Bash</span><i></i><p>Rodando os testes</p></li>
</ol>
const a = EclipseUI.atividade(ol); a.passo("Edit", "Mudando o vidro"); a.feito();
```

### Pergunta do agente

O agente pede permissão antes de algo sério (apagar, publicar). Evento `respondeu`.

```html
<div class="e-pergunta">
  <p>Posso apagar a pasta?<small>detalhe</small></p>
  <div><button>Negar</button><button class="e-sim">Permitir</button></div>
</div>
```

### O que ele pode fazer

Permissões de um agente, uma por linha com interruptor, e o contador.

```html
<section class="e-permissoes">
  <header><b>Lê</b><small>1 de 10</small></header>
  <div class="e-grade-perm">
    <div class="e-perm"><svg>…</svg><span>Internet</span><label class="e-interruptor"><input type="checkbox"><i></i></label></div>
  </div>
</section>
```

### Quando ele roda

Agendar um agente: hora e dias da semana.

```html
<div class="e-agenda">
  <div class="e-seletor">…</div>
  <span class="e-quando">às</span>
  <button class="e-hora" data-valor="09:00"></button>
</div>
<div class="e-dias"><button class="e-on">S</button>…</div>
```

### Rotina

Regras Quando → Então de uma automação.

Na vitrine: Quando e Então.

```html
<ol class="e-rotina">
  <li style="--e-cor:#FFB547"><i>…</i><span><small>Quando</small><b>Todo dia às 08:00</b></span></li>
  <li style="--e-n:1;--e-cor:#3DDC97">…</li>
</ol>
```

### Linha do tempo da missão

Gantt de uma missão: cada etapa, quem faz e quando.

```html
<div class="e-gantt" style="--e-t:.6">
  <div><span>Pesquisar<small>Gemini</small></span><p><i style="--e-de:0%;--e-ate:24%;--e-cor:#64A8FF"></i><em>1 min</em></p></div>
  <div class="e-trabalhando">…</div>
  <span class="e-agora"></span>
</div>
```

### Uso por dia

Uso empilhado por dia (tokens, horas), com legenda.

```html
<div class="e-uso">
  <div class="e-uso-tot"><span><b>12,4 mil</b><small>hoje</small></span><span><b>61 mil</b><small>na semana</small></span></div>
  <div class="e-pilhas">
    <!-- um div por dia; --e-h é a altura da pilha (o dia mais cheio = 100%); cada i é uma série e --e-p é a parte dela na pilha (somam 100%) -->
    <div><span style="--i:0;--e-h:55%"><i style="--e-p:48%;--e-cor:#E8A33D"></i><i style="--e-p:52%;--e-cor:#64A8FF"></i></span><small>S</small></div>
    <div class="e-hoje"><span style="--i:1;--e-h:90%"><i style="--e-p:60%;--e-cor:#E8A33D"></i><i style="--e-p:40%;--e-cor:#64A8FF"></i></span><small>T</small></div>
  </div>
  <div class="e-legenda-pq"><span><i style="--e-cor:#E8A33D"></i>Claude</span><span><i style="--e-cor:#64A8FF"></i>Gemini</span></div>
</div>
```

### Limite

Quanto já foi usado de um limite.

```html
<div class="e-limite"><span><b>Claude</b><small>8 mil de 20 mil</small><i><u style="--e-p:40%"></u></i></span></div>
```

### Nível e conquistas

Gamificação: nível, barra para o próximo e conquistas.

```html
<div class="e-nivel"><div><b>Nível 3</b><small>40% para o 4</small><i><u style="--e-p:40%"></u></i></div><em>7 dias</em></div>
<div class="e-conquistas"><span class="e-ok">Primeira entrega</span><span>Cem tarefas</span></div>
```

### Histórico que abre

Histórico do que o agente fez, um dia por vez, que abre no clique.

```html
<div class="e-historico">
  <div class="e-aberto"><button><i></i><small>Hoje</small><span>Resumo</span><em>2 min</em></button><section><div><p>Detalhe</p></div></section></div>
</div>
```

### Personalidade

Escolher o jeito de um agente, com uma frase de exemplo que muda.

```html
<div class="e-jeitos"><button class="e-on" data-exemplo="Frase">…</button></div>
<div class="e-exemplo"><small>Ela diria</small><p>Frase</p></div>
```

### A frase do agente

Resumir em uma frase o que o agente faz, com os pedaços editáveis destacados.

```html
<div class="e-frase"><small>O que ele faz</small>Todo dia às <button class="e-pedaco">08:00</button> ele…</div>
```

### Fala e conversa entre agentes

Frase com botão de ouvir em voz alta; conversa entre dois agentes.

```html
<span class="e-fala"><span>Frase</span><button aria-label="Ouvir">…</button></span>
<div class="e-papo"><div><span class="e-avatar">GE</span><b>Gemini</b> fez algo</div></div>
```

### Quem responde

Escolher qual agente (ou modelo) responde.

```html
<div class="e-membros"><button class="e-on"><span class="e-avatar">CL</span>Claude</button>…</div>
<div class="e-corrente">…</div>
```

### Enquanto você estava fora

Resumo do que aconteceu enquanto a pessoa não estava.

```html
<div class="e-chegada"><b>Título</b><small>frase</small>
  <div><button><span class="e-avatar">CL</span><span><b>Item</b><span>detalhe</span></span></button></div>
</div>
```

### Toast, fila e passos

Toast embaixo com ação; fila de mensagens esperando; passos em chips. Precisa do `eclipse-ui.js`.

```html
EclipseUI.toast("Salvo <b>agora</b>", "Mostrar", () => …);
<div class="e-fila"><span><em>Na fila</em><span>texto</span><button>×</button></span></div>
```

### Vazio e carregando

Vazio com sugestões clicáveis, e esqueleto enquanto carrega. Precisa do `eclipse-ui.js`.

```html
<div class="e-vazio"><eui-lua></eui-lua><b>Nada por aqui</b><p>frase</p><div><button>sugestão</button></div></div>
<div class="e-esqueleto"><i></i><i style="--e-w:70%"></i></div>
```

### Solte o arquivo

Área grande de soltar arquivos com ícone, título e frase.

Na vitrine: arraste um. Precisa do `eclipse-ui.js`.

```html
<div class="e-soltar"><svg>…</svg><b>Solte aqui</b><small>frase</small></div>
EclipseUI.soltar(area, aviso);
```

### Proposta, cores e travado

Proposta de mudança com diff para aceitar; escolher cor; algo travado atrás de um plano.

```html
<div class="e-proposta"><header><i>…</i>Título</header><pre class="e-diff">…</pre><div>…</div></div>
<div class="e-cores"><button class="e-on" style="--e-cor:#3DDC97"></button></div>
<div class="e-travado">…<span class="e-trava">Nível 4</span></div>
```

## Apps

Abas, buscar e rodapé (Bloco) · A Ayla no trecho · Calculadora · Miniatura, alfinete e nota (Prancheta) · Pílula da janela, abas e endereço (Vela) · Nova aba · Carrossel (Farol) · Cartão de mídia · Nota da Ayla, horas e faixa · Mês (Calendário) · Disco (Limpeza) · Código e árvore (Âncora) · Trilho de app · Busca com atalho · Quadro · Tabela · Data · Envio de arquivos · Caminho · Paleta de comandos · Atividade da equipe · Boas-vindas · Menu do botão direito · Divisor · Puxar para atualizar

### Abas, buscar e rodapé (Bloco)

Editor de texto: abas de documento (suja = não salvo), buscar e trocar, rodapé com Salvo.

```html
<div class="e-docs"><button class="e-on">notas.txt<i></i></button><button class="e-suja">rascunho<i></i></button></div>
<div class="e-buscar"><div><input class="e-campo"><span class="e-conta"></span></div></div>
<div class="e-rodape"><span>14 palavras</span><span class="e-salvo e-ok">Salvo</span></div>
```

### A Ayla no trecho

A IA sugere uma mudança num trecho selecionado, com o antes e o depois. Precisa do `eclipse-ui.js`.

```html
<span class="e-barra-ayla"><eui-lua></eui-lua><button>Arrumar</button></span>
<div class="e-sugestao"><p><del>foi</del> <ins>vai</ins></p></div>
```

### Calculadora

Calculadora que faz a conta de verdade.

Na vitrine: faz a conta.

```html
<div class="e-calc"><div class="e-visor">…</div><div class="e-teclas"><button>7</button>…<button class="e-op e-igual">=</button></div></div>
```

### Miniatura, alfinete e nota (Prancheta)

Miniatura de imagem com selo, alfinete num quadro e nota adesiva.

```html
<span class="e-miniatura"><img><span class="e-selo">A</span><span class="e-estrela"></span></span>
<span class="e-alfinete"><span>1</span></span>
<div class="e-nota"><span class="e-num">1</span><span>Comentário</span></div>
```

### Pílula da janela, abas e endereço (Vela)

Navegador: a pílula de fechar/minimizar, abas e a barra de endereço que carrega.

```html
<span class="e-janela-pilula"><button></button><button></button><button></button></span>
<button class="e-aba e-on"><span class="e-favicon"></span><span>Título</span><i class="e-som"></i><i class="e-x"></i></button>
<div class="e-endereco"><span><b>site</b>/caminho</span><i class="e-carga"></i></div>
```

### Nova aba

Página de nova aba: campo grande e atalhos de sites.

```html
<label class="e-campo-grande"><input><button>→</button></label>
<div class="e-atalhos-site"><a style="--e-cor:#f00"><i>Y</i><span>YouTube</span></a></div>
```

### Carrossel (Farol)

Destaques que passam sozinhos, com pontos.

```html
<div class="e-carrossel"><div class="e-slides"><article class="e-on">…</article><article>…</article></div></div>
```

### Cartão de mídia

Capa de vídeo ou episódio com quanto já foi visto.

Na vitrine: passe o mouse.

```html
<span class="e-midia" style="--e-fundo:url(capa.jpg)"><span class="e-visto" style="--e-p:62%"><i></i></span><span class="e-sobre"><b>Título</b>…</span></span>
```

### Nota da Ayla, horas e faixa

Uma frase da Ayla em destaque; previsão por hora; uma faixa de tempo num dia.

```html
<div class="e-nota-ayla">Frase da Ayla.</div>
<div class="e-horas"><div class="e-agora"><small>Agora</small>…<b>27°</b></div></div>
<div class="e-faixa" style="--e-de:30%;--e-ate:78%"><i></i></div>
```

### Mês (Calendário)

Mês de calendário com hoje e dias que têm algo.

```html
<div class="e-mes"><b>D</b>…<button class="e-hoje">12</button><button class="e-tem">14</button></div>
```

### Disco (Limpeza)

Quanto ocupa cada tipo de coisa num total (disco, orçamento).

```html
<div class="e-disco"><i style="--e-p:38;--e-cor:#3A6FE0"></i>…</div>
<div class="e-legenda"><span style="--e-cor:#3A6FE0">Apps</span></div>
```

### Código e árvore (Âncora)

Árvore de arquivos e código com linhas novas marcadas.

```html
<ul class="e-arvore"><li class="e-pasta">src</li><li style="--e-n:1" class="e-on">dock.rs</li></ul>
<pre class="e-codigo"><span><span class="k">fn</span> …</span><span class="e-nova">…</span></pre>
```

### Trilho de app

A navegação principal de um app com até 7 lugares. A marca do lugar atual é `e-on`; `e-ponto-novo` avisa que tem novidade.

Na vitrine: o menu do lado. Precisa do `eclipse-ui.js`.

```html
<nav class="e-trilho-app">
  <a class="e-logo"><eui-lua class="e-ayla"></eui-lua></a>
  <a class="e-on"><eui-icone nome="casa"></eui-icone></a>
  <span class="e-meio"></span><span class="e-avatar">MS</span>
</nav>
```

### Busca com atalho

O campo de procurar do topo de um app, com o atalho à mostra. Para filtrar uma lista pequena, use o Campo que sobe. Precisa do `eclipse-ui.js`.

```html
<label class="e-procurar"><eui-icone nome="busca" tamanho="15"></eui-icone>
  <input placeholder="Procurar"><kbd>Ctrl K</kbd></label>
```

### Quadro

Poucos dados em linhas e colunas, dentro de uma resposta ou de um cartão. Muitas linhas pedem a Lista.

Na vitrine: a tabela leve.

```html
<div class="e-quadro"><table>
  <thead><tr><th>Dia</th><th>Manhã</th></tr></thead>
  <tbody><tr><th>Seg</th><td>Cálculo</td></tr></tbody>
</table></div>
```

### Tabela

Listas com muitas linhas que a pessoa quer ordenar ou achar: clique no título da coluna ordena, o campo com `data-e-filtra` filtra e `data-por-pagina` divide em páginas. Para poucas linhas, use o Quadro.

Na vitrine: ordena, filtra e pagina.

```html
<div class="e-tabela" id="pedidos" data-por-pagina="4"><table>
  <thead><tr><th data-ordem>Cliente</th><th data-ordem="numero">Valor</th></tr></thead>
  <tbody>…</tbody>
</table></div>
<input data-e-filtra="#pedidos" placeholder="Filtrar">
```

### Data

Escolher um dia (prazo, viagem, entrega). Abre o mês, anda com as setas e avisa com o evento `escolheu`. Para ver o mês inteiro sempre aberto, use o Mês.

Na vitrine: o campo que abre o mês. Precisa do `eclipse-ui.js`.

```html
<eui-data valor="2026-12-20"></eui-data>
```

### Envio de arquivos

Mostrar cada arquivo subindo, com a barra, o tamanho e cancelar. `anda(0..1)`, `pronto()` ou `falha("motivo")`. Para soltar arquivos, junte com o Solte aqui.

Na vitrine: com andamento. Precisa do `eclipse-ui.js`.

```html
<div class="e-envio" id="envios"></div>
<script>const a = EclipseUI.envio(envios).adiciona(&#x27;foto.png&#x27;, 2.4e6);
a.anda(0.5); a.pronto();</script>
```

### Caminho

Páginas dentro de páginas, com três níveis ou mais. O último é onde você está e não é link.

Na vitrine: onde você está.

```html
<nav class="e-caminho" aria-label="Caminho">
  <a href="/">Início</a><a href="/projetos">Projetos</a>
  <span aria-current="page">Loja</span>
</nav>
```

### Paleta de comandos

Achar e fazer qualquer coisa sem tirar a mão do teclado. `EclipseUI.comandos(itens)` liga o Ctrl K; a busca com `data-e-comandos` abre a mesma paleta no clique.

Na vitrine: Ctrl K. Precisa do `eclipse-ui.js`.

```html
EclipseUI.comandos([{ nome: &#x27;Nova tarefa&#x27;, grupo: &#x27;Criar&#x27;, acao: () => {} }]);
<label class="e-procurar" data-e-comandos><input placeholder="Procurar"><kbd>Ctrl K</kbd></label>
```

### Atividade da equipe

O que as pessoas fizeram num projeto, do mais novo para o mais antigo. `e-novo` marca o que você ainda não viu. Para os passos de um agente, use o Trilho do agente.

Na vitrine: quem fez o quê.

```html
<ol class="e-acontecimentos">
  <li class="e-novo"><span class="e-avatar">MS</span><p><b>Marina</b> moveu <em>Carrinho</em></p><time>agora</time></li>
</ol>
```

### Boas-vindas

A primeira vez num app: 2 a 4 cartões com Pular, as bolinhas e Próximo (arrastar também passa). Avisa `terminou`.

Na vitrine: em passos.

```html
<div class="e-boas-vindas">
  <section><h3>Oi</h3><p>…</p></section>
  <section><h3>Passo 2</h3><p>…</p></section>
</div>
```

### Menu do botão direito

As ações de um item onde a pessoa clicou (arquivo, nota, linha). É o mesmo Menu; `data-e-menu-direito` diz qual abrir.

Na vitrine: clique com o direito.

```html
<div data-e-menu-direito="acoes">…</div>
<div class="e-menu" id="acoes" popover><button>Copiar</button></div>
```

### Divisor

Dois painéis lado a lado que a pessoa ajusta (editor e prévia, lista e detalhe). Setas também movem; dois cliques voltam ao meio. `e-vertical` empilha.

Na vitrine: arraste o meio.

```html
<div class="e-divisor">
  <div>…</div><div>…</div>
</div>
```

### Puxar para atualizar

Listas no celular que buscam coisa nova. Enquanto carrega, a Ayla gira no topo.

Na vitrine: arraste para baixo. Precisa do `eclipse-ui.js`.

```html
EclipseUI.puxa(lista, async () => { await recarregar(); });
```

## Dados e ícones

Barras · Rosca · Área · Ícones · Cronograma do dia · Mapa de calor · Medidor · Barras empilhadas · Funil · Ícones vivos · Contador · Antes e depois · Tendência

### Barras

Comparar poucos números lado a lado (dias, meses, pessoas). A maior ganha a cor sozinha; `destaque` escolhe outra. Mais de 12 barras, use Área.

Na vitrine: passe o mouse. Precisa do `eclipse-ui.js`.

```html
<eui-barras valores="2.5,3,1.5,4" rotulos="seg,ter,qua,qui" sufixo="h"></eui-barras>
```

### Rosca

Mostrar como um total se divide em até 5 partes, com o número no meio. Para uma parte só, use o Anel.

Na vitrine: o todo em partes. Precisa do `eclipse-ui.js`.

```html
<eui-rosca valores="41,22,13" total="100" rotulos="Arquivos,Notas,Gravações" texto="76%" legenda></eui-rosca>
```

### Área

A tendência de um número ao longo do tempo. Passe o mouse para ver cada ponto. `--e-cor` muda a cor.

Na vitrine: o caminho no tempo. Precisa do `eclipse-ui.js`.

```html
<eui-area valores="12,18,15,24,30" rotulos="seg,ter,qua,qui,sex" sufixo=" mil"></eui-area>
```

### Ícones

Os ícones da lib, no mesmo traço de tudo: `nome` escolhe (127 no total, em `EclipseUI.icones`), a cor vem do texto.

Na vitrine: traço fino. Precisa do `eclipse-ui.js`.

```html
<eui-icone nome="casa" tamanho="18"></eui-icone>
```

### Cronograma do dia

O dia em blocos de horário, com a linha vermelha do agora. Para a semana ou o mês, use o Mês.

Na vitrine: com a linha do agora.

```html
<div class="e-cronograma" data-de="8" data-ate="18">
  <div class="e-evento" data-ini="9:00" data-fim="10:30" style="--c:#3DDC97"><b>Foco</b><small>9:00–10:30</small></div>
</div>
```

### Mapa de calor

Mostrar constância: quanto foi feito em cada dia de meses ou do ano. Passe o mouse para ver o dia. Para poucos dias, use Barras.

Na vitrine: o ano em dias. Precisa do `eclipse-ui.js`.

```html
<eui-calor valores="0,2,5,1,0,3" sufixo=" tarefas"></eui-calor>
```

### Medidor

Um número só contra um limite (cota, disco, meta). A partir de `alerta` (0,9) fica vermelho. Para um andamento que termina, use o Anel.

Na vitrine: contra a meta. Precisa do `eclipse-ui.js`.

```html
<eui-medidor valor="0.72" rotulo="da cota"></eui-medidor>
```

### Barras empilhadas

Quando cada barra se divide em partes (horas por matéria, vendas por canal). Mais de 4 partes fica difícil de ler.

Na vitrine: as partes de cada dia. Precisa do `eclipse-ui.js`.

```html
<eui-barras valores="2|1,3|1" rotulos="seg,ter" series="Cálculo,Física"></eui-barras>
```

### Funil

Quantos passam de uma etapa para a próxima (visitas, cadastro, compra). Mostra a porcentagem de cada passagem.

Na vitrine: de uma etapa para a outra. Precisa do `eclipse-ui.js`.

```html
<eui-funil valores="1200,480,96" rotulos="Visitas,Cadastros,Compras"></eui-funil>
```

### Ícones vivos

`vivo`: o ícone se mexe ao passar o mouse nele ou no botão em volta (o sino balança, o coração bate, a lixeira abre, o certo se desenha). `cheio`: a versão preenchida, para o estado marcado.

Na vitrine: e cheios. Precisa do `eclipse-ui.js`.

```html
<button class="e-ic"><eui-icone nome="sino" vivo></eui-icone></button>
<eui-icone nome="coracao" cheio></eui-icone>
```

### Contador

Um número grande que importa, chegando ao valor quando aparece na tela. Mudar `valor` faz ele rolar de novo.

Na vitrine: o número que rola. Precisa do `eclipse-ui.js`.

```html
<eui-contador valor="12480" prefixo="R$ "></eui-contador>
```

### Antes e depois

Comparar duas versões da mesma imagem (foto editada, tema claro e escuro). A alavanca também anda pelo teclado.

Na vitrine: arraste a alavanca.

```html
<div class="e-antes-depois">
  <img src="antes.jpg" alt="Antes"><img src="depois.jpg" alt="Depois">
</div>
```

### Tendência

A direção de um número sem ocupar espaço, dentro de uma linha de texto ou de tabela. Verde quando sobe, vermelho quando desce.

Na vitrine: a linha pequena. Precisa do `eclipse-ui.js`.

```html
<eui-tendencia valores="3,5,4,8"></eui-tendencia>
```

## Vidro líquido

Lente · Abas de vidro · Interruptor e deslizante de vidro · Tema de vidro · Aviso de vidro · Tocando no vidro

### Lente

Um momento de encanto: uma lente de vidro que se arrasta (ou anda com as setas) e entorta o que passa por baixo. Fica melhor sobre algo colorido (`e-aurora`). Refração de verdade no Chrome; nos outros, vidro fosco.

Na vitrine: arraste.

```html
<div class="e-aurora" style="position:relative">
  …o seu conteúdo…
  <div class="e-lente"></div>
</div>
```

### Abas de vidro

Barra de navegação de app (3 a 5 destinos) flutuando sobre conteúdo: a gota de vidro desliza até a aba e estica no caminho. Setas trocam.

Na vitrine: clique.

```html
<nav class="e-abas-vidro">
  <button class="e-on"><svg>…</svg>Início</button>
  <button><svg>…</svg>Buscar</button>
</nav>
```

### Interruptor e deslizante de vidro

Controles de um painel rápido (Wi-Fi, volume, brilho) sobre fundo vivo: a bolinha é uma gota de vidro que aumenta o trilho embaixo.

```html
<label class="e-interruptor-vidro"><input type="checkbox"><b></b><i></i></label>
<label class="e-desliza-vidro"><input type="range"></label>
```

### Tema de vidro

O botão de claro e escuro que vale a pena mostrar (cabeçalho de site, Ajustes): a lente de vidro leva o sol até a lua passando por um eclipse. Com data-e-tema troca o tema da página no meio do caminho. Ponha sobre fundo vivo (e-noite) e mude o tamanho com font-size; e-mini para barra de site. Segurar a lente liga o automático pela hora.

Na vitrine: clique, arraste ou segure para o automático.

```html
<label class="e-tema-vidro" data-e-tema><input type="checkbox" aria-label="Modo escuro"></label>
```

### Aviso de vidro

Um aviso ou cartão que flutua sobre foto, vídeo ou fundo vivo. `e-liquido` em qualquer caixa vira vidro. Precisa do `eclipse-ui.js`.

```html
<div class="e-liquido" style="border-radius:22px;padding:14px 16px">
  <eui-lua humor="feliz"></eui-lua> Sua prova é amanhã às 8h.
</div>
```

### Tocando no vidro

Um mini player ou barra de controle que fica por cima do conteúdo, em vidro.

```html
<div class="e-liquido" style="border-radius:999px;padding:8px 10px">
  …capa, título, <span class="e-barras"><i></i><i></i><i></i><i></i></span>, botão…
</div>
```
