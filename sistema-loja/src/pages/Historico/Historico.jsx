import { useState } from "react";
import usePedidos from "../../contexts/usePedidos.js";
import Pagination from "../../components/common/Pagination.jsx";
import PedidoModal from "../../components/modals/PedidoModal.jsx";

import {
  filtrarHistoricoPedidos,
  calcularIndicadoresHistorico,
  listarCanaisHistorico,
  listarStatusHistorico,
  listarPeriodosHistorico,
  formatarDataHistorico,
  formatarValorHistorico,
} from "../../services/pedidosService.js";

import "./Historico.css";

/* 01. Configurações */

const PEDIDOS_POR_PAGINA = 6;

const FILTROS_INICIAIS = {
  pesquisa: "",
  canal: "todos",
  status: "todos",
  periodo: "todos",
  dataInicial: "",
  dataFinal: "",
};

const CLASSES_STATUS = {
  Pendente: "pendente",
  "Em preparo": "preparo",
  Pronto: "pronto",
  "Em entrega": "entrega",
  Entregue: "entregue",
  Cancelado: "cancelado",
  Finalizado: "finalizado",
};

const ICONES_CANAIS = {
  loja: "▣",
  website: "◎",
  ifood: "iF",
  "99food": "99",
};

/* 02. Indicadores */

function HistoricoIndicador({
  titulo,
  valor,
  descricao,
  icone,
  tipo,
}) {
  return (
    <article className={`historico-indicador ${tipo}`}>
      <div className="historico-indicador-cabecalho">
        <span className="historico-indicador-titulo">
          {titulo}
        </span>

        <span
          className="historico-indicador-icone"
          aria-hidden="true"
        >
          {icone}
        </span>
      </div>

      <strong className="historico-indicador-valor">
        {valor}
      </strong>

      <span className="historico-indicador-descricao">
        {descricao}
      </span>
    </article>
  );
}

/* 03. Campo de seleção */

function HistoricoSelect({
  id,
  titulo,
  valor,
  opcoes,
  onChange,
}) {
  return (
    <div className="historico-campo">
      <label htmlFor={id}>{titulo}</label>

      <select
        id={id}
        value={valor}
        onChange={(event) => onChange(event.target.value)}
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.nome}
          </option>
        ))}
      </select>
    </div>
  );
}

/* 04. Componente principal */

