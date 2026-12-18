import {
  listarHorariosEntrega,
  calcularCapacidadeHorarios,
  formatarDataHistorico,
  formatarValorHistorico,
} from "./pedidosService.js";

import {
  filtrarPedidosRelatorios,
  calcularIndicadoresRelatorios,
  calcularVendasPorCanal,
} from "./relatoriosService.js";

import {
  obterDataAtual,
} from "./marmitasService.js";

/* 01. Configurações */

const CANAIS_DASHBOARD = {
  loja: {
    nome: "Pedidos da Loja",
    icone: "▤",
    rota: "/pedidos",
    cor: "var(--verde)",
  },
  website: {
    nome: "Web Site App",
    icone: "◎",
    rota: "/canais/website",
    cor: "var(--azul)",
  },
  ifood: {
    nome: "iFood",
    icone: "▣",
    rota: "/canais/ifood",
    cor: "#EA4335",
  },
  "99food": {
    nome: "99Food",
    icone: "⇄",
    rota: "/canais/99food",
    cor: "var(--aviso)",
  },
};

const STATUS_PEDIDOS = {
  Pendente: "pendente",
  "Em preparo": "preparo",
  Pronto: "pronto",
  "Em entrega": "entrega",
  Entregue: "concluido",
  Finalizado: "concluido",
  Cancelado: "cancelado",
};

/* 02. Formatação */

export function formatarMoedaDashboard(valor) {
  return formatarValorHistorico(valor);
}

export function formatarDataDashboard(
  valor = new Date(),
) {
  return formatarDataHistorico(valor);
}

