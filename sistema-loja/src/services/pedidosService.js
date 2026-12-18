import { pedidosIniciais } from "../data/pedidos.js";
import { horariosIniciais } from "../data/horarios.js";
import { configuracoesIniciais } from "../data/configuracoes.js";

import {
  verificarModalidadeAtiva,
  verificarPagamentoAtivo,
} from "./configuracoesService.js";

import {
  listarHorariosComDisponibilidade,
  calcularIndicadoresHorarios,
  verificarDisponibilidadeHorario as verificarHorarioConfigurado,
} from "./horariosService.js";

/* 01. Configurações */
const CANAL_CADASTRO = "loja";
const PREFIXO_PEDIDO_LOJA = "LOJ";
const TAMANHO_NUMERO_PEDIDO = 3;
const CANAIS_EDITAVEIS = ["loja", "website"];
const TIPOS_ATENDIMENTO = ["entrega", "retirada", "local"];

const STATUS_DISPONIVEIS = [
  "Pendente",
  "Em preparo",
  "Pronto",
  "Em entrega",
  "Entregue",
  "Cancelado",
  "Finalizado",
];

/* 02. Controle da data de finalização */
function definirDataFinalizacao(
  pedidoOriginal,
  novoStatus,
  dataFinalizacao = null,
) {
  if (novoStatus !== "Finalizado") {
    return null;
  }

  if (
    pedidoOriginal.status === "Finalizado" &&
    pedidoOriginal.dataFinalizacao &&
    Number.isFinite(new Date(pedidoOriginal.dataFinalizacao).getTime())
  ) {
    return pedidoOriginal.dataFinalizacao;
  }

  if (dataFinalizacao && Number.isFinite(new Date(dataFinalizacao).getTime())) {
    return new Date(dataFinalizacao).toISOString();
  }

  return new Date().toISOString();
}

/* 03. Consultas de pedidos */
export function listarPedidos() {
  return structuredClone(pedidosIniciais);
}

export function listarPedidosPorCanal(pedidos, canal) {
  return pedidos[canal] ?? [];
}

export function buscarPedidoPorId(pedidos, idPedido) {
  return (
    Object.values(pedidos)
      .flat()
      .find((pedido) => pedido.id === idPedido) ?? null
  );
}

export function contarPedidosPorCanal(pedidos, canal) {
  return listarPedidosPorCanal(pedidos, canal).length;
}

/* 04. Geração da identificação dos pedidos */
export function gerarIdPedidoLoja(pedidos) {
  if (
    !pedidos ||
    typeof pedidos !== "object" ||
    !Array.isArray(pedidos[CANAL_CADASTRO])
  ) {
    return null;
  }

  const pedidosExistentes = Object.values(pedidos)
    .filter((lista) => Array.isArray(lista))
    .flat();

  const padraoIdentificacao = new RegExp(`^${PREFIXO_PEDIDO_LOJA}-(\\d+)$`);

  const maiorNumero = pedidosExistentes.reduce((maior, pedido) => {
    if (typeof pedido?.id !== "string") {
      return maior;
    }

    const correspondencia = pedido.id.match(padraoIdentificacao);

    if (!correspondencia) {
      return maior;
    }

    const numero = Number(correspondencia[1]);

    if (!Number.isSafeInteger(numero)) {
      return maior;
    }

    return Math.max(maior, numero);
  }, 0);

  const proximoNumero = maiorNumero + 1;

  if (!Number.isSafeInteger(proximoNumero)) {
    return null;
  }

  const numeroFormatado = String(proximoNumero).padStart(
    TAMANHO_NUMERO_PEDIDO,
    "0",
  );

  return `${PREFIXO_PEDIDO_LOJA}-${numeroFormatado}`;
}

/* Validação das configurações operacionais */
function permiteConfiguracoesPedido(
  configuracoes,
  pedido,
  pedidoOriginal = null,
) {
  const modalidadePermitida =
    verificarModalidadeAtiva(configuracoes, pedido.tipoAtendimento) ||
    (pedidoOriginal !== null &&
      pedidoOriginal.tipoAtendimento === pedido.tipoAtendimento);

  const pagamentoPermitido =
    verificarPagamentoAtivo(configuracoes, pedido.formaPagamento) ||
    (pedidoOriginal !== null &&
      pedidoOriginal.formaPagamento === pedido.formaPagamento);

  return modalidadePermitida && pagamentoPermitido;
}

