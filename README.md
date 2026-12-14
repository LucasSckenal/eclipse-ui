# Eclipse UI

Componentes calmos para interfaces escuras (e claras).
CSS puro, mais um elemento para a lua. Sem framework, sem build.

## Usar

```html
<link rel="stylesheet" href="eclipse-ui.css">
<script src="eclipse-ui.js"></script>   <!-- só para a lua e o seletor -->
```

## As peças

| Peça | Como |
| --- | --- |
| Botão | `<button class="e-bt">` · `e-destaque` · `e-sec` · `e-perigo` · `e-pq` |
| Ícone | `<button class="e-ic">` · `e-on` |
| Dica | `data-e-dica="Cortar"` em qualquer elemento |
| Interruptor | `<label class="e-interruptor"><input type="checkbox"><i></i></label>` |
| Campo | `<input class="e-campo">` |
| Lista | `<button class="e-linha">Texto <span class="e-fim">hoje</span></button>` |
| Seletor | `<div class="e-seletor"><button class="e-on">Dia</button><button>Semana</button></div>` |
| Chip | `<button class="e-chip e-on">Tudo</button>` |
| Andamento | `<div class="e-andamento"><i></i></div>` + `EclipseUI.andamento(el, 0.6)` |
| Superfícies | `e-cartao` · `e-janela` |
| Texto | `e-titulo` · `e-rotulo` · `e-fraco` |
| A lua | `<eui-lua tamanho="48" sombra="0.5" humor="feliz"></eui-lua>` |
| Marcar e opção | `<label class="e-marca"><input type="checkbox"><i></i>Lembrar</label>` (radio também) |
| Deslizante | `<input type="range" class="e-deslizante">` |
| Selo e ponto | `<span class="e-selo e-destaque"><span class="e-ponto e-vivo"></span>Ao vivo</span>` |
| Esqueleto | `<span class="e-esqueleto" style="height:12px"></span>` |
| Diálogo | `<dialog class="e-dialogo">… <div class="e-acoes">…</div></dialog>` + `showModal()` |
| Menu | `<button popovertarget="m">` + `<div class="e-menu" popover id="m"><button>…</button></div>`: abre com o foco no primeiro item, setas, Home e End |
| Aviso | `EclipseUI.aviso("Salvo", { acao: "Desfazer", aoClicar })`: cai do alto, como uma ilha |
| Ilha | `<div class="e-ilha"><div class="e-curta">…</div><div class="e-aberta-dentro">…</div></div>`: cresce até o conteúdo no clique |
| Passos | `<ol class="e-passos"><li data-estado="feito">…</li><li data-estado="agora">…</li></ol>` |
| Vazio | `<div class="e-vazio"><eui-lua humor="dorme"></eui-lua>Nada por aqui ainda.</div>` |
| ASCII | `<eui-ascii forma="eclipse" vivo></eui-ascii>`: eclipse, lupa, engrenagem, onda, bússola, estrela; trocar a forma embaralha de uma para a outra |
| Abas | `<div class="e-abas"><button class="e-on">Tudo</button><button>Fotos</button></div>`: o traço desliza; setas trocam e só a aba escolhida entra no Tab |
| Acordeão | `<details class="e-acordeao"><summary>Pergunta</summary><p>Resposta</p></details>` |
| Avatar | `<span class="e-avatares"><span class="e-avatar">LS</span>…</span>` |
| Teclas | `<kbd class="e-tecla">Ctrl</kbd>` |
| Número | `<div class="e-numero"><button>−</button><input type="number"><button>+</button></div>` |
| Escolha | `<span class="e-escolha"><select>…</select></span>` |
| Anel | `<eui-anel valor="0.6" texto="60%"></eui-anel>` |
| Solte aqui | `<div class="e-soltar">Solte aqui</div>` + evento `soltou` (os arquivos). Com `<b>` dentro vira o aviso que cobre uma área: `EclipseUI.soltar(area, aviso)` |
| Gota | `<eui-gota><button>…</button><button>…</button></eui-gota>`: o + que pinga as ações, num filtro líquido |
| Tocando | `<div class="e-tocando">…<span class="e-barras"><i></i><i></i><i></i><i></i></span></div>` |
| Dígitos | `<eui-digitos valor="12:04"></eui-digitos>`: cada número rola até o novo |
| Órbita | `<eui-orbita valores="0.3,0.7,1"></eui-orbita>`: um anel por tarefa, a lua no meio |
| Onda | `<eui-onda barras="48" vivo></eui-onda>` (ou `valores="…"` para o desenho de um áudio) |

