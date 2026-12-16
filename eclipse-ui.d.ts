/*!
 * Eclipse UI · tipos da API pública (eclipse-ui.js)
 * MIT · Lucas Sckenal
 *
 * A lib é um script que se liga sozinho: ao carregar, ela define os elementos <eui-*>
 * e põe o objeto EclipseUI em window. Este arquivo só descreve o que já existe.
 */

// ---------- opções e retornos ----------

/** Opções do aviso que cai do alto. */
export interface EclipseUIAvisoOpcoes {
  /** Texto do botão de ação (sem ele, o aviso não tem botão). */
  acao?: string;
  /** Roda quando o botão de ação é clicado. */
  aoClicar?: () => void;
  /** Tempo na tela, em ms (padrão 3200). */
  duracao?: number;
}

/** Controle da ilha (a pílula que cresce). */
export interface EclipseUIIlha {
  /** Abre a ilha, se estiver fechada. */
  abrir(): void;
  /** Fecha a ilha, se estiver aberta. */
  fechar(): void;
  /** Mede o conteúdo de novo e ajusta o tamanho. */
  medir(): void;
}

/** Controle do kanban. */
export interface EclipseUIKanban {
  /** Liga um cartão novo (.e-tarefa) e reconta as colunas. */
  liga(cartao: HTMLElement): void;
  /** Reconta os cartões de cada coluna. */
  conta(): void;
}

/** Controle da gaveta lateral. */
export interface EclipseUIGaveta {
  /** Abre a gaveta. */
  abrir(): void;
  /** Fecha a gaveta. */
  fechar(): void;
}

/** Controle do sino de avisos. */
export interface EclipseUISino {
  /** Um aviso chega: o sino toca, o número sobe e o item entra no topo. */
  chega(texto: string, quem?: string, max?: number): HTMLButtonElement;
}

/** Dados de um aviso novo na pilha. */
export interface EclipseUIPilhaAviso {
  /** Título em negrito. */
  titulo?: string;
  /** Texto do aviso. */
  texto?: string;
  /** Quando aconteceu (padrão "agora"). */
  quando?: string;
  /** HTML do ícone (padrão: uma lua). */
  icone?: string;
}

/** Controle da pilha de avisos. */
export interface EclipseUIPilha {
  /** Põe um aviso novo por cima e devolve o <li>. */
  poe(aviso?: EclipseUIPilhaAviso): HTMLLIElement;
  /** Tira um aviso (com animação). */
  tira(item: HTMLLIElement): void;
}

/** Controle do carrossel. */
export interface EclipseUICarrossel {
  /** Vai para o destaque de índice n. */
  ir(n: number): void;
}

/** Controle do botão com estados. */
export interface EclipseUIBotao {
  /** Mostra o carregando. */
  carregar(): void;
  /** Mostra o certinho e volta depois de ms (0 = fica). */
  pronto(ms?: number): void;
  /** Treme e volta. */
  falhar(): void;
  /** Volta ao normal. */
  voltar(): void;
}

/** Controle do trilho de atividade. */
export interface EclipseUIAtividade {
  /** Começa um passo novo (o de antes para de rodar) e devolve o <li>. */
  passo(rotulo: string, texto: string): HTMLLIElement;
  /** Marca o passo atual como feito. */
  feito(): void;
  /** Marca o passo atual como erro. */
  erro(): void;
  /** Marca o passo atual como esperando. */
  espera(): void;
}

/** Opções da coreografia (entrada em sequência). */
export interface EclipseUICoreografiaOpcoes {
  /** De onde as coisas entram (padrão "baixo"). */
  de?: 'baixo' | 'cima' | 'esquerda' | 'direita' | 'perto';
  /** Intervalo entre uma e outra, em ms (padrão 45). */
  passo?: number;
  /** Duração de cada entrada, em ms (padrão 550). */
  dura?: number;
  /** Espera antes da primeira, em ms (padrão 0). */
  atraso?: number;
}

