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

A lua é o eclipse: `sombra` vai de 0 (coberta) a 1 (cheia), então ela também serve de andamento.
`humor="pensa"` faz o eclipse passar sem parar (carregando); `humor="feliz"` fecha os olhos num sorriso.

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
