'use client';
/*!
 * eclipse-ui-react · os componentes da Eclipse UI para React
 * MIT · Lucas Sckenal
 *
 * Por cima da lib: cada componente desenha o HTML e as classes e-* da peça e liga o
 * comportamento com a função do EclipseUI, carregada só no navegador.
 * O CSS é da lib: import 'eclipse-ui/eclipse-ui.css' uma vez no app.
 */
export { carregarEclipse } from './nucleo.js';
export type { ApiEclipse } from './nucleo.js';
export { EclipseProvider, useTema } from './Provedor.js';
export type { EclipseProviderProps, Tema, TemaContexto } from './Provedor.js';
export { aviso, toast } from './aviso.js';
export type { AvisoOpcoes } from './aviso.js';

// básicas
export { Botao } from './Botao.js';
export type { BotaoProps, BotaoControle } from './Botao.js';
export { Campo } from './Campo.js';
export type { CampoProps } from './Campo.js';
export { Seletor } from './Seletor.js';
export type { SeletorProps } from './Seletor.js';
export { Abas } from './Abas.js';
export type { AbasProps } from './Abas.js';
export { Interruptor } from './Interruptor.js';
export type { InterruptorProps } from './Interruptor.js';

// avisos
export { Dialogo } from './Dialogo.js';
export type { DialogoProps } from './Dialogo.js';
export { Menu } from './Menu.js';
export type { MenuProps, MenuItem } from './Menu.js';

// trabalho
export { Kanban } from './Kanban.js';
export type { KanbanProps, KanbanColuna, KanbanTarefa, KanbanMovimento } from './Kanban.js';
export { PilhaAvisos } from './PilhaAvisos.js';
export type { PilhaAvisosProps, PilhaAviso } from './PilhaAvisos.js';
export { Etapas } from './Etapas.js';
export type { EtapasProps } from './Etapas.js';

// vidro e lua
export { Lente } from './Lente.js';
export type { LenteProps } from './Lente.js';
export { AbasVidro } from './AbasVidro.js';
export type { AbasVidroProps, AbaVidro } from './AbasVidro.js';
export { Vidro } from './Vidro.js';
export type { VidroProps } from './Vidro.js';
export { Lua, Digitos } from './Lua.js';
export type { LuaProps, DigitosProps } from './Lua.js';
export { Atividade } from './Atividade.js';
export type { AtividadeProps, AtividadePasso, AtividadeControle } from './Atividade.js';

// agente
export { Pergunta, Permissoes, Historico } from './Agente.js';
export type { PerguntaProps, PermissoesProps, Permissao, HistoricoProps, HistoricoItem } from './Agente.js';

// gráficos, ícones e tempo
export { Icone, Barras, Rosca, Area, Calor, Medidor, Funil, Data, Cronograma, Avaliacao, Contador, Tendencia, Carrega, estrelas } from './Graficos.js';
export type { IconeProps, BarrasProps, RoscaProps, AreaProps, CalorProps, MedidorProps, FunilProps, DataProps, CronogramaProps, Evento, AvaliacaoProps, ContadorProps, TendenciaProps, CarregaProps } from './Graficos.js';
