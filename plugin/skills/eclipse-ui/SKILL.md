---
name: eclipse-ui
description: Monta telas com a Eclipse UI, a biblioteca de componentes calmos do Lucas (CSS puro, prefixo e-, a lua da Ayla, sem build). Use quando o pedido falar em Eclipse UI, "com as peças da lib", "no estilo da Ilha/Ayla", ou pedir uma tela, protótipo, painel de agente ou chat de IA que deve usar essa lib. Traz as 94 peças com quando usar cada uma e o código, os tokens, a API do eclipse-ui.js e as regras de composição.
---

# Eclipse UI

Componentes calmos para interfaces escuras (e claras). Dois arquivos, sem framework e sem build:
`lib/eclipse-ui.css` (tudo) e `lib/eclipse-ui.js` (só o que se mexe: a lua, os elementos `eui-*` e a API `EclipseUI`).

## Como trabalhar

1. **Entenda a tela** em uma frase: quem usa, qual é a ação principal.
2. **Escolha as peças** em [pecas.md](pecas.md). Leia só a seção que importa (O básico, Ferramentas, Conversa com IA, Área de trabalho, Agentes, Apps) e copie o código mínimo de cada peça. Não invente classe: se não está no catálogo, não existe na lib.
3. **Copie a lib** para o projeto (os dois arquivos de `lib/`) e ligue:
   ```html
   <link rel="stylesheet" href="eclipse-ui.css">
   <script src="eclipse-ui.js"></script>
   ```
   O JS se liga sozinho às peças que estão na página quando ela carrega. Peça criada depois com JS precisa da função dela (`EclipseUI.seletor(el)`, `EclipseUI.abas(el)` etc.; está no código de cada peça).
4. **Monte o resto com os tokens**, nunca com cores soltas (tabela abaixo).
5. **Rode o conferidor:** `node confere.mjs sua-pagina.html` (na pasta desta skill). Ele aponta classe, função ou elemento que não existe na lib e mais de um destaque. Corrija até sair o ✓.
6. **Confira no navegador** antes de dizer que está pronto: console sem erro, o clique de verdade chega nos botões (`document.elementFromPoint` no centro de cada um), celular de 390px sem rolagem para o lado.

## Regras de composição (o gosto do Lucas)

- Português do Brasil em todo texto. Pouco texto, muito espaço.
- **Um destaque por tela.** Só uma `e-bt e-destaque`; o resto `e-sec`. `e-perigo` só para o que apaga.
- Sem emoji na interface. Ícones são SVG de traço 1.7 a 1.8, `stroke="currentColor"`, `fill="none"`, 15 a 18 px.
- Sem roxo como cor principal. O destaque padrão é o verde `--eui-destaque`.
- A Ayla é sempre a lua: `<eui-lua>` (bola branca, olhos "– –", estrela esmeralda). Nunca desenhe outro mascote nem use outra imagem para ela.
- Escuro é o padrão. Claro: `data-eui="claro"` num elemento vale para tudo dentro dele.
- Movimento calmo: use `--eui-curva` (entrar), `--eui-mola` (pular de leve), `--eui-sai` (sair). Nada pisca sem motivo. A lib já respeita `prefers-reduced-motion`.
- Diálogo só para o que não volta atrás. Para confirmar sem interromper: `EclipseUI.aviso` ou `EclipseUI.toast` com Desfazer. Para apagar sem diálogo: `e-segurar`.
- Estados não são opcionais: vazio (`e-vazio` com a lua dormindo), carregando (`e-esqueleto` ou a lua com `humor="pensa"`), erro (o botão com `data-e-estados` treme) e pronto (certinho).
- Botão só de ícone leva `data-e-dica="Nome"` (vira dica e nome para o leitor de tela).

## Tokens