/** Um item da paleta de comandos (⌘K). */
export interface EclipseUIComando {
  /** Nome que aparece e que se procura. */
  nome: string;
  /** Grupo (vira um rótulo acima dos itens). */
  grupo?: string;
  /** Palavras extras para a busca achar. */
  palavras?: string;
  /** Roda ao escolher; recebe o próprio item. */
  acao?: (item: EclipseUIComando) => void;
  /** Cor do ícone (qualquer cor CSS). */
  cor?: string;
  /** HTML do ícone. */
  icone?: string;
  /** Texto pequeno à direita (por exemplo um atalho). */
  dica?: string;
}

/** Opções da paleta de comandos. */
export interface EclipseUIComandosOpcoes {
  /** Tecla que abre com Ctrl ou ⌘ (padrão "k"). */
  tecla?: string;
  /** Texto do campo de busca (padrão "Procurar"). */
  dica?: string;
}

/** Controle da paleta de comandos. */
export interface EclipseUIComandos {
  /** Abre a paleta. */
  abrir(): void;
  /** Fecha a paleta. */
  fechar(): void;
  /** O <dialog> da paleta. */
  el: HTMLDialogElement;
}

/** Nomes dos sons que a lib faz. */
export type EclipseUISomNome = 'clique' | 'tique' | 'pop' | 'certo' | 'erro' | 'sopro' | 'brilho';

/** O som da lib (desligado até alguém ligar). */
export interface EclipseUISom {
  /** Toca um som, se o som estiver ligado. */
  toca(nome: EclipseUISomNome): void;
  /** Se o som está ligado agora. */
  readonly ligado: boolean;
  /** Liga ou desliga (guarda a escolha) e devolve o estado. */
  ligar(ligar?: boolean): boolean;
}

/** Ajustes do vidro líquido. */
export interface EclipseUILiquidoOpcoes {
  /** Largura da borda que refrata, em fração do lado menor (padrão 0.22). */
  borda?: number;
  /** Força da refração (padrão 1). */
  forca?: number;
  /** Desfoque em px (padrão 0.6). */
  desfoque?: number;
}

/** Tema da página. */
export type EclipseUITema = 'claro' | 'escuro';

// ---------- o objeto global ----------

