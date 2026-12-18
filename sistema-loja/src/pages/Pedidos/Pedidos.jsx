import { useCallback, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Pedidos.css";
import PedidoModal from "../../components/modals/PedidoModal.jsx";
import NovoPedidoModal from "../../components/modals/NovoPedidoModal.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import Toast from "../../components/common/Toast.jsx";
import usePedidos from "../../contexts/usePedidos.js";
import useHorarios from "../../contexts/useHorarios.js";

import {
  listarPedidosPorCanal,
  contarPedidosPorCanal,
} from "../../services/pedidosService.js";

/* 01. Configurações */
const canais = [
  {
    id: "loja",
    nome: "Pedidos da Loja",
    icone: "📋",
  },
  {
    id: "website",
    nome: "Web Site App",
    icone: "🌐",
  },
  {
    id: "ifood",
    nome: "iFood",
    icone: "🛍️",
  },
  {
    id: "99food",
    nome: "99Food",
    icone: "🛵",
  },
];

const PEDIDOS_POR_PAGINA = 2;
const CANAIS_EDITAVEIS = ["loja", "website"];
const STATUS_DISPONIVEIS = [
  "Pendente",
  "Em preparo",
  "Pronto",
  "Em entrega",
  "Entregue",
  "Cancelado",
  "Finalizado",
  "Não entregue",
];

/* 02. Funções auxiliares */
const formatarMoeda = (valor) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
};

const gerarClasseStatus = (status) => {
  return status
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
};