function Historico() {
  const { pedidos } = usePedidos();

  const [filtros, setFiltros] = useState({
    ...FILTROS_INICIAIS,
  });

  const [paginaAtual, setPaginaAtual] = useState(1);
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);

  /* 05. Consultas */

  const canais = listarCanaisHistorico();
  const statusDisponiveis = listarStatusHistorico();
  const periodos = listarPeriodosHistorico();

  const periodoInvalido =
    filtros.periodo === "personalizado" &&
    Boolean(filtros.dataInicial) &&
    Boolean(filtros.dataFinal) &&
    filtros.dataInicial > filtros.dataFinal;

  const pedidosFiltrados = periodoInvalido
    ? []
    : filtrarHistoricoPedidos(pedidos, filtros);

  const indicadores = calcularIndicadoresHistorico(
    pedidosFiltrados,
  );

  const totalPaginas = Math.max(
    1,
    Math.ceil(
      pedidosFiltrados.length / PEDIDOS_POR_PAGINA,
    ),
  );

  const paginaExibida = Math.min(
    paginaAtual,
    totalPaginas,
  );

  const indiceInicial =
    (paginaExibida - 1) * PEDIDOS_POR_PAGINA;

  const pedidosPaginados = pedidosFiltrados.slice(
    indiceInicial,
    indiceInicial + PEDIDOS_POR_PAGINA,
  );

  const possuiFiltros = Object.keys(FILTROS_INICIAIS).some(
    (campo) => filtros[campo] !== FILTROS_INICIAIS[campo],
  );

  /* 06. Controle dos filtros */

  const atualizarFiltro = (campo, valor) => {
    setFiltros((anteriores) => ({
      ...anteriores,
      [campo]: valor,
    }));

    setPaginaAtual(1);
  };

  const limparFiltros = () => {
    setFiltros({ ...FILTROS_INICIAIS });
    setPaginaAtual(1);
  };

  const alterarPeriodo = (periodo) => {
    setFiltros((anteriores) => ({
      ...anteriores,
      periodo,
      dataInicial: "",
      dataFinal: "",
    }));

    setPaginaAtual(1);
  };

  /* 07. Interface */

  return (
    <main className="historico-pagina">
      {/* Cabeçalho */}

      <header className="historico-cabecalho">
        <div>
          <h1>Histórico de Pedidos</h1>

          <p>
            Consulte e acompanhe os registros de todos
            os canais de venda do restaurante.
          </p>
        </div>

        <span className="historico-consulta">
          <span aria-hidden="true">◷</span>
          Modo de consulta
        </span>
      </header>

      {/* Indicadores */}

      <section
        className="historico-indicadores"
        aria-label="Indicadores do histórico"
      >
        <HistoricoIndicador
          titulo="Total de pedidos"
          valor={indicadores.totalPedidos}
          descricao="Registros encontrados"
          icone="▤"
          tipo="total"
        />

        <HistoricoIndicador
          titulo="Pedidos concluídos"
          valor={indicadores.pedidosConcluidos}
          descricao="Entregues e finalizados"
          icone="✓"
          tipo="concluidos"
        />

        <HistoricoIndicador
          titulo="Pedidos cancelados"
          valor={indicadores.pedidosCancelados}
          descricao="Registros de cancelamento"
          icone="×"
          tipo="cancelados"
        />
      </section>

      {/* Registros */}

      <section className="historico-painel">
        <header className="historico-painel-cabecalho">
          <div>
            <h2>Registros de pedidos</h2>

            <p>
              Utilize os filtros para localizar
              um pedido específico.
            </p>
          </div>
        </header>

        {/* Pesquisa e filtros */}

        <div className="historico-filtros">
          <div className="historico-campo historico-pesquisa">
            <label htmlFor="historico-pesquisa">
              Pesquisar pedido
            </label>

            <div className="historico-pesquisa-container">
              <span aria-hidden="true">⌕</span>

              <input
                id="historico-pesquisa"
                type="search"
                placeholder="Código ou nome do cliente..."
                value={filtros.pesquisa}
                onChange={(event) =>
                  atualizarFiltro(
                    "pesquisa",
                    event.target.value,
                  )
                }
              />
            </div>
          </div>

          <HistoricoSelect
            id="historico-canal"
            titulo="Canal de venda"
            valor={filtros.canal}
            opcoes={canais}
            onChange={(valor) =>
              atualizarFiltro("canal", valor)
            }
          />

          <HistoricoSelect
            id="historico-status"
            titulo="Status"
            valor={filtros.status}
            opcoes={statusDisponiveis}
            onChange={(valor) =>
              atualizarFiltro("status", valor)
            }
          />

          <HistoricoSelect
            id="historico-periodo"
            titulo="Período"
            valor={filtros.periodo}
            opcoes={periodos}
            onChange={alterarPeriodo}
          />
        </div>

        {/* Período personalizado */}

        {filtros.periodo === "personalizado" && (
          <div className="historico-periodo-personalizado">
            <div className="historico-campo">
              <label htmlFor="historico-data-inicial">
                Data inicial
              </label>

              <input
                id="historico-data-inicial"
                type="date"
                value={filtros.dataInicial}
                max={filtros.dataFinal || undefined}
                onChange={(event) =>
                  atualizarFiltro(
                    "dataInicial",
                    event.target.value,
                  )
                }
              />
            </div>

            <div className="historico-campo">
              <label htmlFor="historico-data-final">
                Data final
              </label>

              <input
                id="historico-data-final"
                type="date"
                value={filtros.dataFinal}
                min={filtros.dataInicial || undefined}
                onChange={(event) =>
                  atualizarFiltro(
                    "dataFinal",
                    event.target.value,
                  )
                }
              />
            </div>

            {periodoInvalido && (
              <p className="historico-erro" role="alert">
                A data inicial não pode ser posterior
                à data final.
              </p>
            )}
          </div>
        )}

        {/* Resultado dos filtros */}

        <div className="historico-resultado">
          <span aria-live="polite">
            <strong>{pedidosFiltrados.length}</strong>{" "}
            registro(s) encontrado(s)
          </span>

          <button
            type="button"
            className="historico-limpar-filtros"
            onClick={limparFiltros}
            disabled={!possuiFiltros}
          >
            <span aria-hidden="true">↺</span>
            Limpar filtros
          </button>
        </div>

        {/* Tabela */}

        <div className="historico-tabela-container">
          <table className="historico-tabela">
            <thead>
              <tr>
                <th scope="col">Pedido</th>
                <th scope="col">Cliente</th>
                <th scope="col">Canal de venda</th>
                <th scope="col">Data e horário</th>
                <th scope="col">Valor total</th>
                <th scope="col">Status</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>

            <tbody>
              {pedidosPaginados.length > 0 ? (
                pedidosPaginados.map((pedido) => (
                  <tr key={`${pedido.canal}-${pedido.id}`}>
                    <td>
                      <strong className="historico-codigo">
                        {pedido.id}
                      </strong>
                    </td>

                    <td>
                      <span className="historico-cliente">
                        {pedido.cliente || "Não informado"}
                      </span>
                    </td>

                    <td>
                      <span className="historico-canal">
                        <span
                          className={`historico-canal-icone canal-${pedido.canal}`}
                          aria-hidden="true"
                        >
                          {ICONES_CANAIS[pedido.canal] || "•"}
                        </span>

                        {pedido.nomeCanal}
                      </span>
                    </td>

                    <td>
                      <div className="historico-data">
                        <strong>
                          {formatarDataHistorico(
                            pedido.dataCadastro,
                          )}
                        </strong>

                        <span>
                          {pedido.horario || "Não informado"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <strong className="historico-valor">
                        {formatarValorHistorico(pedido.valor)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`historico-status status-${
                          CLASSES_STATUS[pedido.status] ||
                          "desconhecido"
                        }`}
                      >
                        <span aria-hidden="true" />

                        {pedido.status || "Não informado"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="historico-visualizar"
                        onClick={() =>
                          setPedidoSelecionado(pedido)
                        }
                        aria-label={`Visualizar pedido ${pedido.id}`}
                        title="Visualizar detalhes"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>

                        Visualizar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>
                    <div className="historico-vazio">
                      <span
                        className="historico-vazio-icone"
                        aria-hidden="true"
                      >
                        ⌕
                      </span>

                      <h3>Nenhum pedido encontrado</h3>

                      <p>
                        {periodoInvalido
                          ? "Verifique as datas selecionadas."
                          : "Não existem registros correspondentes aos filtros selecionados."}
                      </p>

                      {possuiFiltros && (
                        <button
                          type="button"
                          onClick={limparFiltros}
                        >
                          Limpar filtros
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação */}

        {pedidosFiltrados.length > 0 && (
          <footer className="historico-paginacao">
            <span>
              Exibindo {indiceInicial + 1}–
              {Math.min(
                indiceInicial + PEDIDOS_POR_PAGINA,
                pedidosFiltrados.length,
              )}{" "}
              de {pedidosFiltrados.length} registros
            </span>

            {totalPaginas > 1 && (
              <Pagination
                paginaAtual={paginaExibida}
                totalPaginas={totalPaginas}
                onPageChange={setPaginaAtual}
              />
            )}
          </footer>
        )}
      </section>

      {/* Aviso */}

      <div className="historico-observacao">
        <span aria-hidden="true">ⓘ</span>

        <p>
          Os registros desta página são destinados
          exclusivamente à consulta. Para gerenciar
          um pedido, acesse a página Pedidos.
        </p>
      </div>

      {/* Modal de detalhes */}

      {pedidoSelecionado && (
        <PedidoModal
          pedido={pedidoSelecionado}
          canal={pedidoSelecionado.nomeCanal}
          podeEditar={false}
          onClose={() => setPedidoSelecionado(null)}
        />
      )}
    </main>
  );
}

export default Historico;