/** O objeto global da Eclipse UI (window.EclipseUI). */
export interface EclipseUI {
  /** Põe a barra .e-andamento na fração f (0 a 1). */
  andamento(el: HTMLElement, f: number): void;
  /** Liga o .e-seletor (a pílula que desliza; evento "escolheu"). */
  seletor(el: HTMLElement): void;
  /** Mostra um aviso que cai do alto; devolve a função que o tira. */
  aviso(texto: string, opcoes?: EclipseUIAvisoOpcoes): () => void;
  /** Liga um .e-menu[popover] (posição embaixo do botão e teclado). */
  menu(menu: HTMLElement): void;
  /** Liga um input range .e-deslizante (pinta o trilho e a bolha). */
  deslizante(input: HTMLInputElement): void;
  /** Liga a .e-ilha (clique abre e fecha). */
  ilha(el: HTMLElement): EclipseUIIlha;
  /** Liga as .e-abas (o traço desliza; evento "escolheu"). */
  abas(el: HTMLElement): void;
  /** Liga o .e-numero (o − e o +). */
  numero(el: HTMLElement): void;
  /** Liga uma área de soltar arquivos (evento "soltou"); com aviso, acende o aviso em vez da área. */
  soltar(area: HTMLElement, aviso?: Element): void;
  /** Liga a paleta .e-busca (filtra, setas e Enter; evento "escolheu"). */
  busca(el: HTMLElement): void;
  /** Liga o cartão .e-pronto (eventos "aceitou", "descartou" e "ajustou"). */
  pronto(el: HTMLElement): void;
  /** Liga o segurar para apagar (evento "segurou" depois de ms, padrão 900). */
  segurar(el: HTMLElement, ms?: number): void;
  /** Liga o .e-kanban (arrastar e teclado; evento "moveu" na coluna). */
  kanban(el: HTMLElement): EclipseUIKanban;
  /** Liga a .e-gaveta[id] (Esc e clique fora fecham). */
  gaveta(el: HTMLElement): EclipseUIGaveta;
  /** Liga o .e-seletor2d (evento "mudou" com { x, y }). */
  seletor2d(el: HTMLElement): void;
  /** Liga o sino e a lista de avisos dele. */
  sino(botao: HTMLElement, lista: HTMLElement): EclipseUISino;
  /** Mostra o botão de ir ao fim quando a lista rola para cima. */
  irFim(rola: HTMLElement, botao: HTMLElement): void;
  /** Liga a .e-pilha-avisos (o maço de avisos). */
  pilha(el: HTMLElement): EclipseUIPilha;
  /** Liga as .e-docs (abas de documento; eventos "escolheu" e "fechou"). */
  docs(el: HTMLElement): void;
  /** Liga a barra de buscar no texto (marca e anda com Enter). */
  buscar(barra: HTMLElement, alvo: HTMLElement): void;
  /** Liga o .e-carrossel (anda sozinho a cada ms, padrão 5000). */
  carrossel(el: HTMLElement, ms?: number): EclipseUICarrossel;
  /** Liga a .e-calc (faz a conta de verdade, sem eval). */
  calculadora(el: HTMLElement): void;
  /** Liga o botão com estados (carregar, pronto, falhar, voltar). */
  botao(botao: HTMLElement): EclipseUIBotao;
  /** Põe o realce que desliza entre os itens do container. */
  deslize(el: HTMLElement, seletor?: string): void;
  /** Liga o trilho de atividade (no máximo max passos, padrão 7). */
  atividade(lista: HTMLElement, max?: number): EclipseUIAtividade;
  /** Liga as .e-permissoes (a linha liga e desliga; o contador rola). */
  permissoes(secao: HTMLElement): void;
  /** Liga a .e-hora (roda, setas ou arrastar; evento "mudou" com "HH:MM"). */
  hora(el: HTMLElement): void;
  /** Liga os .e-dias (evento "mudou" com um boolean por dia). */
  dias(el: HTMLElement): void;
  /** Liga a .e-pergunta do agente (evento "respondeu"). */
  pergunta(el: HTMLElement): void;
  /** Liga o .e-historico (abre um por vez). */
  historico(el: HTMLElement): void;
  /** Liga os .e-jeitos (troca a frase de exemplo; evento "mudou"). */
  jeitos(el: HTMLElement): void;
  /** Faz os filhos (ou a lista) entrarem um depois do outro. */
  coreografia(alvo: Element | Iterable<Element> | ArrayLike<Element>, opcoes?: EclipseUICoreografiaOpcoes): Promise<unknown>;
  /** Copia o texto; devolve true só se copiou de verdade. */
  copia(texto: string): Promise<boolean>;
  /** Mostra o toast (aceita HTML) com um botão opcional. */
  toast(html: string, botao?: string, acao?: () => void, ms?: number): void;
  /** Liga a .e-fila (o × tira a mensagem). */
  fila(el: HTMLElement): void;
  /** Liga uma escolha simples (uma ou várias; evento "mudou" com os valores). */
  escolha(el: HTMLElement, varias?: boolean): void;
  /** Liga a .e-fala (o botão lê a frase com a voz do navegador). */
  fala(el: HTMLElement): void;
  /** Liga o .e-dock (cresce perto do mouse). */
  dock(el: HTMLElement, max?: number, alcance?: number): void;
  /** Liga o .e-centro (Centro de Controle; as barras soltam "mudou"). */
  centro(el: HTMLElement): void;
  /** Faz uma cópia voar de um anel ao outro; resolve quando acaba. */
  portal(coisa: HTMLElement, de: HTMLElement, para: HTMLElement): Promise<void>;
  /** Liga o .e-alttab (setas, Tab e mouse; evento "mudou"). */
  alttab(el: HTMLElement): void;
  /** Liga a .e-bolha-tempo (o timer; evento "acabou"). */
  bolhaTempo(el: HTMLElement): void;
  /** Troca o tema abrindo em círculo de onde foi o clique; devolve o tema novo. */
  /** suave: as cores da página deslizam em vez do corte em círculo. */
  tema(evento?: { clientX: number; clientY: number } | null, qual?: EclipseUITema, opcoes?: { suave?: boolean }): EclipseUITema;
  /** Devolve o HTML colorido das linhas para um <pre class="e-codigo">. */
  colore(texto: string): string;
  /** Cria a paleta de comandos (abre com Ctrl ou ⌘ + tecla). */
  comandos(itens: EclipseUIComando[], opcoes?: EclipseUIComandosOpcoes): EclipseUIComandos;
  /** Liga o .e-indice (a marca segue a seção na tela). */
  indice(nav: HTMLElement): void;
  /** O som da lib. */
  som: EclipseUISom;
  /** Transforma o elemento em vidro líquido e devolve o próprio elemento. */
  liquido<T extends HTMLElement>(el: T, opcoes?: EclipseUILiquidoOpcoes): T;
  /** Liga as .e-abas-vidro (a lente desliza; evento "escolheu"). */
  abasVidro(el: HTMLElement): void;
  /** Liga a .e-lente (arrastar ou setas). */
  lente(el: HTMLElement): void;
  /** Liga o .e-desliza-vidro (o rótulo com o input range dentro). */
  deslizanteVidro(rotulo: HTMLElement): void;
  /** Liga o .e-interruptor-vidro (a bolinha vira gota de vidro). */
  interruptorVidro(rotulo: HTMLElement): void;
  /** Barra de gota: a ação de perigo (a última, .e-perigo) se descola como gota e confirma num toque (evento "confirmou"); data-e-perguntar pede um segundo toque. */
  barraGota(el: HTMLElement): { abre(): void; volta(): void; confirma(): void; readonly aberta: boolean; camada: unknown } | undefined;
  /** Tema de vidro: a lente leva o sol até a lua passando por um eclipse. Com data-e-tema troca o tema da página no eclipse (suave). Dá para arrastar a lente; dispara "eclipse" ao cruzar o meio. data-e-ceu="lento" deixa o céu mais devagar (~2 s). */
  temaVidro(rotulo: HTMLElement): { vai(escuro: boolean): void; automatico(): void; readonly auto: boolean; /** a página está trocando a partir do botão */ readonly trocando: boolean } | undefined;
  /** Liga data-e-revela e data-e-rola dentro da raiz (padrão: o documento). */
  revela(raiz?: ParentNode): void;
}

