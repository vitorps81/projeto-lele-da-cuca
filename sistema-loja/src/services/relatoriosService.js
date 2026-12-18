import {
  filtrarHistoricoPedidos,
  listarCanaisHistorico,
  listarPeriodosHistorico,
  formatarDataHistorico,
  formatarValorHistorico,
} from "./pedidosService.js";

/* 01. Configurações dos relatórios */

const STATUS_CONCLUIDOS = ["Entregue", "Finalizado"];

const STATUS_EM_ANDAMENTO = [
  "Pendente",
  "Em preparo",
  "Pronto",
  "Em entrega",
];

const CORES_CANAIS = {
  loja: "#84A957",
  website: "#6689C0",
  ifood: "#C95B2E",
  "99food": "#D99A24",
};

export const filtrosIniciaisRelatorios = {
  periodo: "7dias",
  canal: "todos",
  dataInicial: "",
  dataFinal: "",
};

/* 02. Formatação e funções auxiliares */

export function formatarMoedaRelatorio(valor) {
  return formatarValorHistorico(
    Number.isFinite(valor) ? valor : 0,
  );
}

export function formatarPercentualRelatorio(valor) {
  return `${Number.isFinite(valor)
    ? valor.toFixed(1).replace(".", ",")
    : "0,0"}%`;
}

function calcularPercentual(valor, total) {
  return total > 0 ? (valor / total) * 100 : 0;
}

function valorPedidoValido(pedido) {
  return (
    Number.isFinite(pedido.valor) &&
    pedido.valor >= 0
  );
}

function converterCentavos(valor) {
  return Number.isFinite(valor) && valor >= 0
    ? Math.round(valor * 100)
    : 0;
}

function pedidoConcluido(pedido) {
  return STATUS_CONCLUIDOS.includes(pedido.status);
}

function somarVendas(pedidos) {
  return pedidos.reduce(
    (total, pedido) =>
      total + converterCentavos(pedido.valor),
    0,
  ) / 100;
}

/* 03. Datas dos relatórios */

function obterDataRelatorio(valor) {
  const dataFormatada = formatarDataHistorico(valor);

  if (dataFormatada === "Não informada") {
    return "";
  }

  return dataFormatada.split("/").reverse().join("-");
}

function formatarDataCurta(data) {
  if (!data) return "";

  const [, mes, dia] = data.split("-");

  return `${dia}/${mes}`;
}

function deslocarData(data, quantidade) {
  const referencia = new Date(`${data}T12:00:00Z`);

  referencia.setUTCDate(
    referencia.getUTCDate() + quantidade,
  );

  return referencia.toISOString().slice(0, 10);
}

function dataValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }

  const data = new Date(`${valor}T12:00:00Z`);

  return (
    Number.isFinite(data.getTime()) &&
    data.toISOString().slice(0, 10) === valor
  );
}

/* 04. Filtros dos relatórios */

export function listarCanaisRelatorios() {
  return listarCanaisHistorico();
}

export function listarPeriodosRelatorios() {
  return listarPeriodosHistorico();
}