### Da Ilha

| Peça | Como |
| --- | --- |
| Brilho | `<span class="e-brilho">Pensando…</span>`: o texto de quem está pensando |
| Conversa | `<div class="e-conversa"><p class="e-eu">…</p><div class="e-ela e-com-lua"><eui-lua></eui-lua>…</div></div>` |
| Escrever | `<form class="e-escrever"><textarea rows="1"></textarea><button>↑</button></form>`: cresce com o texto |
| Plano | `<div class="e-plano"><header>Plano <span>1 de 3</span></header><ol class="e-passos">…</ol></div>` |
| Busca | `<div class="e-busca e-janela"><label><input></label><div class="e-resultados"><button>…</button></div></div>`: filtra, ↑ ↓ e Enter |
| Trilho | `<nav class="e-trilho"><button class="e-on" data-e-nome="Início">…</button></nav>`: o nome aparece ao lado |
| Vidro | `<div class="e-barra e-vidro">…</div>`: a barra flutuante de vidro |
| Gravar | `<button class="e-gravar"></button>` e `<span class="e-gravando">0:12<button></button></span>` |
| Linha do tempo | `<eui-tempo pedacos="0,6;9,14;16,22"></eui-tempo>`: arraste a agulha; eventos `mudou` e `escolheu` |
| Atalhos | `<ul class="e-atalhos"><li><span>ícone</span>Girar<kbd class="e-tecla">G</kbd></li></ul>` |
| Camada | `<button class="e-camada e-on"><i style="--e-p:.6"></i>Linha<span class="e-olho"></span></button>` |
| Novidade | `<div class="e-novidade" style="--e-cor:#3A6FE0"><span class="e-icone">…</span><span><b>Título</b><span>Frase</span></span></div>` |
| Alça | `<button class="e-alca"></button>`: a pílula de cima das janelas |

### A segunda camada

As peças comuns têm vida própria, sem nada a mais para escrever:

- **Botão:** brilho em cima, sombra embaixo, a luz que segue o mouse e a seta que anda. Com `data-e-estados` ganha `EclipseUI.botao(el)`: `.carregar()` (um eclipse gira no lugar do texto), `.pronto()` (o certinho se desenha) e `.falhar()` (treme).
- **Campo que sobe:** `<label class="e-flutua"><input placeholder=" "><span>E-mail</span><small>…</small></label>`, com `.e-erro` (treme) e `.e-certo`.
- **Seletor e abas:** a pílula estica até o novo antes de assentar.
- **Realce que desliza:** `data-e-deslize` numa lista; menus, resultados e avisos já vêm com ele.
- **Marcar, chip e interruptor:** o certinho se desenha e a caixa estala.
- **Deslizante:** `<label class="e-desliza"><span class="e-bolha"></span><input type="range" class="e-deslizante" data-sufixo="%"></label>` mostra o valor.
- **Aviso:** a barra do tempo, que pausa com o mouse em cima; arrastar para o lado tira.
- **Andamento:** `.e-sem-fim` para quando não se sabe quanto falta.
- **Avatar:** `data-estado="on|ocupado"`, e o grupo abre no toque.
- **Cartão:** `.e-luz` faz a luz do mouse passar por ele.