/* 05. Cadastro de novos pedidos */
export function cadastrarPedido(
  pedidos,
  dadosPedido,
  horarios = horariosIniciais,
  configuracoes = configuracoesIniciais,
) {
  if (
    !pedidos ||
    typeof pedidos !== "object" ||
    !Array.isArray(pedidos[CANAL_CADASTRO])
  ) {
    return pedidos;
  }

  if (
    !dadosPedido ||
    typeof dadosPedido !== "object" ||
    Array.isArray(dadosPedido)
  ) {
    return pedidos;
  }

  const nomeCliente =
    typeof dadosPedido.cliente === "string" ? dadosPedido.cliente.trim() : "";

  if (!nomeCliente) {
    return pedidos;
  }

  if (!Array.isArray(dadosPedido.itens) || dadosPedido.itens.length === 0) {
    return pedidos;
  }

  const itensValidos = dadosPedido.itens.every(
    (item) =>
      item &&
      typeof item.produtoId === "string" &&
      item.produtoId.trim() !== "" &&
      typeof item.nome === "string" &&
      item.nome.trim() !== "" &&
      Number.isInteger(item.quantidade) &&
      item.quantidade > 0 &&
      Number.isFinite(item.precoUnitario) &&
      item.precoUnitario >= 0,
  );

  if (!itensValidos) {
    return pedidos;
  }

  if (!TIPOS_ATENDIMENTO.includes(dadosPedido.tipoAtendimento)) {
    return pedidos;
  }

  if (!permiteConfiguracoesPedido(configuracoes, dadosPedido)) {
    return pedidos;
  }

  if (!Number.isFinite(dadosPedido.valor) || dadosPedido.valor < 0) {
    return pedidos;
  }

  if (
    !permiteReserva(
      pedidos,
      {
        ...dadosPedido,
        status: "Pendente",
      },
      null,
      horarios,
    )
  ) {
    return pedidos;
  }

  const idPedido = gerarIdPedidoLoja(pedidos);

  if (!idPedido || buscarPedidoPorId(pedidos, idPedido)) {
    return pedidos;
  }

  const novoPedido = {
    ...structuredClone(dadosPedido),
    id: idPedido,
    cliente: nomeCliente,
    canal: CANAL_CADASTRO,
    status: "Pendente",
    dataCadastro: new Date().toISOString(),
    dataFinalizacao: null,
  };

  return {
    ...pedidos,
    [CANAL_CADASTRO]: [novoPedido, ...pedidos[CANAL_CADASTRO]],
  };
}

/* 06. Atualização do status */
export function atualizarStatusPedido(
  pedidos,
  canal,
  idPedido,
  novoStatus,
  dataFinalizacao = null,
  horarios = horariosIniciais,
) {
  if (
    !Array.isArray(pedidos[canal]) ||
    !STATUS_DISPONIVEIS.includes(novoStatus)
  ) {
    return pedidos;
  }

  const pedidoOriginal = pedidos[canal].find(
    (pedido) => pedido.id === idPedido,
  );

  if (!pedidoOriginal) {
    return pedidos;
  }

  const pedidoAtualizado = {
    ...pedidoOriginal,
    status: novoStatus,
    dataFinalizacao: definirDataFinalizacao(
      pedidoOriginal,
      novoStatus,
      dataFinalizacao,
    ),
  };

  if (
    CANAIS_EDITAVEIS.includes(canal) &&
    !permiteReserva(pedidos, pedidoAtualizado, pedidoOriginal, horarios)
  ) {
    return pedidos;
  }

  return {
    ...pedidos,
    [canal]: pedidos[canal].map((pedido) =>
      pedido.id === idPedido ? pedidoAtualizado : pedido,
    ),
  };
}