// ---------- os elementos ----------

/** A lua (tamanho, sombra de 0 a 1, humor "feliz" ou "pensa", olha). */
export interface EuiLuaElement extends HTMLElement {
  /** Relê os atributos e redesenha. */
  atualizar(): void;
}

/** O desenho em caracteres que se transforma (forma, vivo). */
export interface EuiAsciiElement extends HTMLElement {}

/** O anel de andamento (valor de 0 a 1, texto, tamanho). */
export interface EuiAnelElement extends HTMLElement {
  /** Relê os atributos e redesenha. */
  atualizar(): void;
}

/** Os dígitos que rolam (valor). */
export interface EuiDigitosElement extends HTMLElement {
  /** Relê o valor e rola as casas. */
  atualizar(): void;
}

/** A órbita: uma volta por agente, a lua no meio (valores "0.3,0.7,1"). */
export interface EuiOrbitaElement extends HTMLElement {
  /** Relê os valores e redesenha. */
  atualizar(): void;
}

/** A onda do som (barras, vivo, valores). */
export interface EuiOndaElement extends HTMLElement {}

/** O + que pinga as ações; cada botão filho é uma ação (para="baixo"). */
export interface EuiGotaElement extends HTMLElement {}

/** Eventos da linha do tempo. */
export interface EuiTempoEventMap extends HTMLElementEventMap {
  /** A agulha andou; detail é a posição em segundos. */
  mudou: CustomEvent<number>;
  /** Um pedaço foi escolhido; detail é o índice dele. */
  escolheu: CustomEvent<number>;
}

