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
| Menu | `<button popovertarget="m">` + `<div class="e-menu" popover id="m"><button>…</button></div>` |
| Aviso | `EclipseUI.aviso("Salvo", { acao: "Desfazer", aoClicar })`: cai do alto, como uma ilha |
| Ilha | `<div class="e-ilha"><div class="e-curta">…</div><div class="e-aberta-dentro">…</div></div>`: cresce até o conteúdo no clique |
| Passos | `<ol class="e-passos"><li data-estado="feito">…</li><li data-estado="agora">…</li></ol>` |
| Vazio | `<div class="e-vazio"><eui-lua humor="dorme"></eui-lua>Nada por aqui ainda.</div>` |
| ASCII | `<eui-ascii forma="eclipse" vivo></eui-ascii>`: eclipse, lupa, engrenagem, onda, bússola, estrela; trocar a forma embaralha de uma para a outra |

A lua é o eclipse: `sombra` vai de 0 (coberta) a 1 (cheia), então ela também serve de andamento.
`humor="pensa"` faz o eclipse passar sem parar (carregando); `humor="feliz"` fecha os olhos num sorriso; `humor="dorme"` respira devagar.

## Do seu jeito

Tudo vem de variáveis. Troque no seu `:root` (ou só dentro de um container):

```css
:root { --eui-destaque: #64A8FF; --eui-canto-cartao: 18px; }
```

Tema claro: `data-eui="claro"` em qualquer elemento (vale para tudo dentro dele).

As classes começam com `e-` e nenhuma regra mexe em elementos soltos: a Eclipse UI convive com o CSS que você já tem.
Quem pede menos movimento no sistema recebe as peças paradas.

## Origem

Nasceu dentro da Ilha, um sistema que leva o jeito do Mac para o Windows. A lua é a Ayla, a assistente dela.

MIT · Lucas Sckenal
