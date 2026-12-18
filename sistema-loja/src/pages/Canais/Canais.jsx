import { useState } from "react";
import { Link } from "react-router-dom";
import usePedidos from "../../contexts/usePedidos.js";
import useConfiguracoes from "../../contexts/useConfiguracoes.js";
import PedidoModal from "../../components/modals/PedidoModal.jsx";
import { listarPedidosPorCanal } from "../../services/pedidosService.js";
import "./Canais.css";

/* 01. Configuração dos canais */

const canaisVenda = [
  {
    id: "website",
    nome: "Web Site App",
    icone: "◎",
    tipo: "Canal próprio",
    status: "Operacional",
    descricao: "Pedidos realizados pelo site do restaurante.",
    classe: "website",
    rota: "/canais/website",
  },
  {
    id: "loja",
    nome: "Pedidos da Loja",
    icone: "▤",
    tipo: "Canal interno",
    status: "Operacional",
    descricao: "Pedidos cadastrados diretamente pelos funcionários.",
    classe: "loja",
    rota: "/pedidos",
  },
  {
    id: "ifood",
    nome: "iFood",
    icone: "iFood",
    tipo: "Canal externo",
    status: "Não conectado",
    descricao: "Pedidos recebidos pela plataforma iFood.",
    classe: "ifood",
    rota: "/canais/ifood",
  },
  {
    id: "99food",
    nome: "99Food",
    icone: "99",
    tipo: "Canal externo",
    status: "Não conectado",
    descricao: "Pedidos recebidos pela plataforma 99Food.",
    classe: "food99",
    rota: "/canais/99food",
  },
];

/* 02. Funções auxiliares */

const moeda = (valor) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

function calcularIndicadores(listaPedidos) {
  const pedidosValidos = listaPedidos.filter(
    (pedido) => pedido.status !== "Cancelado",
  );

  const valorCentavos = pedidosValidos.reduce(
    (total, pedido) =>
      total + Math.round((Number(pedido.valor) || 0) * 100),
    0,
  );

  return {
    quantidade: listaPedidos.length,
    validos: pedidosValidos.length,
    finalizados: listaPedidos.filter(
      (pedido) => pedido.status === "Finalizado",
    ).length,
    cancelados: listaPedidos.filter(
      (pedido) => pedido.status === "Cancelado",
    ).length,
    valor: valorCentavos / 100,
    ticketMedio: pedidosValidos.length
      ? valorCentavos / 100 / pedidosValidos.length
      : 0,
  };
}

function classeStatusCanal(canal) {
  if (canal.id === "loja") {
    return "canais-status-operacional";
  }

  if (canal.id === "website") {
    return "canais-status-pendente";
  }

  return "canais-status-desconectado";
}

