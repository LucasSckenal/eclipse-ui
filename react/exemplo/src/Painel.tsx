import { useEffect, useRef, useState } from 'react';
import {
  Atividade, Botao, Digitos, Historico, Kanban, Lua, Pergunta, Permissoes, Seletor, Vidro, aviso, useTema,
} from 'eclipse-ui-react';
import type { AtividadeControle, BotaoControle, KanbanColuna } from 'eclipse-ui-react';

const ic = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const passos: Array<[string, string]> = [
  ['Read', 'metas-por-loja.xlsx'],
  ['Bash', 'Comparando com a semana passada'],
  ['Write', 'grafico-vendas.svg'],
  ['Edit', 'Escrevendo o resumo do relatório'],
  ['Grep', '"cancelado" em 3 arquivos'],
  ['Read', 'vendas-semana.csv'],
  ['Bash', 'Somando as vendas por loja'],
];

const filaInicial: KanbanColuna[] = [
  { id: 'fazer', titulo: 'A fazer', tarefas: [
    { id: 't1', conteudo: <>Relatório do mês<br /><span className="e-selo">sexta</span></> },
    { id: 't2', conteudo: 'Preços da concorrência' },
  ] },
  { id: 'fazendo', titulo: 'Fazendo', tarefas: [
    { id: 't3', conteudo: <>Vendas da semana<br /><span className="e-selo e-destaque">agora</span></> },
  ] },
  { id: 'pronto', titulo: 'Pronto', tarefas: [
    { id: 't4', conteudo: 'Resumo das devoluções' },
  ] },
];

const limites = {
  Tokens: [['Hoje', '38 mil de 100 mil tokens', 38], ['Esta semana', '410 mil de 500 mil tokens', 82]],
  Custo: [['Hoje', 'R$ 1,90 de R$ 5,00', 38], ['Esta semana', 'R$ 20,50 de R$ 25,00', 82]],
} as const;

const mmss = (s: number) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