| Token | Para quê |
| --- | --- |
| `--eui-fundo` | fundo da página |
| `--eui-janela` | cartões e janelas |
| `--eui-elevado`, `--eui-elevado-toque` | campos, botões neutros, hover |
| `--eui-tinta`, `--eui-tinta-2`, `--eui-tinta-3` | texto: principal, apoio, legenda (todos passam de 4,5:1) |
| `--eui-fio`, `--eui-toque` | linhas finas e o fundo do toque |
| `--eui-destaque`, `--eui-tinta-no-destaque` | a cor que chama e o texto em cima dela |
| `--eui-perigo`, `--eui-perigo-fundo` | vermelho de texto; fundo vermelho com texto branco |
| `--eui-certo` | o certinho de pronto |
| `--eui-fonte`, `--eui-fonte-titulo`, `--eui-mono` | as fontes |
| `--eui-canto-controle`, `--eui-canto-cartao`, `--eui-canto-janela` | cantos; `--eui-arredonda` multiplica todos (0 reto, 2 redondo) |
| `--eui-curva`, `--eui-mola`, `--eui-sai` | as três curvas de movimento |
| `--eui-tempo-toque`, `--eui-tempo-troca`, `--eui-tempo-entrada` | as três durações |

Para trocar o visual, mude os tokens no `:root` (ou num container), não as classes:
```css
:root { --eui-destaque: #64A8FF; --eui-arredonda: 1.3; }
```

## Estrutura de uma tela

```html
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="eclipse-ui.css">
<style>
  html { background: var(--eui-fundo); color: var(--eui-tinta); }
  body { margin: 0; font: 14px/1.5 var(--eui-fonte); }
</style>
</head>
<body>
  <main>…peças…</main>
  <script src="eclipse-ui.js"></script>
</body>
</html>
```

Superfícies: `e-janela` (janela com sombra) e `e-cartao` (cartão). Não ponha cartão dentro de cartão.
Texto: `e-titulo`, `e-rotulo` (rótulo pequeno em mono), `e-fraco` (apoio).

## A API do eclipse-ui.js

Elementos: `<eui-lua>`, `<eui-ascii>`, `<eui-anel>`, `<eui-digitos>`, `<eui-orbita>`, `<eui-onda>`, `<eui-gota>`, `<eui-tempo>`, `<eui-fluxo>`, `<eui-galaxia>`.