export function validarFiltrosRelatorios(filtros = {}) {
  const erros = {};

  const {
    periodo = "7dias",
    canal = "todos",
    dataInicial = "",
    dataFinal = "",
  } = filtros;

  if (
    !listarPeriodosRelatorios().some(
      (item) => item.valor === periodo,
    )
  ) {
    erros.periodo = "Selecione um período válido.";
  }

  if (
    !listarCanaisRelatorios().some(
      (item) => item.valor === canal,
    )
  ) {
    erros.canal = "Selecione um canal válido.";
  }

  if (periodo === "personalizado") {
    if (!dataValida(dataInicial)) {
      erros.dataInicial = "Informe uma data inicial válida.";
    }

    if (!dataValida(dataFinal)) {
      erros.dataFinal = "Informe uma data final válida.";
    }

    if (
      dataValida(dataInicial) &&
      dataValida(dataFinal) &&
      dataInicial > dataFinal
    ) {
      erros.dataFinal =
        "A data final não pode ser anterior à inicial.";
    }
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}

export function filtrarPedidosRelatorios(
  pedidos,
  filtros = filtrosIniciaisRelatorios,
) {
  const filtrosCompletos = {
    ...filtrosIniciaisRelatorios,
    ...filtros,
  };

  const validacao = validarFiltrosRelatorios(
    filtrosCompletos,
  );

  if (!validacao.valido) {
    return [];
  }

  return filtrarHistoricoPedidos(pedidos, {
    ...filtrosCompletos,
    pesquisa: "",
    status: "todos",
  });
}

/* 05. Indicadores gerais */

export function calcularIndicadoresRelatorios(lista = []) {
  const concluidos = lista.filter(pedidoConcluido);

  const concluidosComValor = concluidos.filter(
    valorPedidoValido,
  );

  const pedidosCancelados = lista.filter(
    (pedido) => pedido.status === "Cancelado",
  ).length;

  const pedidosEmAndamento = lista.filter(
    (pedido) =>
      STATUS_EM_ANDAMENTO.includes(pedido.status),
  ).length;

  const valorVendas = somarVendas(concluidosComValor);

  const ticketMedio = concluidosComValor.length > 0
    ? Math.round(
        (valorVendas * 100) / concluidosComValor.length,
      ) / 100
    : 0;

  return {
    totalPedidos: lista.length,
    pedidosConcluidos: concluidos.length,
    pedidosEmAndamento,
    pedidosCancelados,
    pedidosOutros:
      lista.length -
      concluidos.length -
      pedidosEmAndamento -
      pedidosCancelados,
    valorVendas,
    ticketMedio,
    pedidosSemValor:
      concluidos.length - concluidosComValor.length,
    taxaConclusao: calcularPercentual(
      concluidos.length,
      lista.length,
    ),
    taxaCancelamento: calcularPercentual(
      pedidosCancelados,
      lista.length,
    ),
  };
}

/* 06. Comparação entre canais */

export function calcularVendasPorCanal(
  lista = [],
  canalSelecionado = "todos",
) {
  const totalVendas = calcularIndicadoresRelatorios(
    lista,
  ).valorVendas;

  return listarCanaisRelatorios()
    .filter(
      ({ valor }) =>
        valor !== "todos" &&
        (
          canalSelecionado === "todos" ||
          valor === canalSelecionado
        ),
    )
    .map(({ valor, nome }) => {
      const pedidosCanal = lista.filter(
        (pedido) => pedido.canal === valor,
      );

      const indicadores =
        calcularIndicadoresRelatorios(pedidosCanal);

      return {
        id: valor,
        nome,
        cor: CORES_CANAIS[valor],
        totalPedidos: indicadores.totalPedidos,
        pedidosConcluidos: indicadores.pedidosConcluidos,
        pedidosCancelados: indicadores.pedidosCancelados,
        valorVendas: indicadores.valorVendas,
        ticketMedio: indicadores.ticketMedio,
        percentualPedidos: calcularPercentual(
          indicadores.totalPedidos,
          lista.length,
        ),
        percentualVendas: calcularPercentual(
          indicadores.valorVendas,
          totalVendas,
        ),
      };
    });
}

/* 07. Evolução das vendas */

function obterIntervaloRelatorio(lista, filtros) {
  const hoje = obterDataRelatorio(new Date());

  switch (filtros.periodo) {
    case "hoje":
      return { inicio: hoje, fim: hoje };

    case "7dias":
      return {
        inicio: deslocarData(hoje, -6),
        fim: hoje,
      };

    case "30dias":
      return {
        inicio: deslocarData(hoje, -29),
        fim: hoje,
      };

    case "personalizado":
      return {
        inicio: filtros.dataInicial,
        fim: filtros.dataFinal,
      };

    default: {
      const datas = lista
        .map((pedido) =>
          obterDataRelatorio(pedido.dataCadastro),
        )
        .filter(Boolean)
        .sort();

      return {
        inicio: datas[0] ?? "",
        fim: datas[datas.length - 1] ?? "",
      };
    }
  }
}

export function calcularEvolucaoVendas(
  lista = [],
  filtros = filtrosIniciaisRelatorios,
) {
  const filtrosCompletos = {
    ...filtrosIniciaisRelatorios,
    ...filtros,
  };

  if (!validarFiltrosRelatorios(filtrosCompletos).valido) {
    return [];
  }

  const { inicio, fim } = obterIntervaloRelatorio(
    lista,
    filtrosCompletos,
  );

  if (!inicio || !fim) return [];

  const quantidadeDias =
    Math.round(
      (
        new Date(`${fim}T12:00:00Z`) -
        new Date(`${inicio}T12:00:00Z`)
      ) / 86400000,
    ) + 1;

  const agruparPorMes = quantidadeDias > 31;
  const agrupamento = new Map();

  if (agruparPorMes) {
    let mesAtual = inicio.slice(0, 7);
    const mesFinal = fim.slice(0, 7);

    while (mesAtual <= mesFinal) {
      const [ano, mes] = mesAtual.split("-");

      agrupamento.set(mesAtual, {
        data: mesAtual,
        rotulo: `${mes}/${ano}`,
        totalPedidos: 0,
        pedidosConcluidos: 0,
        valorCentavos: 0,
      });

      const proximoMes = new Date(
        `${mesAtual}-01T12:00:00Z`,
      );

      proximoMes.setUTCMonth(
        proximoMes.getUTCMonth() + 1,
      );

      mesAtual = proximoMes.toISOString().slice(0, 7);
    }
  } else {
    for (let i = 0; i < quantidadeDias; i++) {
      const data = deslocarData(inicio, i);

      agrupamento.set(data, {
        data,
        rotulo: formatarDataCurta(data),
        totalPedidos: 0,
        pedidosConcluidos: 0,
        valorCentavos: 0,
      });
    }
  }

  lista.forEach((pedido) => {
    const data = obterDataRelatorio(pedido.dataCadastro);

    if (!data || data < inicio || data > fim) {
      return;
    }

    const chave = agruparPorMes
      ? data.slice(0, 7)
      : data;

    const grupo = agrupamento.get(chave);

    if (!grupo) return;

    grupo.totalPedidos += 1;

    if (pedidoConcluido(pedido)) {
      grupo.pedidosConcluidos += 1;
      grupo.valorCentavos += converterCentavos(
        pedido.valor,
      );
    }
  });

  return Array.from(agrupamento.values()).map(
    ({ valorCentavos, ...grupo }) => ({
      ...grupo,
      valorVendas: valorCentavos / 100,
    }),
  );
}

/* 08. Resumo dos pedidos */

export function calcularResumoPedidos(lista = []) {
  const indicadores = calcularIndicadoresRelatorios(lista);

  const resumo = [
    {
      id: "concluidos",
      nome: "Concluídos",
      quantidade: indicadores.pedidosConcluidos,
      cor: "var(--sucesso)",
    },
    {
      id: "andamento",
      nome: "Em andamento",
      quantidade: indicadores.pedidosEmAndamento,
      cor: "var(--aviso)",
    },
    {
      id: "cancelados",
      nome: "Cancelados",
      quantidade: indicadores.pedidosCancelados,
      cor: "var(--erro)",
    },
  ];

  if (indicadores.pedidosOutros > 0) {
    resumo.push({
      id: "outros",
      nome: "Outros",
      quantidade: indicadores.pedidosOutros,
      cor: "var(--informacao)",
    });
  }

  return resumo.map((item) => ({
    ...item,
    percentual: calcularPercentual(
      item.quantidade,
      indicadores.totalPedidos,
    ),
  }));
}

/* 09. Produtos mais vendidos */

export function calcularProdutosMaisVendidos(
  lista = [],
  limite = 5,
) {
  const produtos = new Map();

  lista.filter(pedidoConcluido).forEach((pedido) => {
    if (!Array.isArray(pedido.itens)) return;

    pedido.itens.forEach((item) => {
      if (
        !item ||
        typeof item.nome !== "string" ||
        !item.nome.trim() ||
        !Number.isInteger(item.quantidade) ||
        item.quantidade <= 0
      ) {
        return;
      }

      const nome = item.nome.trim();

      const id = item.produtoId
        ? `id:${item.produtoId}`
        : `nome:${nome.toLowerCase()}`;

      if (!produtos.has(id)) {
        produtos.set(id, {
          id,
          produtoId: item.produtoId ?? null,
          nome,
          quantidade: 0,
          valorCentavos: 0,
        });
      }

      const produto = produtos.get(id);

      produto.quantidade += item.quantidade;

      produto.valorCentavos +=
        converterCentavos(item.precoUnitario) *
        item.quantidade;
    });
  });

  const classificacao = Array.from(produtos.values())
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        b.valorCentavos - a.valorCentavos ||
        a.nome.localeCompare(b.nome, "pt-BR"),
    )
    .map(({ valorCentavos, ...produto }) => ({
      ...produto,
      valorVendas: valorCentavos / 100,
    }));

  const totalUnidades = classificacao.reduce(
    (total, produto) => total + produto.quantidade,
    0,
  );

  const limiteValido =
    Number.isInteger(limite) && limite > 0
      ? limite
      : 5;

  return classificacao
    .slice(0, limiteValido)
    .map((produto, indice) => ({
      ...produto,
      posicao: indice + 1,
      percentual: calcularPercentual(
        produto.quantidade,
        totalUnidades,
      ),
    }));
}