export function Painel() {
  const { trocar } = useTema();
  const trilho = useRef<AtividadeControle>(null);
  const entregar = useRef<BotaoControle>(null);
  const [pausado, setPausado] = useState(false);
  const pausadoRef = useRef(pausado);
  pausadoRef.current = pausado;
  const [segundos, setSegundos] = useState(4 * 60 + 12);
  const [vista, setVista] = useState<keyof typeof limites>('Tokens');
  const [fila, setFila] = useState(filaInicial);
  const [recado, setRecado] = useState('Arraste um cartão, ou Espaço e as setas.');

  // o trilho anda sozinho e o relógio conta, menos quando está pausado
  useEffect(() => {
    let n = 0;
    const a = setInterval(() => {
      if (pausadoRef.current) return;
      const [f, t] = passos[n++ % passos.length];
      trilho.current?.passo(f, t);
    }, 2800);
    const b = setInterval(() => { if (!pausadoRef.current) setSegundos((s) => s + 1); }, 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);

  const pausar = () => {
    const p = !pausado;
    setPausado(p);
    if (p) trilho.current?.espera();
    else trilho.current?.passo('Read', 'Voltando de onde parou');
  };

  const entrega = () => {
    entregar.current?.carregar();
    setTimeout(() => {
      entregar.current?.pronto();
      trilho.current?.passo('Write', 'relatorio-semana.pdf');
      aviso('Relatório entregue', { acao: 'Abrir', aoClicar: () => {} });
    }, 1600);
  };

  return (
    <>
      <div className="ceu e-noite" style={{ ['--e-lua-x' as string]: '86%', ['--e-lua-y' as string]: '30%' }} aria-hidden="true" />
      <div className="pagina">
        <Vidro como="header" className="topo" desfoque={18}>
          <Lua tamanho={40} />
          <div className="nome">
            <h1 className="e-titulo">
              Lince{' '}
              <span className={pausado ? 'e-selo' : 'e-selo e-destaque'} id="selo">
                <span className={pausado ? 'e-ponto' : 'e-ponto e-vivo'} />
                <span>{pausado ? 'Pausado' : 'Ao vivo'}</span>
              </span>
            </h1>
            <p className="e-fraco">Agente de pesquisa · relatório de vendas da semana</p>
          </div>
          <button type="button" className="e-ic" data-e-dica="Claro ou escuro" aria-label="Claro ou escuro" onClick={(e) => trocar(e)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" /></svg>
          </button>
        </Vidro>

        <main className="grade">
          <div className="coluna">
            {/* o que ele está fazendo agora */}
            <section className="e-cartao" aria-labelledby="agora">
              <div className="cab">
                <span className="e-rotulo" id="agora">Agora</span>
                <span className="e-fraco">há <Digitos valor={mmss(segundos)} /></span>
              </div>
              <p className="tarefa">Montando o relatório de vendas da semana</p>
              <Atividade
                ref={trilho}
                aria-live="polite"
                passos={[
                  { ferramenta: 'Read', texto: 'vendas-semana.csv', codigo: true },
                  { ferramenta: 'Grep', texto: '"devolução" em 214 linhas' },
                  { ferramenta: 'Bash', texto: 'Somando as vendas por loja', estado: 'rodando' },
                ]}
              />
              <div className="acoes">
                <Botao ref={entregar} sec estados id="entregar" onClick={entrega}>Entregar agora</Botao>
                <Botao sec id="pausar" onClick={pausar}>{pausado ? 'Continuar' : 'Pausar'}</Botao>
              </div>
            </section>

            {/* ele precisa de você */}
            <div className="bloco">
              <span className="e-rotulo">Ele precisa de você</span>
              <Pergunta
                id="pergunta"
                texto="Posso mandar o relatório para o time de vendas?"
                detalhe="12 pessoas na lista vendas@ · sai às 18h"
                depoisNegar="Negado. O relatório fica só com você."
                depoisPermitir="Permitido. Ele manda às 18h."
                onRespondeu={(r) => trilho.current?.passo('Send', r === 'permitiu' ? 'Relatório na fila das 18h' : 'Relatório guardado só para você')}
              />
            </div>
          </div>

          <div className="coluna">
            {/* o que ele pode fazer */}
            <div className="bloco">
              <span className="e-rotulo">O que ele pode fazer</span>
              <Permissoes
                titulo="Pode usar"
                itens={[
                  { id: 'ler', nome: 'Ler a pasta Vendas', ligada: true, icone: <svg {...ic}><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v6.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z" /></svg> },
                  { id: 'bash', nome: 'Rodar comandos', ligada: true, icone: <svg {...ic}><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><path d="M7 10l3 2.5L7 15M13 15h4" /></svg> },
                  { id: 'web', nome: 'Internet', icone: <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18" /></svg> },
                  { id: 'email', nome: 'Mandar e-mail', icone: <svg {...ic}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></svg> },
                ]}
              />
            </div>

            {/* quanto já gastou */}
            <section className="e-cartao" aria-labelledby="uso">
              <div className="cab-limite">
                <span className="e-rotulo" id="uso">Limite de uso</span>
                <Seletor id="vista" opcoes={['Tokens', 'Custo']} valor={vista} onEscolheu={(v) => setVista(v as keyof typeof limites)} aria-label="Medir em" />
              </div>
              {limites[vista].map(([nome, quanto, p]) => (
                <div className="e-limite" key={nome}>
                  <span><b>{nome}</b><small>{quanto}</small><i><u style={{ ['--e-p' as string]: p + '%' }} /></i></span>
                </div>
              ))}
            </section>

            {/* o que ele já fez */}
            <section className="e-cartao" aria-labelledby="hist">
              <span className="e-rotulo" id="hist">Histórico</span>
              <Historico
                style={{ marginTop: 12 }}
                aberto={0}
                itens={[
                  { quando: 'Ontem', titulo: 'Resumo das devoluções', duracao: '3 min', detalhe: '23 devoluções, quase todas da loja Centro. Motivo mais comum: tamanho errado.' },
                  { quando: 'Seg', titulo: 'Preços da concorrência', duracao: '6 min', detalhe: 'Três lojas baixaram o preço do tênis de corrida. A planilha está na pasta Vendas.' },
                  { quando: 'Sex', titulo: 'Relatório do mês', duracao: 'falhou', erro: true, detalhe: 'A planilha de março estava aberta em outro computador. Ele tenta de novo amanhã.' },
                ]}
              />
            </section>
          </div>
        </main>

        {/* a fila do agente (não está no modelo: mostra o Kanban) */}
        <div className="bloco fila">
          <span className="e-rotulo">A fila dele</span>
          <section className="e-cartao">
            <Kanban
              id="fila"
              colunas={fila}
              onMudou={setFila}
              onMoveu={({ tarefa, para }) => {
                const nome = fila.find((c) => c.id === para)?.titulo;
                setRecado(`Foi para ${String(nome)}: ${typeof tarefa.conteudo === 'string' ? tarefa.conteudo : 'um cartão'}.`);
              }}
            />
            <p className="e-fraco" id="recado" aria-live="polite">{recado}</p>
          </section>
        </div>
      </div>
    </>
  );
}