/* 07. Atualização completa do pedido */
export function atualizarPedido(
  pedidos,
  canal,
  idPedido,
  dadosAtualizados,
  horarios = horariosIniciais,
  configuracoes = configuracoesIniciais,
) {
  if (!CANAIS_EDITAVEIS.includes(canal) || !Array.isArray(pedidos[canal])) {
    return pedidos;
  }

  if (
    !dadosAtualizados ||
    typeof dadosAtualizados !== "object" ||
    Array.isArray(dadosAtualizados)
  ) {
    return pedidos;
  }

  const pedidoOriginal = pedidos[canal].find(
    (pedido) => pedido.id === idPedido,
  );

  if (!pedidoOriginal) {
    return pedidos;
  }

  const novoStatus = dadosAtualizados.status ?? pedidoOriginal.status;

  if (!STATUS_DISPONIVEIS.includes(novoStatus)) {
    return pedidos;
  }

  const pedidoAtualizado = {
    ...pedidoOriginal,
    ...structuredClone(dadosAtualizados),
    id: pedidoOriginal.id,
    status: novoStatus,
    dataCadastro: pedidoOriginal.dataCadastro ?? null,
    dataFinalizacao: definirDataFinalizacao(pedidoOriginal, novoStatus),
  };

  if (Object.hasOwn(pedidoOriginal, "canal")) {
    pedidoAtualizado.canal = pedidoOriginal.canal;
  } else {
    delete pedidoAtualizado.canal;
  }

  if (
    !permiteConfiguracoesPedido(configuracoes, pedidoAtualizado, pedidoOriginal)
  ) {
    return pedidos;
  }

  if (
    CANAIS_EDITAVEIS.includes(canal) &&
    !permiteReserva(pedidos, pedidoAtualizado, pedidoOriginal, horarios)
  ) {
    return pedidos;
  }

  return {
    ...pedidos,
    [canal]: pedidos[canal].map((pedido) =>
      pedido.id === idPedido ? pedidoAtualizado : pedido,
    ),
  };
}

/* 08. Horários de entrega */
function ocupaVaga(pedido) {
  return pedido?.tipoAtendimento === "entrega" && pedido.status !== "Cancelado";
}

export function listarHorariosEntrega(
  pedidos = pedidosIniciais,
  horarios = horariosIniciais,
) {
  return listarHorariosComDisponibilidade(horarios, pedidos);
}

export function verificarDisponibilidadeHorario(
  horario,
  pedidos = pedidosIniciais,
  horarios = horariosIniciais,
) {
  return verificarHorarioConfigurado(horarios, pedidos, horario);
}

export function calcularCapacidadeHorarios(
  pedidos = pedidosIniciais,
  horarios = horariosIniciais,
) {
  const indicadores = calcularIndicadoresHorarios(horarios, pedidos);

  return {
    capacidade: indicadores.capacidadeTotal,
    ocupados: indicadores.pedidosOcupados,
    vagasDisponiveis: indicadores.vagasDisponiveis,
  };
}

function permiteReserva(
  pedidos,
  novo,
  original = null,
  horarios = horariosIniciais,
) {
  if (!ocupaVaga(novo)) {
    return true;
  }

  if (ocupaVaga(original) && original.horarioEntrega === novo.horarioEntrega) {
    return true;
  }

  return verificarDisponibilidadeHorario(
    novo.horarioEntrega,
    pedidos,
    horarios,
  );
}

/* 09. Configurações do histórico */

const CANAIS_HISTORICO = {
  loja: "Pedidos da Loja",
  website: "Web Site App",
  ifood: "iFood",
  "99food": "99Food",
};

const STATUS_CONCLUIDOS = ["Entregue", "Finalizado"];
const FUSO_HISTORICO = "America/Sao_Paulo";

/* 10. Formatação e normalização */

