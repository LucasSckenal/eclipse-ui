# eclipse-ui-react

Os componentes da [Eclipse UI](../README.md) para React. Ficam por cima da lib: cada componente desenha o mesmo HTML e as mesmas classes `e-*` da peça e liga o comportamento com a função do `EclipseUI`. A lib só carrega no navegador, num `import('eclipse-ui')` dentro do efeito. Pede React 18 ou mais novo (testado no 19).

## Instalar (quando for publicado)

```sh
npm install @lucas.sckenal/eclipse-ui-react @lucas.sckenal/eclipse-ui
```

Por enquanto, use local: `"@lucas.sckenal/eclipse-ui-react": "file:caminho/eclipse-ui/react"` e `"@lucas.sckenal/eclipse-ui": "file:caminho/eclipse-ui"`.

O CSS é da lib. Importe uma vez no app:

```ts
import '@lucas.sckenal/eclipse-ui/eclipse-ui.css';
```

## Com Vite

```tsx
import { createRoot } from 'react-dom/client';
import { EclipseProvider, Botao, aviso } from '@lucas.sckenal/eclipse-ui-react';
import '@lucas.sckenal/eclipse-ui/eclipse-ui.css';

createRoot(document.getElementById('raiz')!).render(
  <EclipseProvider tema="escuro">
    <Botao destaque onClick={() => aviso('Salvo')}>Salvar</Botao>
  </EclipseProvider>,
);
```

Com o pacote ligado por `file:`, ponha `resolve: { dedupe: ['react', 'react-dom'] }` no `vite.config.ts` para o app ter um React só.

## Com Next.js

Todo arquivo do pacote começa com `'use client'`, e nada mexe em `window` no import. Dá para usar os componentes direto num Server Component: eles viram componentes do cliente. Para o tema chegar certo já do servidor, ponha o `data-eui` no `<html>`:

```tsx
// app/layout.tsx
import '@lucas.sckenal/eclipse-ui/eclipse-ui.css';
import type { ReactNode } from 'react';
import { EclipseProvider } from '@lucas.sckenal/eclipse-ui-react';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-eui="escuro">
      <body><EclipseProvider tema="escuro">{children}</EclipseProvider></body>
    </html>
  );
}
```

Quem usa `ref`, `useTema` ou `onEscolheu` precisa estar num arquivo com `'use client'`.

## Componentes

Todos repassam `className`, `style` e as props de HTML. Os eventos da lib viram props `on…`.

| Componente | Props |
|---|---|
| `EclipseProvider` | `tema` (`escuro` ou `claro`), `onTema`. `useTema()` devolve `{ tema, trocar(evento?, qual?) }`: a troca abre em círculo de onde foi o clique. |
| `Botao` | `destaque`, `sec`, `perigo`, `pq`, `estados`. Com `estados`, o `ref` ganha `carregar()`, `pronto(ms?)`, `falhar()`, `voltar()` e `el`. |
| `Campo` | `rotulo`, `mensagem`, `erro` (true ou o texto; treme a cada erro novo), `certo`. As props de HTML vão para o `<input>`. |
| `Seletor` | `opcoes`, `valor` ou `padrao`, `onEscolheu(valor, indice)`. |
| `Abas` | `abas`, `valor` ou `padrao`, `onEscolheu(valor, indice)`. |
| `Interruptor` | `rotulo` (aria-label) e as props do `<input type="checkbox">` (`checked`, `defaultChecked`, `onChange`). |
| `aviso(texto, { acao, aoClicar, duracao })` | Função. Devolve uma promessa com a função que tira o aviso. Também tem `toast(html, botao?, acao?, ms?)`. |
| `Dialogo` | `aberto`, `onFechar` (Esc). |
| `Menu` | `rotulo` (o botão), `itens` (`{ rotulo, icone, atalho, perigo, desativado, aoClicar }` ou `'separador'`), `classeBotao`, `rotuloAria`. |
| `Kanban` | `colunas` (`{ id, titulo, tarefas: [{ id, conteudo }] }`), `onMoveu({ tarefa, de, para, indice, colunas })`, `onMudou(colunas)`. Arrastar, toque longo, ou Espaço e setas. |
| `PilhaAvisos` | `avisos` (`{ id, titulo, texto, quando, icone }`, o primeiro por cima), `onTirou(id)`. |
| `Etapas` | `etapas` (os nomes), `atual` (índice), `erro`. |
| `Lente` | Vai dentro de um pai com `position: relative`; a posição inicial vem do `style`. |
| `AbasVidro` | `abas` (`{ rotulo, icone }`), `valor` ou `padrao`, `onEscolheu(valor, indice)`. |
| `Vidro` | `como` (div, header, nav…), `borda`, `forca`, `desfoque`. |
| `Lua` | `tamanho`, `sombra` (0 a 1), `humor` (`pensa`, `feliz`, `dorme`), `olha`. |
| `Digitos` | `valor`. |
| `Atividade` | `passos` do começo (`{ ferramenta, texto, estado, codigo }`), `max`. O `ref` dá `passo(ferramenta, texto)`, `feito()`, `erro()`, `espera()`. |
| `Pergunta` | `texto`, `detalhe`, `negar`, `permitir`, `depoisNegar`, `depoisPermitir`, `onRespondeu('negou' \| 'permitiu')`. |
| `Permissoes` | `titulo`, `itens` (`{ id, nome, icone, ligada }`), `onMudou(id, ligada, ligadas)`. |
| `Historico` | `itens` (`{ quando, titulo, duracao, detalhe, erro }`), `aberto` (índice). |

