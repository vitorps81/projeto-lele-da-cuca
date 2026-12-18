import { useMemo, useState } from "react";
import usePedidos from "../../contexts/usePedidos.js";

import {
  filtrosIniciaisRelatorios,
  listarCanaisRelatorios,
  listarPeriodosRelatorios,
  formatarMoedaRelatorio,
  formatarPercentualRelatorio,
  gerarRelatorio,
} from "../../services/relatoriosService.js";

import "./Relatorios.css";

/* 01. Componentes auxiliares */

function PainelRelatorio({ titulo, descricao, children }) {
  return (
    <section className="relatorio-painel">
      <div className="relatorio-painel-cabecalho">
        <h2>{titulo}</h2>
        <p>{descricao}</p>
      </div>

      {children}
    </section>
  );
}

function EstadoVazio({ titulo, mensagem }) {
  return (
    <div className="relatorio-vazio">
      <span className="relatorio-vazio-icone">▥</span>
      <strong>{titulo}</strong>
      <p>{mensagem}</p>
    </div>
  );
}

function IconeIndicador({ tipo }) {
  const icones = {
    vendas: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="12" cy="12" r="3" />
        <path d="M6 9h1M17 15h1" />
      </>
    ),
    pedidos: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4" />
      </>
    ),
    ticket: (
      <>
        <path d="M4 3l3 2 3-2 3 2 3-2 4 2v16l-4-2-3 2-3-2-3 2-3-2z" />
        <path d="M8 9h8M8 13h8M8 17h4" />
      </>
    ),
    cancelados: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6m0-6-6 6" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icones[tipo]}
    </svg>
  );
}

/* 02. Filtros */