### Do Eclipse

| Peça | Como |
| --- | --- |
| Conversa na lista | `<button class="e-conversa-item e-viva e-nova">` com `e-avatares`, `.e-tx` (b + span) e `small` |
| Agente ao vivo | `<div class="e-agente e-esperando|e-feito"><i></i><span>tarefa</span><small>0:42</small></div>` |
| Pronto para ver | `.e-pronto` com botões `data-e="aceitar|ajustar|descartar"` e `.e-ajuste` (eventos `aceitou`, `ajustou`, `descartou`) |
| Pedido com faísca | `<label class="e-pedido"><span class="e-faisca"></span><input><button>↑</button></label>` |
| Opções em cartão | `<div class="e-opcoes"><button class="e-on"><b>…</b><span>…</span></button></div>` |
| Lua de etapa | `<i class="e-etapa e-trabalhando|e-feito|e-erro"></i>` |
| Mapa de fluxo | `<eui-fluxo><div class="e-colunas"><div class="e-coluna"><div class="e-no e-feito">…</div></div>…</div></eui-fluxo>`: as curvas e a gota se desenham sozinhas |
| Métrica | `<div class="e-metrica"><span>rótulo</span><b>12,4<small>mil</small></b><svg>…</svg></div>` |
| Mudanças, diff, commit | `.e-mudancas` + `.e-arquivo`, `<pre class="e-diff"><span class="e-add">…</span><span class="e-rem">…</span></pre>`, `.e-commit` |
| Trilha na margem | `<ol class="e-trilha"><li class="e-feito">…</li><li class="e-agora">…</li></ol>` |
| Artefato e anexos | `<button class="e-artefato"><i></i>…</button>`, `<span class="e-anexo">print.png<button>×</button></span>` |
| Segurar para apagar | `<button class="e-segurar">`: evento `segurou` |
| Sino e avisos | `<button class="e-ic e-sino">…<span class="e-conta">2</span></button>` + `.e-avisos-lista` (`EclipseUI.sino(b, lista)`) |
| Integração | `<div class="e-integracao" style="--e-cor:#4285F4">…<i class="e-bom|e-atencao|e-ruim"></i></div>` |
| Pilha de avisos | `<ul class="e-pilha-avisos"><li><eui-lua></eui-lua><span><b>Título</b>Texto</span><small>agora</small><button data-e-tira aria-label="Tirar"></button></li></ul>`: um maço que abre com o mouse; `EclipseUI.pilha(ul).poe({ titulo, texto })` |
| Etapas | `<ol class="e-etapas"><li class="e-feito"><i class="e-etapa e-feito"></i>Ler</li><li class="e-agora">…</li></ol>`: a linha enche até a etapa de agora |
| Selo | `e-selo e-novo` (brilho que passa), `<span class="e-selo">Tarefas <b>3</b></span>` (número), selo com `e-avatar` dentro |
| Gravando com onda | `<span class="e-gravando"><span>0:12</span><span class="e-ondas"><i></i>…</span><button aria-label="Parar"></button></span>` |
| Envios | `<ul class="e-envios"><li><svg/><span><b>nome<small>2 MB</small></b><i><u style="--e-p:40%"></u></i></span></li></ul>`: o que caiu na área de soltar; `e-feito` quando acaba |
| Limite com número | `<div class="e-limite e-quase">…<em>86%</em></div>` (`e-quase` âmbar, `e-cheio` vermelho; a barra enche ao chegar) |
| Tecla apertada | `<kbd class="e-tecla e-aperta">`; numa lista `e-atalhos`, `li.e-on` acende a linha |
| Acordeão com ícone | `<summary><svg/>Pergunta</summary>` |
| Dica presa | `class="e-dica-on"` num elemento com `data-e-dica` mostra a dica sem o mouse |
| Sino que recebe | `EclipseUI.sino(bt, lista).chega('Texto', 'Quem · agora')`: toca, sobe o número e põe o aviso no topo |
| Kanban | `.e-kanban > section > header + .e-cartoes > .e-tarefa` (arrastar, evento `moveu`; pelo teclado, Espaço pega, as setas levam, Espaço solta e Esc desfaz) |
| Gaveta | `<aside class="e-gaveta" id="g">` + `<button data-e-gaveta="g">` |
| Seletor 2D | `<div class="e-seletor2d">`: evento `mudou` com `{x, y}` |
| Ao vivo, fio, digitando, girando | `.e-ao-vivo` (`.e-calma`), `.e-fio`, `.e-digitando` (3 `<i>`), `.e-girando` |
| Ações da mensagem, ir ao fim | `.e-com-acoes > .e-acoes-msg`, `.e-ir-fim` (`EclipseUI.irFim(rola, bt)`) |