/** A linha do tempo em pedaços, com a agulha (pedacos, duracao, posicao). */
export interface EuiTempoElement extends HTMLElement {
  /** Os pedaços como pares [início, fim]. */
  readonly pedacos: number[][];
  /** A soma dos pedaços, em segundos. */
  readonly duracao: number;
  /** Onde está a agulha; mudar solta o evento "mudou". */
  posicao: number;
  addEventListener<K extends keyof EuiTempoEventMap>(type: K, listener: (this: EuiTempoElement, ev: EuiTempoEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof EuiTempoEventMap>(type: K, listener: (this: EuiTempoElement, ev: EuiTempoEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

/** O mapa de fluxo: liga os .e-no de cada .e-coluna com curvas. */
export interface EuiFluxoElement extends HTMLElement {
  /** Desenha as linhas de novo. */
  desenha(): void;
}

/** As notas como estrelas ligadas (nomes, quantas). */
export interface EuiGalaxiaElement extends HTMLElement {}

// ---------- os eventos ----------

/** Os eventos personalizados que as peças soltam (o detail muda conforme a peça). */
export interface EclipseUIEventos {
  /** Seletor, abas, busca, docs e abas de vidro: o texto do botão; eui-tempo: o índice do pedaço. */
  escolheu: CustomEvent<string | number>;
  /** Seletor 2D: {x, y}; hora: "HH:MM"; dias: um boolean por dia; escolha: os valores; jeitos, alttab: o texto; centro e eui-tempo: um número. */
  mudou: CustomEvent<{ x: number; y: number } | string | number | boolean[] | string[]>;
  /** Kanban: o cartão que chegou na coluna. */
  moveu: CustomEvent<HTMLElement>;
  /** Segurar para apagar: o tempo acabou. */
  segurou: CustomEvent<null>;
  /** Solte aqui: os arquivos que caíram. */
  soltou: CustomEvent<File[] | FileList>;
  /** Pronto para ver: Aceitar. */
  aceitou: CustomEvent<null>;
  /** Pronto para ver: Descartar. */
  descartou: CustomEvent<null>;
  /** Pronto para ver: o texto do ajuste. */
  ajustou: CustomEvent<string>;
  /** Abas de documento: o nome da aba fechada. */
  fechou: CustomEvent<string>;
  /** Pergunta do agente: a resposta escolhida. */
  respondeu: CustomEvent<string>;
  /** Bolha do timer: o tempo acabou. */
  acabou: Event;
}

declare global {
  interface Window {
    /** A Eclipse UI. */
    EclipseUI: EclipseUI;
  }
  /** A Eclipse UI. */
  const EclipseUI: EclipseUI;

  interface HTMLElementTagNameMap {
    'eui-lua': EuiLuaElement;
    'eui-ascii': EuiAsciiElement;
    'eui-anel': EuiAnelElement;
    'eui-digitos': EuiDigitosElement;
    'eui-orbita': EuiOrbitaElement;
    'eui-onda': EuiOndaElement;
    'eui-gota': EuiGotaElement;
    'eui-tempo': EuiTempoElement;
    'eui-fluxo': EuiFluxoElement;
    'eui-galaxia': EuiGalaxiaElement;
  }

  interface HTMLElementEventMap extends EclipseUIEventos {}

  interface DocumentEventMap {
    /** O som foi ligado ou desligado; detail é o estado novo. */
    'eui-som': CustomEvent<boolean>;
  }
}