/* 10. Cobertura dos dados */

export function calcularCoberturaRelatorios(lista = []) {
  const concluidos = lista.filter(pedidoConcluido);

  const pedidosComItens = concluidos.filter(
    (pedido) =>
      Array.isArray(pedido.itens) &&
      pedido.itens.some(
        (item) =>
          item &&
          typeof item.nome === "string" &&
          item.nome.trim() &&
          Number.isInteger(item.quantidade) &&
          item.quantidade > 0,
      ),
  ).length;

  return {
    pedidosConcluidos: concluidos.length,
    pedidosComItens,
    pedidosSemItens:
      concluidos.length - pedidosComItens,
    pedidosSemData: lista.filter(
      (pedido) =>
        !obterDataRelatorio(pedido.dataCadastro),
    ).length,
    pedidosConcluidosSemData: concluidos.filter(
      (pedido) =>
        !obterDataRelatorio(pedido.dataCadastro),
    ).length,
    pedidosSemValor: concluidos.filter(
      (pedido) => !valorPedidoValido(pedido),
    ).length,
    percentualCoberturaItens: calcularPercentual(
      pedidosComItens,
      concluidos.length,
    ),
  };
}

/* 11. Relatório consolidado */

export function gerarRelatorio(
  pedidos,
  filtros = filtrosIniciaisRelatorios,
) {
  const filtrosCompletos = {
    ...filtrosIniciaisRelatorios,
    ...filtros,
  };

  const validacao = validarFiltrosRelatorios(
    filtrosCompletos,
  );

  const lista = validacao.valido
    ? filtrarPedidosRelatorios(pedidos, filtrosCompletos)
    : [];

  return {
    valido: validacao.valido,
    erros: validacao.erros,
    filtros: filtrosCompletos,
    indicadores: calcularIndicadoresRelatorios(lista),
    vendasPorCanal: calcularVendasPorCanal(
      lista,
      filtrosCompletos.canal,
    ),
    evolucaoVendas: calcularEvolucaoVendas(
      lista,
      filtrosCompletos,
    ),
    resumoPedidos: calcularResumoPedidos(lista),
    produtosMaisVendidos: calcularProdutosMaisVendidos(
      lista,
    ),
    cobertura: calcularCoberturaRelatorios(lista),
    possuiPedidos: lista.length > 0,
  };
}