/* 03. Componente principal */
function Pedidos() {
  const location = useLocation();

  const [canalAtivo, setCanalAtivo] = useState(() => {
    const canalSolicitado = location.state?.canal;

    return canais.some((canal) => canal.id === canalSolicitado)
      ? canalSolicitado
      : "website";
  });
  const [novoPedidoAberto, setNovoPedidoAberto] = useState(false);
  const {
    pedidos,
    carregando,
    erro: erroCarregamento,
    cadastrarPedido,
    salvarPedido,
    alterarStatus: alterarStatusNaApi,
  } = usePedidos();
  const { horarios } = useHorarios();
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);
  const [pedidoEmEdicao, setPedidoEmEdicao] = useState(null);
  const [pesquisa, setPesquisa] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [notificacao, setNotificacao] = useState(null);
  const contadorNotificacoes = useRef(0);

  /* 04. Controle das notificações */
  const exibirNotificacao = useCallback(
    ({ tipo = "sucesso", titulo, mensagem, duracao = 5000 }) => {
      contadorNotificacoes.current += 1;

      setNotificacao({
        id: contadorNotificacoes.current,
        tipo,
        titulo,
        mensagem,
        duracao,
      });
    },
    [],
  );

  const fecharNotificacao = useCallback(() => {
    setNotificacao(null);
  }, []);

  /* 05. Canal e filtros */
  const canalSelecionado = canais.find((canal) => canal.id === canalAtivo);

  const pedidosDoCanal = listarPedidosPorCanal(pedidos, canalAtivo);

  const pedidosFiltrados = pedidosDoCanal.filter((pedido) => {
    const termo = pesquisa.trim().toLocaleLowerCase("pt-BR");

    const correspondePesquisa =
      pedido.id.toLocaleLowerCase("pt-BR").includes(termo) ||
      pedido.cliente.toLocaleLowerCase("pt-BR").includes(termo);

    const correspondeStatus =
      filtroStatus === "Todos" || pedido.status === filtroStatus;

    return correspondePesquisa && correspondeStatus;
  });

  /* 06. Paginação */
  const totalPaginas = Math.ceil(pedidosFiltrados.length / PEDIDOS_POR_PAGINA);

  const paginaSegura = Math.min(
    Math.max(1, paginaAtual),
    Math.max(1, totalPaginas),
  );

  const indiceInicial = (paginaSegura - 1) * PEDIDOS_POR_PAGINA;

  const pedidosPaginados = pedidosFiltrados.slice(
    indiceInicial,
    indiceInicial + PEDIDOS_POR_PAGINA,
  );

  /* 07. Atualização do status (API) */
  const atualizarStatus = async (idPedido, novoStatus) => {
    const pedido = pedidosDoCanal.find((item) => item.id === idPedido);

    if (!pedido || pedido.status === novoStatus) return;

    let motivo = null;

    if (novoStatus === "Cancelado" || novoStatus === "Não entregue") {
      motivo = window.prompt(
        novoStatus === "Cancelado"
          ? `Informe o motivo do cancelamento do pedido ${idPedido}:`
          : `Informe o motivo da entrega não realizada (${idPedido}):`,
      );

      if (!motivo || !motivo.trim()) return;
      motivo = motivo.trim();
    }

    try {
      await alterarStatusNaApi(pedido, novoStatus, motivo);
    } catch (falha) {
      exibirNotificacao({
        tipo: "erro",
        titulo: "Não foi possível alterar o status!",
        mensagem: falha.message,
        duracao: 7000,
      });
      return;
    }

    setPedidoSelecionado((anterior) =>
      anterior?.id === idPedido ? { ...anterior, status: novoStatus } : anterior,
    );
  };

  /* 08. Edição e salvamento */
  const abrirEdicaoPedido = () => {
    if (!pedidoSelecionado || !CANAIS_EDITAVEIS.includes(canalAtivo)) {
      return;
    }

    setPedidoEmEdicao(pedidoSelecionado);
    setPedidoSelecionado(null);
    setNovoPedidoAberto(false);
  };

  const salvarEdicaoPedido = async (idPedido, dadosAtualizados) => {
    if (
      !CANAIS_EDITAVEIS.includes(canalAtivo) ||
      !pedidoEmEdicao ||
      pedidoEmEdicao.id !== idPedido
    ) {
      return "Pedido não encontrado para edição.";
    }

    try {
      await salvarPedido(pedidoEmEdicao, dadosAtualizados);
    } catch (falha) {
      exibirNotificacao({
        tipo: "erro",
        titulo: "Erro ao salvar!",
        mensagem: falha.message,
        duracao: 7000,
      });
      return falha.message;
    }

    exibirNotificacao({
      tipo: "sucesso",
      titulo: "Pedido atualizado!",
      mensagem: `As alterações do pedido ${idPedido} foram salvas com sucesso.`,
      duracao: 5000,
    });

    return true;
  };

  /* 09. Cadastro de novos pedidos (API) */
  const receberNovoPedido = async (dadosPedido) => {
    let novoPedido;

    try {
      novoPedido = await cadastrarPedido(dadosPedido);
    } catch (falha) {
      exibirNotificacao({
        tipo: "erro",
        titulo: "Erro ao cadastrar!",
        mensagem: falha.message,
        duracao: 8000,
      });
      // Se o pedido foi criado mas o pagamento falhou, fecha o formulário mesmo assim.
      return /cadastrado, mas/.test(falha.message) ? true : falha.message;
    }

    setCanalAtivo("loja");
    setPesquisa("");
    setFiltroStatus("Todos");
    setPaginaAtual(1);
    setPedidoSelecionado(null);

    exibirNotificacao({
      tipo: "sucesso",
      titulo: "Pedido cadastrado!",
      mensagem: `O pedido ${novoPedido.codigo} foi cadastrado com sucesso.`,
      duracao: 5000,
    });

    return true;
  };

  /* 10. Controle do formulário */
  const abrirNovoPedido = () => {
    setPedidoEmEdicao(null);
    setPedidoSelecionado(null);
    setNovoPedidoAberto(true);
  };

  const fecharFormularioPedido = () => {
    setNovoPedidoAberto(false);
    setPedidoEmEdicao(null);
  };

  /* 11. Controle dos filtros */
  const alterarCanal = (novoCanal) => {
    setCanalAtivo(novoCanal);
    setPaginaAtual(1);
    setPedidoSelecionado(null);
  };

  const alterarPesquisa = (valor) => {
    setPesquisa(valor);
    setPaginaAtual(1);
  };

  const alterarFiltroStatus = (valor) => {
    setFiltroStatus(valor);
    setPaginaAtual(1);
  };

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroStatus("Todos");
    setPaginaAtual(1);
  };

  /* 12. Interface */
  if (carregando) {
    return (
      <main className="pedidos-page">
        <p role="status">Carregando pedidos...</p>
      </main>
    );
  }

  return (
    <main className="pedidos-page">
      {erroCarregamento && (
        <div className="pedidos-alerta-erro" role="alert">
          Não foi possível carregar os pedidos da API: {erroCarregamento}
        </div>
      )}

      {/* Cabeçalho */}
      <section className="pedidos-cabecalho">
        <div className="pedidos-cabecalho-texto">
          <h1>Gerenciamento de Pedidos</h1>
          <p>
            Acompanhe os pedidos recebidos pelos canais de venda do restaurante.
          </p>
        </div>

        <button
          type="button"
          className="pedidos-novo-botao"
          onClick={abrirNovoPedido}
        >
          <span className="pedidos-novo-icone" aria-hidden="true">
            +
          </span>
          Novo Pedido
        </button>
      </section>

      {/* Canais de venda */}
      <section className="pedidos-canais" aria-label="Canais de venda">
        <div
          className="pedidos-abas"
          role="group"
          aria-label="Selecionar canal"
        >
          {canais.map((canal) => (
            <button
              key={canal.id}
              type="button"
              className={`pedidos-aba ${
                canalAtivo === canal.id ? "ativa" : ""
              }`}
              onClick={() => alterarCanal(canal.id)}
              aria-pressed={canalAtivo === canal.id}
            >
              <span aria-hidden="true">{canal.icone}</span>
              <span>{canal.nome}</span>
              <span className="pedidos-aba-contador">
                {contarPedidosPorCanal(pedidos, canal.id)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Conteúdo dos pedidos */}
      <section className="pedidos-conteudo" aria-labelledby="pedidos-titulo">
        <div className="pedidos-tabela-cabecalho">
          <div>
            <h2 id="pedidos-titulo">Pedidos — {canalSelecionado.nome}</h2>
            <p>
              Exibindo {pedidosFiltrados.length} de {pedidosDoCanal.length}{" "}
              pedido(s) neste canal.
            </p>
          </div>
        </div>

        {/* Pesquisa e filtros */}
        <div className="pedidos-filtros">
          <div className="pedidos-pesquisa">
            <label htmlFor="pesquisa-pedidos">Pesquisar pedido</label>
            <input
              id="pesquisa-pedidos"
              type="search"
              placeholder="Número do pedido ou cliente..."
              value={pesquisa}
              onChange={(event) => alterarPesquisa(event.target.value)}
            />
          </div>

          <div className="pedidos-filtro-status">
            <label htmlFor="filtro-status">Filtrar por status</label>
            <select
              id="filtro-status"
              value={filtroStatus}
              onChange={(event) => alterarFiltroStatus(event.target.value)}
            >
              <option value="Todos">Todos os status</option>

              {STATUS_DISPONIVEIS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="pedidos-limpar-filtros"
            onClick={limparFiltros}
            disabled={!pesquisa && filtroStatus === "Todos"}
          >
            Limpar filtros
          </button>
        </div>

        {/* Tabela de pedidos */}
        <div className="pedidos-tabela-container">
          <table className="pedidos-tabela">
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
              {pedidosPaginados.map((pedido) => (
                <tr key={pedido.id}>
                  <td className="pedido-numero">{pedido.id}</td>
                  <td>{pedido.cliente}</td>
                  <td>{pedido.horario}</td>
                  <td>{formatarMoeda(pedido.valor)}</td>
                  <td>
                    <select
                      className={`pedido-status-select status-${gerarClasseStatus(
                        pedido.status,
                      )}`}
                      value={pedido.status}
                      onChange={(event) =>
                        atualizarStatus(pedido.id, event.target.value)
                      }
                      aria-label={`Alterar status do pedido ${pedido.id}`}
                    >
                      {STATUS_DISPONIVEIS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="pedido-acao"
                      onClick={() => setPedidoSelecionado(pedido)}
                    >
                      Visualizar
                    </button>
                  </td>
                </tr>
              ))}

              {pedidosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="pedidos-sem-resultados">
                    Nenhum pedido encontrado para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          paginaAtual={paginaSegura}
          totalPaginas={totalPaginas}
          onPageChange={setPaginaAtual}
        />

        <p className="pedidos-aviso-demo">
          Pedidos sincronizados com a API em tempo real. Valores, promoções e
          taxas são sempre confirmados pelo servidor.
        </p>
      </section>

      {/* Modal de visualização */}
      <PedidoModal
        pedido={pedidoSelecionado}
        canal={canalSelecionado.nome}
        podeEditar={CANAIS_EDITAVEIS.includes(canalAtivo)}
        onClose={() => setPedidoSelecionado(null)}
        onEditar={abrirEdicaoPedido}
      />

      {/* Modal de cadastro e edição */}
      {(novoPedidoAberto || pedidoEmEdicao !== null) && (
        <NovoPedidoModal
          key={pedidoEmEdicao?.id ?? "novo-pedido"}
          aberto={true}
          pedidos={pedidos}
          horarios={horarios}
          pedidoEmEdicao={pedidoEmEdicao}
          onSalvarEdicao={salvarEdicaoPedido}
          onCadastrarPedido={receberNovoPedido}
          onClose={fecharFormularioPedido}
        />
      )}

      {/* Notificação flutuante */}
      {notificacao && (
        <Toast
          key={notificacao.id}
          tipo={notificacao.tipo}
          titulo={notificacao.titulo}
          mensagem={notificacao.mensagem}
          duracao={notificacao.duracao}
          onClose={fecharNotificacao}
        />
      )}
    </main>
  );
}

export default Pedidos;