function classeStatusPedido(status) {
  return String(status ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
}

/* 03. Componentes compartilhados */

function Indicadores({ indicadores }) {
  return (
    <section
      className="canais-indicadores"
      aria-label="Indicadores do canal"
    >
      {indicadores.map((indicador) => (
        <article
          className="canais-indicador"
          key={indicador.titulo}
        >
          <div className="canais-indicador-topo">
            <span>{indicador.titulo}</span>
            <span
              className="canais-indicador-icone"
              aria-hidden="true"
            >
              {indicador.icone}
            </span>
          </div>

          <strong>{indicador.valor}</strong>
        </article>
      ))}
    </section>
  );
}

function LogoCanal({ canal }) {
  return (
    <div
      className={`canais-logo canais-logo-${canal.classe}`}
      aria-hidden="true"
    >
      {canal.icone}
    </div>
  );
}

function StatusCanal({ canal }) {
  return (
    <span
      className={`canais-status ${classeStatusCanal(canal)}`}
    >
      {canal.status}
    </span>
  );
}

/* 04. Página principal */

export default function Canais() {
  const { pedidos } = usePedidos();

  const todosPedidos = canaisVenda.flatMap((canal) =>
    listarPedidosPorCanal(pedidos, canal.id),
  );

  const indicadoresGerais = calcularIndicadores(todosPedidos);

  const canais = canaisVenda.map((canal) => ({
    ...canal,
    indicadores: calcularIndicadores(
      listarPedidosPorCanal(pedidos, canal.id),
    ),
  }));

  const indicadores = [
    {
      titulo: "Canais cadastrados",
      valor: canais.length,
      icone: "◈",
    },
    {
      titulo: "Canais operacionais",
      valor: canais.filter(
        (canal) => canal.status === "Operacional",
      ).length,
      icone: "✓",
    },
    {
      titulo: "Pedidos registrados",
      valor: indicadoresGerais.quantidade,
      icone: "▤",
    },
    {
      titulo: "Valor dos pedidos",
      valor: moeda(indicadoresGerais.valor),
      icone: "R$",
    },
  ];

  return (
    <div className="canais-pagina">
      <header className="canais-cabecalho">
        <div>
          <h1>Canais de Venda</h1>
          <p>
            Gerencie e acompanhe os canais de venda do restaurante.
          </p>
        </div>

        <span
          className="canais-cabecalho-icone"
          aria-hidden="true"
        >
          ◈
        </span>
      </header>

      <Indicadores indicadores={indicadores} />

      <section className="canais-secao">
        <div className="canais-secao-titulo">
          <h2>Meus canais de venda</h2>
          <p>
            Selecione um canal para acessar seu gerenciamento.
          </p>
        </div>

        <div className="canais-grid">
          {canais.map((canal) => (
            <article
              key={canal.id}
              className="canais-card"
            >
              <div className="canais-card-topo">
                <LogoCanal canal={canal} />
                <StatusCanal canal={canal} />
              </div>

              <div className="canais-card-info">
                <h3>{canal.nome}</h3>
                <span>{canal.tipo}</span>
                <p>{canal.descricao}</p>
              </div>

              <div className="canais-card-dados">
                <div>
                  <span>Pedidos</span>
                  <strong>
                    {canal.indicadores.quantidade}
                  </strong>
                </div>

                <div>
                  <span>Valor dos pedidos</span>
                  <strong>
                    {moeda(canal.indicadores.valor)}
                  </strong>
                </div>
              </div>

              <Link
                to={canal.rota}
                state={
                  canal.id === "loja"
                    ? { canal: "loja" }
                    : undefined
                }
                className="canais-card-botao"
              >
                {canal.id === "loja"
                  ? "Acessar pedidos"
                  : "Gerenciar canal"}

                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <div className="canais-painel-aviso">
        <span aria-hidden="true">ⓘ</span>

        <div>
          <strong>Informações sobre os canais</strong>
          <p>
            Os canais externos ainda não possuem integração
            real. Os indicadores são calculados a partir dos
            pedidos registrados no sistema.
          </p>
        </div>
      </div>

      <p className="canais-observacao">
        Os valores e o ticket médio desconsideram pedidos
        cancelados.
      </p>
    </div>
  );
}

/* 05. Página individual compartilhada */

export function CanalIndividual({ canalId }) {
  const { pedidos } = usePedidos();

  const [pedidoSelecionado, setPedidoSelecionado] =
    useState(null);

  const { configuracoes, alterarRecebimentoSite } = useConfiguracoes();
  const receberPedidos =
    configuracoes.funcionamento?.fechamentoTemporario !== true;
  const [salvandoRecebimento, setSalvandoRecebimento] = useState(false);

  const [erroConfiguracao, setErroConfiguracao] =
    useState("");

  const canal = canaisVenda.find(
    (item) => item.id === canalId,
  );

  if (!canal) {
    return (
      <div className="canais-pagina">
        <h1>Canal não encontrado</h1>
        <Link to="/canais" className="canais-voltar">
          ← Voltar para Canais de Venda
        </Link>
      </div>
    );
  }

  const pedidosDoCanal = listarPedidosPorCanal(
    pedidos,
    canalId,
  );

  const dados = calcularIndicadores(pedidosDoCanal);
  const pedidosExibidos = pedidosDoCanal.slice(0, 5);

  const indicadores = [
    {
      titulo: "Pedidos registrados",
      valor: dados.quantidade,
      icone: "▤",
    },
    {
      titulo: "Pedidos finalizados",
      valor: dados.finalizados,
      icone: "✓",
    },
    {
      titulo: "Pedidos cancelados",
      valor: dados.cancelados,
      icone: "×",
    },
    {
      titulo: "Valor dos pedidos",
      valor: moeda(dados.valor),
      icone: "R$",
    },
  ];

  const alterarRecebimento = async () => {
    setSalvandoRecebimento(true);
    try {
      await alterarRecebimentoSite(!receberPedidos);
      setErroConfiguracao("");
    } catch (falha) {
      setErroConfiguracao(
        falha.message || "Não foi possível salvar a configuração.",
      );
    } finally {
      setSalvandoRecebimento(false);
    }
  };

  return (
    <div className="canais-pagina">
      <Link to="/canais" className="canais-voltar">
        <span aria-hidden="true">←</span>
        Voltar para Canais de Venda
      </Link>

      {/* Cabeçalho do canal */}
      <header className="canais-individual-cabecalho">
        <LogoCanal canal={canal} />

        <div className="canais-individual-titulo">
          <h1>{canal.nome}</h1>
          <p>{canal.descricao}</p>
          <StatusCanal canal={canal} />
        </div>
      </header>

      <Indicadores indicadores={indicadores} />

      {/* Configurações */}
      <section className="canais-painel">
        <div className="canais-secao-titulo">
          <h2>Configuração do canal</h2>
          <p>
            Gerencie as configurações e consulte a integração.
          </p>
        </div>

        {canalId === "website" ? (
          <>
            <div className="canais-configuracao-linha">
              <div>
                <h3>Receber novos pedidos</h3>
                <p>
                  {receberPedidos
                    ? "Recebimento habilitado"
                    : "Recebimento pausado"}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={receberPedidos}
                aria-label="Receber novos pedidos"
                className={`canais-switch ${
                  receberPedidos ? "canais-switch-ativo" : ""
                }`}
                disabled={salvandoRecebimento}
                onClick={alterarRecebimento}
              >
                <span />
              </button>
            </div>

            {erroConfiguracao && (
              <p className="canais-configuracao-erro" role="alert">
                {erroConfiguracao}
              </p>
            )}

            <div className="canais-painel-aviso">
              <span aria-hidden="true">ⓘ</span>

              <div>
                <strong>Recebimento pelo site</strong>
                <p>
                  Ao pausar, o Web Site App deixa de aceitar novos
                  pedidos (a API recusa o checkout). Os horários
                  configurados são preservados.
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="canais-configuracao-linha">
              <div>
                <h3>Integração com {canal.nome}</h3>
                <p>Conexão externa ainda não configurada.</p>
              </div>

              <StatusCanal canal={canal} />
            </div>

            <button
              type="button"
              className="canais-conectar-botao"
              disabled
            >
              Conectar plataforma
            </button>

            <div className="canais-painel-aviso">
              <span aria-hidden="true">ⓘ</span>

              <div>
                <strong>Integração futura</strong>
                <p>
                  A conexão dependerá da API oficial e das
                  permissões disponibilizadas pela plataforma.
                </p>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Pedidos do canal */}
      <section className="canais-painel">
        <div className="canais-tabela-cabecalho">
          <div className="canais-secao-titulo">
            <h2>Pedidos do canal</h2>
            <p>
              Exibindo {pedidosExibidos.length} de{" "}
              {pedidosDoCanal.length} pedido(s).
            </p>
          </div>

          <Link
            to="/pedidos"
            state={{ canal: canalId }}
            className="canais-link-pedidos"
          >
            Ver todos os pedidos →
          </Link>
        </div>

        <div className="canais-tabela-container">
          <table className="canais-tabela">
            <thead>
              <tr>
                <th scope="col">Nº Pedido</th>
                <th scope="col">Cliente</th>
                <th scope="col">Horário</th>
                <th scope="col">Valor</th>
                <th scope="col">Status</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>

            <tbody>
              {pedidosExibidos.map((pedido) => (
                <tr key={pedido.id}>
                  <td className="canais-pedido-numero">
                    {pedido.id}
                  </td>
                  <td>{pedido.cliente}</td>
                  <td>{pedido.horario}</td>
                  <td>{moeda(pedido.valor)}</td>

                  <td>
                    <span
                      className={`canais-pedido-status canais-pedido-${classeStatusPedido(
                        pedido.status,
                      )}`}
                    >
                      {pedido.status}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="canais-visualizar-botao"
                      onClick={() =>
                        setPedidoSelecionado(pedido)
                      }
                    >
                      Visualizar
                    </button>
                  </td>
                </tr>
              ))}

              {pedidosExibidos.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="canais-tabela-vazia"
                  >
                    Nenhum pedido registrado neste canal.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="canais-observacao">
        iFood e 99Food ainda não estão conectados: os pedidos dessas
        plataformas são registrados manualmente pela loja.
      </p>

      <PedidoModal
        pedido={pedidoSelecionado}
        canal={canal.nome}
        podeEditar={false}
        onClose={() => setPedidoSelecionado(null)}
      />
    </div>
  );
}