Funções mais usadas:
- `EclipseUI.aviso(texto, { acao, aoClicar, duracao })` e `EclipseUI.toast(html, botao, acao)`: confirmar algo.
- `EclipseUI.botao(el)` → `.carregar()`, `.pronto()`, `.falhar()`: botão com estados.
- `EclipseUI.andamento(el, 0.6)`: barra de progresso.
- `EclipseUI.comandos([{ nome, grupo, palavras, dica, acao }])`: busca com Ctrl K.
- `EclipseUI.tema(evento, 'claro')`: troca o tema abrindo em círculo.
- `EclipseUI.copia(texto)`: devolve `true` só quando copiou de verdade.
- `EclipseUI.coreografia(container ou lista, { de: 'baixo'|'cima'|'esquerda'|'direita'|'perto', passo: 45 })`: entradas em sequência, para quando algo aparece em grupo (cartões, resultados, uma tela nova). Use uma vez por momento, não em tudo.
- Revelar ao rolar: `data-e-revela="palavras|sobe|cortina|inclina|filhos"` nos elementos (a lib liga sozinha; para o que entrou depois, `EclipseUI.revela()`). `data-e-rola` escreve `--e-rola` (0 a 1) para efeitos presos à rolagem. Poucos por tela: títulos (palavras), imagens (cortina), listas (filhos).
- Vidro líquido: `e-liquido` em qualquer caixa sobre algo colorido (`e-aurora` é um fundo vivo pronto). Peças: `e-lente`, `e-abas-vidro`, `e-interruptor-vidro`, `e-desliza-vidro`, `e-tema-vidro` (claro e escuro: a lente fica dentro do trilho, o sol vira o eclipse da Ayla e depois lua; com `data-e-tema` a página troca a partir do botão: o tema novo nasce dentro da lente e se espalha em círculo conforme a posição dela, indo e voltando (View Transitions; sem elas, as cores trocam no meio); o trilho, a lente e o céu `e-noite` seguem a lente; arrasta, setas, segurar = automático pela hora; lembra a escolha em `localStorage` "eui-tema" e sincroniza abas; `e-mini` para barras; `data-e-ceu="lento"` faz o céu levar ~2 s para se espalhar, o padrão é andar junto com a lente). Dentro de `e-noite` a lente mostra o céu de trás ampliado em qualquer navegador. Com `class="e-luz-do-ceu"` num container, a sombra de `e-cartao`, `e-janela` e `e-sombra-viva` segue o sol do céu. Para não piscar o tema ao abrir, ponha no `<head>`: `<script>try{var t=localStorage.getItem("eui-tema");if(t==="claro"||t==="escuro")document.documentElement.dataset.eui=t}catch(e){}</script>`. Para trocar o tema sem o corte em círculo: `EclipseUI.tema(ev, qual, { suave: true })`. Refração de verdade só no Chrome; nos outros, vidro fosco. Vidro sobre fundo liso não aparece: precisa de cor atrás. O fundo da Ayla para o vidro é `e-noite`: o eclipse do céu é a própria Ayla (olhos "– –", coroa em fios, estrela esmeralda como anel de diamante; de dia, no claro, a lua branca). Não desenhe outro eclipse; `e-aurora` é a alternativa colorida. Numa barra presa no alto com texto passando por baixo, ponha `data-e-desfoque="16"` e um fundo meio opaco (`color-mix(in srgb, var(--eui-fundo) 50%, transparent)`), senão as letras de baixo brigam com as de cima.
- Link: `<a class="e-link">`.
- Vários avisos juntos: `e-pilha-avisos` (maço que abre no mouse; `EclipseUI.pilha(ul).poe({...})`). Progresso em passos com nome: `e-etapas`. Sino que recebe aviso: `EclipseUI.sino(bt, lista).chega(texto, quem)`. Gravando com onda viva: `.e-ondas` dentro de `.e-gravando`.
- Lista com certinho: `<ul class="e-checks"><li>Inclui</li><li class="e-nao">Não inclui</li></ul>`.
- Avatar grande (perfil): `e-avatar e-gd` (72px). Texto só para leitor de tela: `e-so-leitor`.
- Abas de vidro só com texto (sem svg): a altura baixa sozinha para 40px.
- `EclipseUI.atividade(ol).passo('Bash', 'testes')`: o trilho do agente.
- `EclipseUI.som.ligar(true)`: som nas peças (começa desligado; o tema de vidro sopra ao anoitecer e amanhecer).
- `class="e-dorme"` num container para as animações de dentro.

O resto (abas, seletor, kanban, gaveta, portal, dock…) está no código de cada peça em [pecas.md](pecas.md).

## O que a lib já faz sozinha (não escreva JS para isso)