### O agente

| Peça | Como |
| --- | --- |
| Trilho de atividade | `<ol class="e-atividade">` com `li` (`span` ferramenta, `i`, `p`); `.e-rodando` põe a lua girando. `EclipseUI.atividade(ol).passo("Bash", "testes")` |
| O que ele pode fazer | `.e-permissoes > header (b + small) + .e-grade-perm > .e-perm` (ícone, texto, interruptor); o contador "1 de 10" rola sozinho |
| Hora e dias | `<button class="e-hora" data-valor="09:00">` (roda, setas ou arrastar) e `.e-dias > button.e-on`; `.e-dobra.e-aberta` para mostrar |
| Pergunta do agente | `.e-pergunta > p + div > button.e-sim` (evento `respondeu`) |
| Rotina | `.e-rotina > li[style="--e-n:1;--e-cor:…"] > i + span (small + b)` e o `.e-selo.e-ligada` |
| Linha do tempo | `.e-gantt > div > span + p[style="--e-de;--e-ate;--e-cor"] > i + em`, `.e-trabalhando`, `.e-agora[style="--e-t:.6"]` |
| Uso por dia | `.e-uso-tot`, `.e-pilhas > div > span[style="--e-h"] > i[style="--e-p;--e-cor"]` e `.e-legenda-pq` |
| Limite | `.e-limite > span > b + small + i > u[style="--e-p:40%"]` (`.e-cheio`) |
| Nível e conquistas | `.e-nivel` (barra `u`, selo `em`) e `.e-conquistas > span.e-ok` |
| Histórico | `.e-historico > div > button + section > div > p` (abre um por vez) |
| Personalidade | `.e-jeitos > button[data-exemplo]` + `.e-exemplo > small + p` |
| Frase do agente | `.e-frase` com `button.e-pedaco` (`.e-mudou` pisca) |
| Fala e conversa | `.e-fala` (o botão lê em voz alta), `.e-papo > div` |
| Quem responde | `.e-membros > button.e-on` e `.e-corrente` |
| Enquanto você estava fora | `.e-chegada` |
| Toast, fila, passos | `EclipseUI.toast(html, botão, ação)`, `.e-fila`, `.e-passos-chip` |
| Vazio e carregando | `.e-vazio`, `.e-esqueleto > i` |
| Solte aqui | `.e-soltar` + `EclipseUI.soltar(area, aviso)` |
| Proposta, cores, travado | `.e-proposta`, `.e-cores > button[style="--e-cor"]`, `.e-travado > … + .e-trava` |

### Da Ilha, ao vivo

| Peça | Como |
| --- | --- |
| Dock | `.e-dock > button[data-nome][style="--e-fundo:…"]`: cresce perto do mouse, pula ao abrir, ganha o ponto |
| Aura | `.e-aura[data-estado="ouvindo|pensando|falando"]`: a borda acende e gira na cor do estado |
| Centro de Controle | `.e-centro` com `.e-bloco`, `.e-redondo`, `.e-barra-cc` (arrastar; `.e-larga` deitada) |
| Portal | `.e-portal` + `EclipseUI.portal(coisa, de, para)` |
| Camadas em 3D | `.e-camadas3d > div > i[style="--i;--e-fundo"] > b`: separam no toque |
| Galáxia | `<eui-galaxia nomes="…" quantas="46">`: para sozinha fora da tela |
| Alt+Tab | `.e-alttab > button > span` (setas, Tab ou mouse) |
| Bolha do timer | `<button class="e-bolha-tempo" data-segundos="300">` |