`carregarEclipse()` devolve a promessa com o objeto `EclipseUI`, para as funções que ainda não têm componente.

## O que é bom saber

- A lib liga cada peça uma vez. Trocar a lista de `opcoes`, `abas` ou `colunas` monta a peça de novo.
- `Atividade`, `Pergunta` e o contador das `Permissoes` mudam o próprio HTML pela lib. Por isso as props deles valem só no começo, e depois quem manda é o `ref` ou a lib.
- No `Kanban`, a lib move o cartão no DOM. O componente lê a ordem nova, devolve o DOM ao que o React desenhou e atualiza o estado. Sem `onMudou` ele guarda a ordem sozinho.

## Exemplo

`exemplo/` é o modelo `painel-do-agente.html` passado para React, mais um kanban:

```sh
cd exemplo && npm install && npm run build && npx serve dist
```

## Gerar

```sh
npm install && npm run build   # dist/ com ESM e .d.ts
```

## Gráficos, ícones e tempo (0.13)

```tsx
import { Icone, Barras, Rosca, Area, Calor, Medidor, Funil, Data, Cronograma } from '@lucas.sckenal/eclipse-ui-react';

<Icone nome="sino" vivo />
<Barras valores={[2.5, 3, 1.5, 4]} rotulos={['seg', 'ter', 'qua', 'qui']} sufixo="h" />
<Barras valores={[[2, 1], [3, 1]]} series={['Cálculo', 'Física']} />   {/* empilhadas */}
<Rosca valores={[41, 22, 13]} total={100} texto="76%" legenda />
<Area valores={[12, 18, 15, 24]} rotulos={['seg', 'ter', 'qua', 'qui']} />
<Medidor valor={0.72} rotulo="da cota" />
<Funil valores={[1200, 480, 96]} rotulos={['Visitas', 'Cadastros', 'Compras']} />
<Data valor="2026-12-20" onEscolheu={d => console.log(d)} />
<Cronograma eventos={[{ ini: '9:00', fim: '10:30', titulo: 'Foco', cor: '#3DDC97' }]} />
```

## Formulários e a cara da Eclipse (0.14)

```tsx
import { Avaliacao, Contador, Tendencia, Carrega, estrelas } from '@lucas.sckenal/eclipse-ui-react';

<Avaliacao valor={3} onEscolheu={n => salvar(n)} />
<Contador valor={12480} prefixo="R$ " />
<Tendencia valores={[3, 5, 4, 8]} />
<Carrega texto="Buscando suas notas" />
<button onClick={e => estrelas(e.currentTarget)}>Terminei</button>
```

O código de verificação, a força da senha, as etiquetas, as boas-vindas, o divisor e o antes e depois são classes da lib (`e-verifica`, `e-forca`, `e-etiquetas`, `e-boas-vindas`, `e-divisor`, `e-antes-depois`) e se ligam sozinhos.