- **Permissões** (`e-permissoes`): o contador do `header > small` ("2 de 3") e o `e-on` de cada linha se atualizam quando um interruptor muda.
- **Pergunta** (`e-pergunta`): no clique, a pergunta troca o texto por "Permitido. Ele continua." (`e-sim`) ou "Negado. Ele segue sem isso.". Para o seu texto, ponha `data-depois="…"` no botão. O evento `respondeu` dispara na `.e-pergunta`, com `detail` = `data-v` do botão (ou o texto dele). Ela já desenha a própria caixa: não ponha dentro de `e-cartao`.
- **Trilho** (`e-atividade`): cada `li` é `<span>ferramenta</span><i></i><p>texto</p>`; o `<i>` é o ponto da linha (vira a lua girando no `li.e-rodando`). `EclipseUI.atividade(ol)` devolve `passo(ferramenta, texto)` (fecha o anterior sozinho), `feito()`, `erro()` e `espera()`.
- **Tema**: `EclipseUI.tema(evento)` alterna; com `'claro'` ou `'escuro'` força. Grava `data-eui` no `<html>` e devolve o tema novo. Não guarda entre visitas: salve o retorno em `localStorage` e, ao abrir, grave direto `document.documentElement.dataset.eui = salvo` (sem animação). Botão de tema: `<button class="e-ic" data-e-tema data-e-dica="Claro ou escuro">` com um ícone de meia lua; o `data-e-tema` já liga o clique.
- **Ilha**: mudar o texto dentro de `.e-ilha` faz ela crescer ou encolher.
- **Menu e abas**: o teclado já funciona (menu abre com foco no primeiro item, setas, Home, End; abas trocam com as setas e só a escolhida entra no Tab).
- **Sino** (`e-sino` + `e-avisos-lista`): ligue com `EclipseUI.sino(botao, lista)`. A posição da lista é do seu CSS (ex.: `position:absolute` embaixo do botão).
- **Seletor**: dispara `escolheu` no `.e-seletor` com o texto do botão em `detail`.
- **Campo que sobe** (`e-flutua`): erro é `e-erro` no `label` (treme) e a mensagem vai no `<small>`; certo é `e-certo`. Para tremer de novo: tire a classe, `void label.offsetWidth`, ponha de novo.
- **Kanban**: `moveu` dispara na `section` de destino com a tarefa em `detail`; o contador do `header span` se atualiza sozinho. Tarefa criada depois: `EclipseUI.kanban(quadro).liga(tarefa)`. O teclado já vem pronto (Espaço pega, setas levam, Espaço solta, Esc desfaz, com aviso para o leitor de tela): não escreva outro.
- **Lua**: sem `sombra` (ou `sombra="1"`) é a lua cheia; `sombra="0"` é coberta. `olha` faz os olhos seguirem o mouse. `humor`: `pensa` (carregando), `feliz`, `dorme`.
- **Conversa**: a resposta com a lua é `<div class="e-ela e-com-lua"><eui-lua></eui-lua><span>texto</span></div>`; a sua é `<p class="e-eu">texto</p>`.
- **Gaveta** (`e-gaveta[id]` + `data-e-gaveta`): a lib já liga; não chame `EclipseUI.gaveta` de novo. Para fechar por código, tire `e-aberta`.
- **Escondido**: `hidden` vale em qualquer peça (a lib respeita), e seletor e abas se medem de novo quando aparecem.
- **Solte aqui**: `<div class="e-soltar">` simples acende sozinha ao arrastar e dispara `soltou`. A forma com `<b>` é o aviso que cobre uma área e precisa de `EclipseUI.soltar(area, aviso)`.

## Uma forma para cada coisa

- **Vazio**: `<div class="e-vazio"><eui-lua humor="dorme"></eui-lua><b>Nada por aqui</b><p>frase curta</p><div><button class="e-bt e-sec e-pq">Criar o primeiro</button></div></div>`. O `<b>`, o `<p>` e as sugestões são opcionais; a lua dormindo, não.
- **Layout da página**: a lib não tem grade. Arrume com CSS próprio usando os tokens: `display:grid; gap:20px` entre cartões, `max-width` de 880 a 1100px no conteúdo, 24px nas bordas no celular. Cartões do mesmo nível com a mesma altura de cabeçalho (`e-rotulo` em cima).

## Conferir no navegador

Sirva a pasta por http (por exemplo `npx --yes serve -l 5250 .` ou `python -m http.server`), não abra por `file://`: os testes de clique e alguns navegadores não deixam mexer em arquivo local.

Para o celular, use a emulação (`Emulation.setDeviceMetricsOverride` no protocolo de depuração, ou o modo de dispositivo do DevTools): o Chrome sem janela não desenha abaixo de uns 500px com `--window-size`.

Para começar de uma página inteira, veja os modelos em `modelos/` no projeto da lib (painel do agente, chat, projeto, meu dia, ajustes, entrar, produto, preços, perfil).

## Erros comuns

- Inventar classe (`e-button`, `e-card`): as certas são `e-bt`, `e-cartao`. Confira no catálogo.
- `e-flutua` sem `placeholder=" "`: o rótulo não sobe.
- Duas `e-destaque` na mesma tela.
- Cor fixa (`#1C1C1F`) no lugar do token: quebra o tema claro.
- Esquecer o `eclipse-ui.js` numa peça que diz "Precisa do `eclipse-ui.js`".
- Mostrar "Copiado" sem conferir o retorno de `EclipseUI.copia`.