### Dos apps

| Peça | Como |
| --- | --- |
| Abas de documento | `<div class="e-docs"><button class="e-on">notas.txt<i></i></button><button class="e-suja">…</button></div>` |
| Buscar e trocar | `.e-buscar` + `EclipseUI.buscar(barra, alvo)`: marca `.e-achado` e anda com Enter |
| A Ayla no trecho | `.e-barra-ayla` e `.e-sugestao` (com `del` e `ins`) |
| Rodapé | `<div class="e-rodape">…<span class="e-salvo e-ok">Salvo</span></div>` |
| Calculadora | `.e-calc > .e-visor + .e-teclas`: faz a conta de verdade |
| Miniatura, alfinete, nota | `.e-miniatura` (`.e-esperando`), `.e-alfinete`, `.e-nota` |
| Pílula da janela | `<span class="e-janela-pilula"><button></button><button></button><button></button></span>` |
| Aba do navegador | `<button class="e-aba e-on"><span class="e-favicon"></span><span>…</span><i class="e-som"></i><i class="e-x"></i></button>` |
| Endereço | `<div class="e-endereco">…<i class="e-carga"></i></div>` (`EclipseUI.andamento(carga, .6)`) |
| Nova aba | `.e-campo-grande` e `.e-atalhos-site` |
| Carrossel | `.e-carrossel > .e-slides > article.e-on` (pontos e avanço sozinhos) |
| Cartão de mídia | `.e-midia` com `.e-visto` e `.e-sobre` |
| Nota da Ayla | `<div class="e-nota-ayla">…</div>` |
| Horas e faixa | `.e-horas > div.e-agora`, `<div class="e-faixa" style="--e-de:30%;--e-ate:78%"><i></i></div>` |
| Mês | `.e-mes` com `b` (dias) e `button.e-hoje / e-tem / e-fora` |
| Disco | `.e-disco > i[style="--e-p:38;--e-cor:…"]` + `.e-legenda` |
| Código e árvore | `<pre class="e-codigo"><span>…</span><span class="e-nova">…</span></pre>`, `<ul class="e-arvore"><li class="e-pasta">…</li></ul>` |

A lua é o eclipse: `sombra` vai de 0 (coberta) a 1 (cheia), então ela também serve de andamento.
`humor="pensa"` faz o eclipse passar sem parar (carregando); `humor="feliz"` fecha os olhos num sorriso; `humor="dorme"` respira devagar.

### Vidro líquido

Vidro que entorta o que está atrás na borda, como uma lente. No Chrome a refração é de verdade (um mapa SVG no `backdrop-filter`); nos outros navegadores fica o vidro fosco com o brilho.

| Peça | Como |
| --- | --- |
| Vidro em qualquer caixa | `<div class="e-liquido">` (ou `EclipseUI.liquido(el, { borda, forca, desfoque })`). Sem JS: `data-e-borda`, `data-e-forca` e `data-e-desfoque` (em px; suba para 10 a 18 numa barra com texto passando por baixo) |
| Céu da lua | `<div class="e-noite">`: estrelas e o eclipse, que é a Ayla (a lua com os olhos "– –", a coroa em fios e a estrela esmeralda como anel de diamante; no claro, a lua branca de dia); `--e-lua-x` e `--e-lua-y` mudam o lugar do eclipse. É o fundo da Ayla para o vidro |
| Fundo vivo | `<div class="e-aurora">`: manchas de cor que se mexem devagar, para o vidro ter o que entortar |
| Lente | `<div class="e-lente">` dentro de algo com `position:relative`: arraste ou use as setas |
| Abas de vidro | `<nav class="e-abas-vidro"><button class="e-on"><svg/>Início</button>…</nav>`: a gota desliza e estica |
| Interruptor de vidro | `<label class="e-interruptor-vidro"><input type="checkbox"><b></b><i></i></label>` |
| Deslizante de vidro | `<label class="e-desliza-vidro"><input type="range"></label>` |