export function formatarHoraDashboard(valor) {
  if (!valor) return "Não informada";

  const data = new Date(valor);

  if (!Number.isFinite(data.getTime())) {
    return "Não informada";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(data);
}

export function obterClasseStatusDashboard(status) {
  return STATUS_PEDIDOS[status] ?? "desconhecido";
}

/* 03. Pedidos do dia */

export function listarPedidosHojeDashboard(pedidos = {}) {
  return filtrarPedidosRelatorios(pedidos, {
    periodo: "hoje",
    canal: "todos",
  });
}

/* 04. Indicadores do dia */

export function calcularIndicadoresDashboard(lista = []) {
  const indicadores =
    calcularIndicadoresRelatorios(lista);

  return {
    totalPedidos: indicadores.totalPedidos,
    valorVendas: indicadores.valorVendas,
    pedidosEmAndamento: indicadores.pedidosEmAndamento,
    pedidosConcluidos: indicadores.pedidosConcluidos,
    pedidosCancelados: indicadores.pedidosCancelados,
    pedidosSemValor: indicadores.pedidosSemValor,
  };
}

/* 05. Pedidos recentes */

export function listarPedidosRecentesDashboard(
  lista = [],
  limite = 5,
) {
  const limiteValido =
    Number.isInteger(limite) && limite > 0
      ? limite
      : 5;

  return [...lista]
    .sort(
      (a, b) =>
        new Date(b.dataCadastro).getTime() -
          new Date(a.dataCadastro).getTime() ||
        String(b.id).localeCompare(String(a.id)),
    )
    .slice(0, limiteValido)
    .map((pedido) => ({
      id: pedido.id,
      cliente: pedido.cliente || "Não informado",
      canal: pedido.canal,
      nomeCanal:
        CANAIS_DASHBOARD[pedido.canal]?.nome ??
        pedido.nomeCanal ??
        "Não informado",
      status: pedido.status,
      classeStatus: obterClasseStatusDashboard(
        pedido.status,
      ),
      valor: pedido.valor,
      dataCadastro: pedido.dataCadastro,
      horaCadastro: formatarHoraDashboard(
        pedido.dataCadastro,
      ),
    }));
}

/* 06. Horários de entrega */

export function calcularHorariosDashboard(
  horarios = [],
  pedidos = {},
) {
  const lista = listarHorariosEntrega(
    pedidos,
    horarios,
  );

  const capacidade = calcularCapacidadeHorarios(
    pedidos,
    horarios,
  );

  return {
    totalHorarios: lista.length,
    horariosAtivos: lista.filter(
      (horario) => horario.ativo,
    ).length,
    horariosInativos: lista.filter(
      (horario) => !horario.ativo,
    ).length,
    horariosLotados: lista.filter(
      (horario) => horario.ativo && horario.lotado,
    ).length,
    capacidadeTotal: capacidade.capacidade,
    vagasOcupadas: capacidade.ocupados,
    vagasDisponiveis: capacidade.vagasDisponiveis,
    horarios: lista.map((horario) => ({
      ...horario,
      percentualBarra:
        horario.capacidade > 0
          ? Math.min(
              100,
              Math.max(
                0,
                (horario.ocupados /
                  horario.capacidade) * 100,
              ),
            )
          : 0,
      situacao: !horario.ativo
        ? "Inativo"
        : horario.lotado
          ? "Lotado"
          : "Disponível",
    })),
  };
}

/* 07. Marmita do Dia */

export function obterResumoMarmitaDashboard(
  marmitaDoDia = null,
) {
  const dataAtual = obterDataAtual();

  const marmita =
    marmitaDoDia?.data === dataAtual
      ? marmitaDoDia
      : null;

  const publicacao =
    marmita?.status === "publicado"
      ? marmita.publicacao
      : null;

  const publicado = Boolean(publicacao);
  const encerrado = marmita?.status === "encerrado";

  const promocaoAtiva =
    publicado && publicacao.promocaoAtiva === true;

  return {
    data: dataAtual,
    status: publicado
      ? "publicado"
      : encerrado
        ? "encerrado"
        : "nao-publicado",
    descricaoStatus: publicado
      ? "Cardápio publicado"
      : encerrado
        ? "Cardápio encerrado"
        : "Cardápio não publicado",
    publicado,
    encerrado,
    valorNormal: publicacao?.valorNormal ?? null,
    promocaoAtiva,
    valorPromocional: promocaoAtiva
      ? publicacao.valorPromocional
      : null,
    quantidadeMinimaPromocao: promocaoAtiva
      ? publicacao.quantidadeMinimaPromocao
      : null,
    publicadoEm: publicacao?.publicadoEm ?? null,
  };
}

/* 08. Canais de venda */

export function calcularCanaisDashboard(lista = []) {
  const canais = calcularVendasPorCanal(
    lista,
    "todos",
  );

  return canais.map((canal) => ({
    ...canal,
    ...CANAIS_DASHBOARD[canal.id],
  }));
}

/* 09. Estabelecimento */

export function obterEstabelecimentoDashboard(
  configuracoes = {},
) {
  const estabelecimento =
    configuracoes.estabelecimento ?? {};

  const funcionamento =
    configuracoes.funcionamento ?? {};

  const atendimento =
    configuracoes.atendimento ?? {};

  const fechamentoTemporario =
    funcionamento.fechamentoTemporario === true;

  const diasConfigurados = Object.values(
    funcionamento.dias ?? {},
  ).some(Boolean);

  const modalidadesAtivas = [
    atendimento.entrega,
    atendimento.retirada,
    atendimento.local,
  ].filter((ativo) => ativo === true).length;

  let situacao = "configuracao-pendente";
  let descricaoSituacao = "Funcionamento não configurado";

  if (fechamentoTemporario) {
    situacao = "fechado";
    descricaoSituacao = "Fechamento temporário";
  } else if (diasConfigurados && modalidadesAtivas > 0) {
    situacao = "habilitado";
    descricaoSituacao = "Atendimento habilitado";
  }

  return {
    nome:
      String(estabelecimento.nome ?? "").trim() ||
      "Lelé da Cuca",
    responsavel: estabelecimento.responsavel ?? "",
    fechamentoTemporario,
    diasConfigurados,
    modalidadesAtivas,
    situacao,
    descricaoSituacao,
  };
}

/* 10. Dashboard consolidado */

export function gerarDashboard({
  pedidos = {},
  horarios = [],
  marmitaDoDia = null,
  configuracoes = {},
} = {}) {
  const pedidosHoje =
    listarPedidosHojeDashboard(pedidos);

  return {
    dataAtual: obterDataAtual(),
    dataFormatada: formatarDataDashboard(),
    estabelecimento:
      obterEstabelecimentoDashboard(configuracoes),
    indicadores:
      calcularIndicadoresDashboard(pedidosHoje),
    pedidosRecentes:
      listarPedidosRecentesDashboard(pedidosHoje),
    horarios:
      calcularHorariosDashboard(horarios, pedidos),
    marmita:
      obterResumoMarmitaDashboard(marmitaDoDia),
    canais:
      calcularCanaisDashboard(pedidosHoje),
    possuiPedidosHoje: pedidosHoje.length > 0,
  };
}