function FiltrosRelatorios({
  filtros,
  erros,
  onAlterar,
  onLimpar,
}) {
  const periodos = listarPeriodosRelatorios();
  const canais = listarCanaisRelatorios();

  return (
    <section className="relatorio-filtros">
      <div className="relatorio-filtros-cabecalho">
        <div>
          <h2>Filtros do relatório</h2>
          <p>Personalize as informações que deseja analisar.</p>
        </div>

        <button
          type="button"
          className="relatorio-botao-limpar"
          onClick={onLimpar}
        >
          <span aria-hidden="true">↻</span>
          Limpar filtros
        </button>
      </div>

      <div className="relatorio-filtros-grid">
        <div className="relatorio-campo">
          <label htmlFor="relatorio-periodo">Período</label>

          <select
            id="relatorio-periodo"
            value={filtros.periodo}
            onChange={(event) =>
              onAlterar("periodo", event.target.value)
            }
          >
            {periodos.map((periodo) => (
              <option
                key={periodo.valor}
                value={periodo.valor}
              >
                {periodo.nome}
              </option>
            ))}
          </select>

          {erros.periodo && (
            <span className="relatorio-erro">
              {erros.periodo}
            </span>
          )}
        </div>

        <div className="relatorio-campo">
          <label htmlFor="relatorio-canal">
            Canal de venda
          </label>

          <select
            id="relatorio-canal"
            value={filtros.canal}
            onChange={(event) =>
              onAlterar("canal", event.target.value)
            }
          >
            {canais.map((canal) => (
              <option
                key={canal.valor}
                value={canal.valor}
              >
                {canal.nome}
              </option>
            ))}
          </select>

          {erros.canal && (
            <span className="relatorio-erro">
              {erros.canal}
            </span>
          )}
        </div>

        {filtros.periodo === "personalizado" && (
          <>
            <div className="relatorio-campo">
              <label htmlFor="relatorio-data-inicial">
                Data inicial
              </label>

              <input
                id="relatorio-data-inicial"
                type="date"
                value={filtros.dataInicial}
                aria-invalid={Boolean(erros.dataInicial)}
                onChange={(event) =>
                  onAlterar("dataInicial", event.target.value)
                }
              />

              {erros.dataInicial && (
                <span className="relatorio-erro">
                  {erros.dataInicial}
                </span>
              )}
            </div>

            <div className="relatorio-campo">
              <label htmlFor="relatorio-data-final">
                Data final
              </label>

              <input
                id="relatorio-data-final"
                type="date"
                value={filtros.dataFinal}
                min={filtros.dataInicial || undefined}
                aria-invalid={Boolean(erros.dataFinal)}
                onChange={(event) =>
                  onAlterar("dataFinal", event.target.value)
                }
              />

              {erros.dataFinal && (
                <span className="relatorio-erro">
                  {erros.dataFinal}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* 03. Indicadores */

function IndicadoresRelatorios({ indicadores }) {
  const cards = [
    {
      id: "vendas",
      titulo: "Vendas concluídas",
      valor: formatarMoedaRelatorio(indicadores.valorVendas),
      descricao: `${indicadores.pedidosConcluidos} pedidos concluídos`,
    },
    {
      id: "pedidos",
      titulo: "Total de pedidos",
      valor: indicadores.totalPedidos,
      descricao: "Todos os pedidos do período",
    },
    {
      id: "ticket",
      titulo: "Ticket médio",
      valor: formatarMoedaRelatorio(indicadores.ticketMedio),
      descricao: "Média por pedido concluído com valor",
    },
    {
      id: "cancelados",
      titulo: "Pedidos cancelados",
      valor: indicadores.pedidosCancelados,
      descricao: `${formatarPercentualRelatorio(
        indicadores.taxaCancelamento,
      )} do total de pedidos`,
    },
  ];

  return (
    <section
      className="relatorio-indicadores"
      aria-label="Indicadores gerais"
    >
      {cards.map((card) => (
        <article
          key={card.id}
          className={`relatorio-indicador ${card.id}`}
        >
          <div className="relatorio-indicador-topo">
            <div className="relatorio-indicador-icone">
              <IconeIndicador tipo={card.id} />
            </div>

            <span>{card.titulo}</span>
          </div>

          <strong className="relatorio-indicador-valor">
            {card.valor}
          </strong>

          <p>{card.descricao}</p>
        </article>
      ))}
    </section>
  );
}

/* 04. Gráfico de evolução */

function formatarEixoMonetario(valor) {
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(valor);
}

function GraficoEvolucao({ dados }) {
  const possuiVendas = dados.some(
    (item) => item.valorVendas > 0,
  );

  const maiorValor = Math.max(
    1,
    ...dados.map((item) => item.valorVendas),
  );

  const escala = Math.pow(
    10,
    Math.floor(Math.log10(maiorValor)),
  );

  const limite = Math.ceil(maiorValor / escala) * escala;

  const largura = Math.max(600, dados.length * 48 + 85);
  const altura = 260;

  const margem = {
    esquerda: 62,
    direita: 18,
    superior: 20,
    inferior: 42,
  };

  const areaLargura =
    largura - margem.esquerda - margem.direita;

  const areaAltura =
    altura - margem.superior - margem.inferior;

  const base = margem.superior + areaAltura;
  const espaco = areaLargura / Math.max(dados.length, 1);
  const larguraBarra = Math.min(38, espaco * 0.62);

  const niveis = Array.from(
    { length: 5 },
    (_, indice) => limite * (1 - indice / 4),
  );

  return (
    <PainelRelatorio
      titulo="Desempenho das vendas"
      descricao="Evolução das vendas concluídas por data de cadastro."
    >
      {!possuiVendas ? (
        <EstadoVazio
          titulo="Nenhuma venda concluída"
          mensagem="Não existem valores de vendas concluídas para exibir neste gráfico."
        />
      ) : (
        <>
          <div className="relatorio-grafico-scroll">
            <svg
              className="relatorio-grafico-barras"
              viewBox={`0 0 ${largura} ${altura}`}
              style={{ minWidth: `${largura}px` }}
              role="img"
              aria-label="Gráfico de evolução das vendas concluídas"
            >
              {niveis.map((valor, indice) => {
                const y =
                  margem.superior +
                  (indice / 4) * areaAltura;

                return (
                  <g key={indice}>
                    <line
                      x1={margem.esquerda}
                      x2={largura - margem.direita}
                      y1={y}
                      y2={y}
                      className="relatorio-grafico-linha"
                    />

                    <text
                      x={margem.esquerda - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="relatorio-grafico-texto"
                    >
                      R$ {formatarEixoMonetario(valor)}
                    </text>
                  </g>
                );
              })}

              {dados.map((item, indice) => {
                const alturaBarra =
                  (item.valorVendas / limite) * areaAltura;

                const x =
                  margem.esquerda +
                  indice * espaco +
                  (espaco - larguraBarra) / 2;

                return (
                  <g key={item.data}>
                    <rect
                      x={x}
                      y={base - alturaBarra}
                      width={larguraBarra}
                      height={alturaBarra}
                      rx="4"
                      className="relatorio-grafico-barra"
                    >
                      <title>
                        {`${item.rotulo}: ${formatarMoedaRelatorio(
                          item.valorVendas,
                        )} — ${item.pedidosConcluidos} pedidos concluídos`}
                      </title>
                    </rect>

                    <text
                      x={x + larguraBarra / 2}
                      y={base + 23}
                      textAnchor="middle"
                      className="relatorio-grafico-texto"
                    >
                      {item.rotulo}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="relatorio-grafico-legenda">
            <span className="relatorio-legenda-verde" />
            Vendas concluídas
          </div>
        </>
      )}
    </PainelRelatorio>
  );
}

/* 05. Vendas por canal */

function GraficoCanais({ canais, indicadores }) {
  const raio = 54;
  const circunferencia = 2 * Math.PI * raio;

  const totalVendas = indicadores.valorVendas;

  return (
    <PainelRelatorio
      titulo="Vendas por canal"
      descricao="Participação de cada canal nas vendas concluídas."
    >
      <div className="relatorio-canais-conteudo">
        <div className="relatorio-grafico-circular">
          <svg
            viewBox="0 0 150 150"
            role="img"
            aria-label="Distribuição das vendas por canal"
          >
            <circle
              cx="75"
              cy="75"
              r={raio}
              fill="none"
              stroke="var(--borda)"
              strokeWidth="20"
            />

            {totalVendas > 0 &&
              canais.map((canal, indice) => {
                const tamanho =
                  (canal.valorVendas / totalVendas) *
                  circunferencia;

                const deslocamento = canais
                  .slice(0, indice)
                  .reduce(
                    (total, anterior) =>
                      total +
                      (anterior.valorVendas / totalVendas) *
                        circunferencia,
                    0,
                  );

                if (tamanho <= 0) return null;

                return (
                  <circle
                    key={canal.id}
                    cx="75"
                    cy="75"
                    r={raio}
                    fill="none"
                    stroke={canal.cor}
                    strokeWidth="20"
                    strokeDasharray={`${tamanho} ${
                      circunferencia - tamanho
                    }`}
                    strokeDashoffset={-deslocamento}
                    transform="rotate(-90 75 75)"
                  >
                    <title>
                      {`${canal.nome}: ${formatarMoedaRelatorio(
                        canal.valorVendas,
                      )}`}
                    </title>
                  </circle>
                );
              })}

            <text
              x="75"
              y="73"
              textAnchor="middle"
              className="relatorio-circular-valor"
            >
              {indicadores.pedidosConcluidos}
            </text>

            <text
              x="75"
              y="89"
              textAnchor="middle"
              className="relatorio-circular-rotulo"
            >
              Concluídos
            </text>
          </svg>
        </div>

        <div className="relatorio-canais-legenda">
          {canais.map((canal) => (
            <div
              key={canal.id}
              className="relatorio-canal-item"
            >
              <span
                className="relatorio-canal-cor"
                style={{ backgroundColor: canal.cor }}
              />

              <div className="relatorio-canal-informacoes">
                <strong>{canal.nome}</strong>

                <span>
                  {formatarMoedaRelatorio(canal.valorVendas)}
                </span>
              </div>

              <span className="relatorio-canal-percentual">
                {formatarPercentualRelatorio(
                  canal.percentualVendas,
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {totalVendas === 0 && (
        <p className="relatorio-nota">
          Nenhuma venda com valor positivo no período.
        </p>
      )}
    </PainelRelatorio>
  );
}

/* 06. Resumo dos pedidos */

function ResumoPedidos({ resumo, indicadores }) {
  return (
    <PainelRelatorio
      titulo="Resumo dos pedidos"
      descricao="Distribuição dos pedidos por situação."
    >
      <div className="relatorio-resumo-total">
        <strong>{indicadores.totalPedidos}</strong>
        <span>Pedidos registrados</span>
      </div>

      <div className="relatorio-resumo-lista">
        {resumo.map((item) => (
          <div
            key={item.id}
            className="relatorio-resumo-item"
          >
            <div className="relatorio-resumo-informacoes">
              <span>
                <i style={{ backgroundColor: item.cor }} />
                {item.nome}
              </span>

              <strong>{item.quantidade}</strong>
            </div>

            <div className="relatorio-progresso">
              <div
                style={{
                  width: `${item.percentual}%`,
                  backgroundColor: item.cor,
                }}
              />
            </div>

            <span className="relatorio-resumo-percentual">
              {formatarPercentualRelatorio(item.percentual)}
            </span>
          </div>
        ))}
      </div>
    </PainelRelatorio>
  );
}

/* 07. Produtos mais vendidos */

function ProdutosMaisVendidos({ produtos, cobertura }) {
  const maiorQuantidade = Math.max(
    1,
    ...produtos.map((produto) => produto.quantidade),
  );

  return (
    <PainelRelatorio
      titulo="Produtos mais vendidos"
      descricao="Classificação dos cinco produtos com mais unidades vendidas."
    >
      {produtos.length === 0 ? (
        <EstadoVazio
          titulo="Nenhum produto registrado"
          mensagem="Não existem pedidos concluídos com itens detalhados no período."
        />
      ) : (
        <div className="relatorio-produtos-lista">
          {produtos.map((produto) => (
            <div
              key={produto.id}
              className="relatorio-produto"
            >
              <span className="relatorio-produto-posicao">
                {String(produto.posicao).padStart(2, "0")}
              </span>

              <div className="relatorio-produto-conteudo">
                <div className="relatorio-produto-informacoes">
                  <strong>{produto.nome}</strong>

                  <span>{produto.quantidade} un.</span>
                </div>

                <div className="relatorio-progresso">
                  <div
                    className="relatorio-produto-barra"
                    style={{
                      width: `${
                        (produto.quantidade / maiorQuantidade) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cobertura.pedidosSemItens > 0 && (
        <p className="relatorio-nota">
          {cobertura.pedidosComItens} de{" "}
          {cobertura.pedidosConcluidos} pedidos concluídos
          possuem itens detalhados. A classificação considera
          somente os produtos registrados.
        </p>
      )}
    </PainelRelatorio>
  );
}

/* 08. Avisos sobre os dados */

function AvisosRelatorios({ cobertura }) {
  return (
    <div className="relatorio-avisos">
      <div className="relatorio-aviso">
        <span aria-hidden="true">ⓘ</span>

        <p>
          Os valores representam vendas de pedidos concluídos,
          considerando a data de cadastro. Não representam
          necessariamente pagamentos recebidos ou lucro líquido.
        </p>
      </div>

      {cobertura.pedidosSemValor > 0 && (
        <div className="relatorio-aviso alerta">
          <span aria-hidden="true">!</span>

          <p>
            {cobertura.pedidosSemValor} pedido(s) concluído(s)
            não possuem valor válido e foram desconsiderados
            nos cálculos financeiros.
          </p>
        </div>
      )}

      {cobertura.pedidosSemData > 0 && (
        <div className="relatorio-aviso alerta">
          <span aria-hidden="true">!</span>

          <p>
            {cobertura.pedidosSemData} pedido(s) da consulta
            não possuem data válida e não aparecem no gráfico
            de evolução das vendas.
          </p>
        </div>
      )}
    </div>
  );
}

/* 09. Página principal */

function Relatorios() {
  const { pedidos } = usePedidos();

  const [filtros, setFiltros] = useState(() => ({
    ...filtrosIniciaisRelatorios,
  }));

  const relatorio = useMemo(
    () => gerarRelatorio(pedidos, filtros),
    [pedidos, filtros],
  );

  function alterarFiltro(campo, valor) {
    setFiltros((anteriores) => ({
      ...anteriores,
      [campo]: valor,
    }));
  }

  function limparFiltros() {
    setFiltros({ ...filtrosIniciaisRelatorios });
  }

  return (
    <main className="relatorio-pagina">
      <div className="relatorio-cabecalho">
        <div>
          <h1>Relatórios</h1>
          <p>
            Acompanhe os resultados e o desempenho das
            vendas do restaurante.
          </p>
        </div>

        <div className="relatorio-identificacao">
          <span aria-hidden="true">▥</span>
          Análise de desempenho
        </div>
      </div>

      <FiltrosRelatorios
        filtros={filtros}
        erros={relatorio.erros}
        onAlterar={alterarFiltro}
        onLimpar={limparFiltros}
      />

      {!relatorio.valido ? (
        <div className="relatorio-painel" role="status">
          <EstadoVazio
            titulo="Complete os filtros"
            mensagem="Informe um período válido para visualizar os resultados."
          />
        </div>
      ) : (
        <>
          <IndicadoresRelatorios
            indicadores={relatorio.indicadores}
          />

          {!relatorio.possuiPedidos && (
            <div className="relatorio-aviso" role="status">
              <span aria-hidden="true">ⓘ</span>

              <p>
                Nenhum pedido encontrado para os filtros
                selecionados. Experimente consultar outro
                período ou canal de venda.
              </p>
            </div>
          )}

          <div className="relatorio-graficos-grid">
            <GraficoEvolucao
              dados={relatorio.evolucaoVendas}
            />

            <GraficoCanais
              canais={relatorio.vendasPorCanal}
              indicadores={relatorio.indicadores}
            />
          </div>

          <div className="relatorio-detalhes-grid">
            <ResumoPedidos
              resumo={relatorio.resumoPedidos}
              indicadores={relatorio.indicadores}
            />

            <ProdutosMaisVendidos
              produtos={relatorio.produtosMaisVendidos}
              cobertura={relatorio.cobertura}
            />
          </div>

          <AvisosRelatorios
            cobertura={relatorio.cobertura}
          />
        </>
      )}
    </main>
  );
}

export default Relatorios;