A página [vidro.html](vidro.html) mostra a lente sobre fotos (ou uma foto sua, que não sai do computador), com os ajustes ao vivo e o código para copiar.

## O site (GitHub Pages)

Tudo pronto para publicar, nada publicado ainda. O workflow `.github/workflows/pages.yml` roda `node site.mjs`, que monta `_site/` só com o que o site usa (as páginas, a lib, os modelos, os vídeos das peças, o favicon da lua e a imagem de compartilhamento, cerca de 5 MB) e publica no Pages a cada push.

Para pôr no ar:

1. Crie um repositório público `eclipse-ui` no GitHub.
2. Ligue e mande: `git remote add origin https://github.com/SEU-USUARIO/eclipse-ui.git` e `git push -u origin master`.
3. No repositório: Settings > Pages > Source: GitHub Actions.
4. Em Actions, o "Site" roda; o endereço fica `https://SEU-USUARIO.github.io/eclipse-ui/`.

Para ver como vai ficar antes: `node site.mjs` e sirva a pasta `_site` (um servidor simples, como `python -m http.server`).

## Pela CDN, sem baixar nada

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@lucas.sckenal/eclipse-ui@0.14/eclipse-ui.css">
<script src="https://cdn.jsdelivr.net/npm/@lucas.sckenal/eclipse-ui@0.14/eclipse-ui.js"></script>
```

## Com npm e TypeScript

O pacote está no npm:

```bash
npm install @lucas.sckenal/eclipse-ui
```

```js
import '@lucas.sckenal/eclipse-ui'; // liga as peças sozinho
import '@lucas.sckenal/eclipse-ui/eclipse-ui.css';
```

Os tipos (`eclipse-ui.d.ts`) cobrem o `EclipseUI` global, os elementos `eui-*` e os eventos (`moveu`, `escolheu`, `segurou`…). Em TypeScript: `import type { EclipseUI } from '@lucas.sckenal/eclipse-ui'`.

## Com React

A pasta `react/` tem o pacote `eclipse-ui-react`: componentes por cima da lib (o mesmo HTML e as mesmas classes), prontos para Vite e Next.js (`'use client'`, nada roda no servidor). Veja `react/README.md`; o exemplo em `react/exemplo/` é o Painel do agente feito em React.

## Vídeos das peças

Cada peça tem um vídeo curto (6 s, sem som) em `video/pecas/<nome>.mp4`, e a página da peça na vitrine tem Baixar o vídeo. Para gravar de novo: sirva a pasta (`npx serve -l 5250 .`) e rode `node video/pecas.mjs` (ou `node video/pecas.mjs botao seletor` para só algumas). Precisa do Chrome e do ffmpeg.

## Modelos

Páginas inteiras em `modelos/`: Painel do agente, Chat com IA, Projeto, Meu dia, Ajustes, Entrar, Produto, Preços e Perfil. Copie uma (ou use Copiar a página na vitrine), ponha `eclipse-ui.css` e `eclipse-ui.js` na mesma pasta e troque `../eclipse-ui` por `eclipse-ui`.

## Para montar o seu app

| Peça | Como usar |
| --- | --- |
| Comandos (Ctrl K) | `EclipseUI.comandos([{ nome, grupo, palavras, dica, acao }])` abre a busca com Ctrl K (⌘K no Mac); ↑ ↓ e Enter |
| Índice | `<nav class="e-indice"><a href="#secao">Nome</a>…</nav>`: a marca anda até a seção que está na tela |
| Tema em círculo | `<button data-e-tema>` ou `EclipseUI.tema(evento, 'claro')`: o tema novo abre em círculo de onde foi o clique |
| Código colorido | `pre.innerHTML = EclipseUI.colore(texto)` num `<pre class="e-codigo">` (HTML, CSS e JS) |
| A lua olha | `<eui-lua olha>`: os olhos seguem o mouse |
| A ilha se mede | mudar o texto dentro de `.e-ilha` já faz ela crescer ou encolher |
| Som | `EclipseUI.som.ligar(true)`: as peças fazem som (clique, certinho, erro, aviso), feito na hora pelo navegador. Começa desligado |
| Copiar | `await EclipseUI.copia(texto)`: devolve `true` só quando copiou de verdade (tem plano B para http e permissão negada) |
| Coreografia | `EclipseUI.coreografia(container, { de: 'baixo', passo: 45 })`: os filhos entram um depois do outro (de baixo, de cima, dos lados ou de perto). Parado para quem pede menos movimento |
| Revelar ao rolar | `data-e-revela="palavras|sobe|cortina|inclina|filhos"` (com `data-e-revela-sempre` repete) e `data-e-rola`, que dá `--e-rola` de 0 a 1 para efeitos presos à rolagem. `EclipseUI.revela()` liga o que entrou depois |
| Link | `<a class="e-link">` (ou `<button class="e-link">`) |
| Dormir | `class="e-dorme"` num container: o que está dentro para de se mexer (animações, ondas, ASCII, galáxia) |
| Testes | abra `testes.html`: ela monta a vitrine escondida e confere cada peça sozinha |

## Para agentes

A pasta `skill/eclipse-ui` é uma skill: ensina um agente (o Claude, por exemplo) a montar telas só com as peças da lib.
Traz o `SKILL.md` (regras e tokens), o `pecas.md` (as 136 peças: quando usar e o código), a lib em `lib/` e o
`confere.mjs`, que aponta classe ou função que não existe (`node confere.mjs pagina.html`).

Depois de mudar a vitrine ou a lib, gere de novo: `node skill/gerar.mjs`. O "quando usar" de cada peça mora em `skill/quando.json`.
Para instalar no Claude Code, escolha um jeito:

```sh
# como plugin, de dentro do Claude Code
/plugin install eclipse-ui --marketplace LucasSckenal/eclipse-ui