function normalizarPesquisaHistorico(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterDataHistorico(valor) {
  if (!valor) return "";

  const data = new Date(valor);

  if (!Number.isFinite(data.getTime())) {
    return "";
  }

  const partes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO_HISTORICO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(data);

  const ano = partes.find((parte) => parte.type === "year").value;
  const mes = partes.find((parte) => parte.type === "month").value;
  const dia = partes.find((parte) => parte.type === "day").value;

  return `${ano}-${mes}-${dia}`;
}

export function formatarDataHistorico(valor) {
  const data = obterDataHistorico(valor);

  if (!data) return "Não informada";

  return data.split("-").reverse().join("/");
}

export function formatarValorHistorico(valor) {
  if (!Number.isFinite(valor)) {
    return "Não informado";
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

/* 11. Consulta unificada dos pedidos */

export function listarHistoricoPedidos(pedidos) {
  return Object.entries(CANAIS_HISTORICO)
    .flatMap(([canal, nomeCanal]) => {
      const lista = Array.isArray(pedidos?.[canal]) ? pedidos[canal] : [];

      return lista.map((pedido) => ({
        ...pedido,
        canal,
        nomeCanal,
      }));
    })
    .sort((a, b) => {
      const dataA = a.dataCadastro ? new Date(a.dataCadastro).getTime() : NaN;

      const dataB = b.dataCadastro ? new Date(b.dataCadastro).getTime() : NaN;

      const tempoA = Number.isFinite(dataA) ? dataA : -Infinity;

      const tempoB = Number.isFinite(dataB) ? dataB : -Infinity;

      if (tempoA !== tempoB) {
        return tempoB - tempoA;
      }

      return String(b.id ?? "").localeCompare(String(a.id ?? ""));
    });
}

/* 12. Períodos de consulta */

function subtrairDiasHistorico(data, quantidade) {
  const referencia = new Date(`${data}T12:00:00Z`);

  referencia.setUTCDate(referencia.getUTCDate() - quantidade);

  return referencia.toISOString().slice(0, 10);
}

function correspondePeriodoHistorico(pedido, periodo, dataInicial, dataFinal) {
  if (periodo === "todos") {
    return true;
  }

  const dataPedido = obterDataHistorico(pedido.dataCadastro);

  if (!dataPedido) {
    return false;
  }

  const hoje = obterDataHistorico(new Date());

  switch (periodo) {
    case "hoje":
      return dataPedido === hoje;

    case "7dias":
      return dataPedido >= subtrairDiasHistorico(hoje, 6) && dataPedido <= hoje;

    case "30dias":
      return (
        dataPedido >= subtrairDiasHistorico(hoje, 29) && dataPedido <= hoje
      );

    case "personalizado":
      return (
        (!dataInicial || dataPedido >= dataInicial) &&
        (!dataFinal || dataPedido <= dataFinal)
      );

    default:
      return true;
  }
}

/* 13. Pesquisa e filtros */

export function filtrarHistoricoPedidos(pedidos, filtros = {}) {
  const {
    pesquisa = "",
    canal = "todos",
    status = "todos",
    periodo = "todos",
    dataInicial = "",
    dataFinal = "",
  } = filtros;

  const termo = normalizarPesquisaHistorico(pesquisa);

  return listarHistoricoPedidos(pedidos).filter((pedido) => {
    const correspondePesquisa =
      !termo ||
      normalizarPesquisaHistorico(pedido.id).includes(termo) ||
      normalizarPesquisaHistorico(pedido.cliente).includes(termo);

    const correspondeCanal = canal === "todos" || pedido.canal === canal;

    const correspondeStatus = status === "todos" || pedido.status === status;

    const correspondePeriodo = correspondePeriodoHistorico(
      pedido,
      periodo,
      dataInicial,
      dataFinal,
    );

    return (
      correspondePesquisa &&
      correspondeCanal &&
      correspondeStatus &&
      correspondePeriodo
    );
  });
}

/* 14. Indicadores do histórico */

export function calcularIndicadoresHistorico(lista = []) {
  return {
    totalPedidos: lista.length,

    pedidosConcluidos: lista.filter((pedido) =>
      STATUS_CONCLUIDOS.includes(pedido.status),
    ).length,

    pedidosCancelados: lista.filter((pedido) => pedido.status === "Cancelado")
      .length,
  };
}

/* 15. Opções dos filtros */

export function listarCanaisHistorico() {
  return [
    {
      valor: "todos",
      nome: "Todos os canais",
    },
    ...Object.entries(CANAIS_HISTORICO).map(([valor, nome]) => ({
      valor,
      nome,
    })),
  ];
}

export function listarStatusHistorico() {
  return [
    {
      valor: "todos",
      nome: "Todos os status",
    },
    ...STATUS_DISPONIVEIS.map((status) => ({
      valor: status,
      nome: status,
    })),
  ];
}

export function listarPeriodosHistorico() {
  return [
    { valor: "todos", nome: "Todo o período" },
    { valor: "hoje", nome: "Hoje" },
    { valor: "7dias", nome: "Últimos 7 dias" },
    { valor: "30dias", nome: "Últimos 30 dias" },
    { valor: "personalizado", nome: "Personalizado" },
  ];
}