# pelo terminal, direto do GitHub (não precisa de conta no npm)
npx github:LucasSckenal/eclipse-ui skill            # em ~/.claude/skills (todos os projetos)
npx github:LucasSckenal/eclipse-ui skill --projeto  # só neste projeto
```

Ou baixe `eclipse-ui-skill.zip` (no site, em Começar › Com o Claude) e descompacte em `~/.claude/skills/`, ou copie `skill/eclipse-ui` para lá; depois disso o `gerar.mjs` atualiza a cópia instalada sozinho.

## Do seu jeito

Tudo vem de variáveis. Troque no seu `:root` (ou só dentro de um container):

```css
:root { --eui-destaque: #64A8FF; --eui-arredonda: 1.4; }
```

`--eui-arredonda` multiplica todos os cantos de uma vez (0 deixa tudo reto, 2 deixa tudo redondo).
O estúdio da vitrine monta esse bloco para você copiar.

Tema claro: `data-eui="claro"` em qualquer elemento (vale para tudo dentro dele).

As classes começam com `e-` e nenhuma regra mexe em elementos soltos: a Eclipse UI convive com o CSS que você já tem.
Quem pede menos movimento no sistema recebe as peças paradas.

## Origem

Nasceu dentro da Ilha, um sistema que leva o jeito do Mac para o Windows. A lua é a Ayla, a assistente dela.

MIT · Lucas Sckenal
