import api from "./api.js";

/*
  Pedidos da API no formato usado pelas telas do Sistema da Loja.
  - Leitura: GET /api/admin/pedidos/detalhados (pedido + itens + entrega + pagamentos)
  - O "id" exibido é o código do pedido (LOJ-000001); "idApi" é o identificador numérico.
  - Valores (subtotal, promoção da marmita, taxa e total) são sempre calculados pela API.
*/

export const STATUS_API_PARA_ROTULO = {
  PENDENTE: "Pendente",
  EM_PREPARO: "Em preparo",
  PRONTO: "Pronto",
  SAIU_PARA_ENTREGA: "Em entrega",
  CONCLUIDO: "Finalizado",
  CANCELADO: "Cancelado",
  ENTREGA_NAO_REALIZADA: "Não entregue",
};

export const STATUS_ROTULO_PARA_API = {
  Pendente: "PENDENTE",
  "Em preparo": "EM_PREPARO",
  Pronto: "PRONTO",
  "Em entrega": "SAIU_PARA_ENTREGA",
  Entregue: "CONCLUIDO",
  Finalizado: "CONCLUIDO",
  Cancelado: "CANCELADO",
  "Não entregue": "ENTREGA_NAO_REALIZADA",
};

export const CANAL_API_PARA_TELA = { LOJ: "loja", WEB: "website", IFO: "ifood", "99F": "99food" };

const TIPO_API_PARA_TELA = { ENTREGA: "entrega", RETIRADA: "retirada", CONSUMO_LOCAL: "local" };
const TIPO_TELA_PARA_API = { entrega: "ENTREGA", retirada: "RETIRADA", local: "CONSUMO_LOCAL" };

const FORMA_PARA_TELA = {
  PIX: { forma: "pix" },
  DINHEIRO: { forma: "dinheiro" },
  CREDITO: { forma: "credito" },
  DEBITO: { forma: "debito", tipo: "convencional" },
  VOUCHER: { forma: "debito", tipo: "voucher" },
  VALE_ALIMENTACAO: { forma: "debito", tipo: "vale-alimentacao" },
  VALE_REFEICAO: { forma: "debito", tipo: "vale-refeicao" },
  BANRICOMPRAS: { forma: "debito", tipo: "banrisul" },
  PLATAFORMA: { forma: "plataforma" },
};

const TIPO_DEBITO_PARA_CODIGO = {
  convencional: "DEBITO",
  voucher: "VOUCHER",
  "vale-alimentacao": "VALE_ALIMENTACAO",
  "vale-refeicao": "VALE_REFEICAO",
  banrisul: "BANRICOMPRAS",
};

const SITUACAO_PAGAMENTO = {
  PAGO: "pago",
  SEM_COBRANCA: "pago",
  PARCIAL: "parcial",
  EM_ABERTO: "pendente",
  REEMBOLSO_PENDENTE: "devolver",
};

const numero = (valor) => Number(valor ?? 0);
const hora = (valor) => (valor ? String(valor).slice(0, 5) : "");
const digitos = (valor) => String(valor ?? "").replace(/\D/g, "");

function horaLocal(dataIso) {
  if (!dataIso) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Sao_Paulo",
  }).format(new Date(dataIso));
}

export function pedidoDaApi({ pedido, pagamento }) {
  const tipoAtendimento = TIPO_API_PARA_TELA[pedido.tipoAtendimento] ?? "local";
  const status = pedido.status === "CONCLUIDO" && tipoAtendimento === "entrega"
    ? "Entregue"
    : STATUS_API_PARA_ROTULO[pedido.status] ?? pedido.status;

  const pagamentosValidos = (pagamento?.pagamentos ?? []).filter(
    (p) => p.status !== "CANCELADO" && p.status !== "RECUSADO",
  );
  const principal = pagamentosValidos[0] ?? null;
  const formaTela = principal ? FORMA_PARA_TELA[principal.forma] ?? { forma: "" } : { forma: "" };
  const troco = pagamentosValidos.find((p) => p.trocoPara != null);

  const itens = (pedido.itens ?? []).map((item) => {
    const precoNormal = numero(item.precoUnitario);
    const descontoUnitario = numero(item.descontoUnitario);
    return {
      idApi: item.id,
      produtoId: item.produtoId,
      nome: item.nomeProduto,
      quantidade: item.quantidade,
      precoUnitario: Math.round((precoNormal - descontoUnitario) * 100) / 100,
      precoNormal,
      descontoMarmita: Math.round(descontoUnitario * item.quantidade * 100) / 100,
      promocaoAplicada: item.promocaoId != null && descontoUnitario > 0,
      observacoes: item.observacoes ?? "",
    };
  });

  const entrega = pedido.entrega;
  const horarioEntrega = tipoAtendimento === "entrega" ? hora(pedido.horarioEntrega) : "";

  return {
    id: pedido.codigo,
    idApi: pedido.id,
    codigoExterno: pedido.codigoExterno ?? "",
    canal: CANAL_API_PARA_TELA[pedido.canal] ?? "loja",
    canalApi: pedido.canal,
    dataCadastro: pedido.criadoEm,
    dataFinalizacao: pedido.finalizadoEm ?? null,
    dataCancelamento: pedido.canceladoEm ?? null,
    motivoCancelamento: pedido.motivoCancelamento ?? "",
    clienteId: pedido.clienteId ?? null,
    cliente: pedido.nomeCliente ?? "",
    telefone: pedido.telefoneCliente ?? "",
    horario: horarioEntrega || horaLocal(pedido.criadoEm),
    status,
    statusApi: pedido.status,
    periodo: pedido.periodoAtendimento,
    tipoAtendimento,
    horarioEntrega,
    horarioEntregaId: pedido.horarioEntregaId ?? null,
    horarioRetirada: "",
    dataEntrega: pedido.dataEntrega ?? null,
    itens,
    enderecoEntrega: entrega
      ? {
          cep: entrega.cep ?? "",
          rua: entrega.logradouro ?? "",
          numero: entrega.numero ?? "",
          bairro: entrega.bairro ?? "",
          complemento: entrega.complemento ?? "",
          referencia: entrega.referencia ?? "",
          cidade: entrega.cidade ?? "",
          estado: entrega.estado ?? "",
          distanciaKm: entrega.distanciaKm != null ? Number(entrega.distanciaKm) : null,
        }
      : null,
    taxaEntrega: numero(pedido.taxaEntrega),
    formaPagamento: formaTela.forma,
    tipoCartaoDebito: formaTela.tipo ?? "",
    situacaoPagamento: SITUACAO_PAGAMENTO[pagamento?.situacao] ?? "pendente",
    valorPagoConfirmado: numero(pagamento?.totalRecebido) - numero(pagamento?.totalEstornado),
    valorPendente: numero(pagamento?.totalPendente),
    pagamentos: pagamento?.pagamentos ?? [],
    precisaTroco: troco ? "sim" : formaTela.forma === "dinheiro" ? "nao" : "",
    valorRecebido: troco ? String(troco.trocoPara).replace(".", ",") : "",
    valorTroco: troco ? numero(troco.valorTroco) : 0,
    identificadorPix: "",
    observacoes: pedido.observacoes ?? "",
    subtotal: numero(pedido.subtotal),
    desconto: numero(pedido.desconto),
    descontoTotalMarmitas: itens.reduce((t, i) => t + i.descontoMarmita, 0),
    quantidadeTotal: itens.reduce((t, i) => t + i.quantidade, 0),
    valor: numero(pedido.valorTotal),
    historicoStatus: pedido.historicoStatus ?? [],
  };
}

function dataIso(data) {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(data);
  return partes;
}

/** Pedidos dos últimos "dias" dias, agrupados por canal como as telas esperam. */
export async function carregarPedidos(dias = 90) {
  const fim = new Date();
  const inicio = new Date(fim.getTime() - (dias - 1) * 86400000);
  const lista = await api(
    `/api/admin/pedidos/detalhados?inicio=${dataIso(inicio)}&fim=${dataIso(fim)}`,
  );
  const agrupados = { loja: [], website: [], ifood: [], "99food": [] };
  lista
    .map(pedidoDaApi)
    .sort((a, b) => String(b.dataCadastro).localeCompare(String(a.dataCadastro)))
    .forEach((pedido) => {
      (agrupados[pedido.canal] ??= []).push(pedido);
    });
  return agrupados;
}

/* ------------------------------------------------------------ Escrita */

function periodoPadrao(dados, horarios) {
  if (dados.tipoAtendimento === "entrega" && dados.horarioEntrega) {
    const faixa = horarios.find((h) => h.horario === dados.horarioEntrega);
    if (faixa?.periodo) return faixa.periodo;
  }
  const referencia = dados.horarioRetirada || horaLocal(new Date().toISOString());
  return referencia < "17:00" ? "ALMOCO" : "JANTAR";
}

function itensParaApi(itens) {
  return itens.map((item) => ({
    produtoId: Number(item.produtoId),
    quantidade: item.quantidade,
    observacoes: item.observacoes || null,
  }));
}

function entregaParaApi(dados, padrao) {
  const endereco = dados.enderecoEntrega ?? {};
  return {
    nomeDestinatario: dados.cliente || null,
    telefoneDestinatario: digitos(dados.telefone) || null,
    cep: digitos(endereco.cep) || null,
    logradouro: endereco.rua,
    numero: endereco.numero,
    complemento: endereco.complemento || null,
    bairro: endereco.bairro,
    cidade: endereco.cidade || padrao.cidade || null,
    estado: (endereco.estado || padrao.estado || "").toUpperCase() || null,
    referencia: endereco.referencia || null,
    distanciaKm: endereco.distanciaKm,
  };
}

function observacoesPedido(dados) {
  const partes = [dados.observacoes?.trim()];
  if (dados.tipoAtendimento === "retirada" && dados.horarioRetirada) {
    partes.unshift(`Retirada prevista: ${dados.horarioRetirada}`);
  }
  return partes.filter(Boolean).join(" | ") || null;
}

async function codigoFormaPagamento(dados) {
  if (!dados.formaPagamento) return null;
  if (dados.formaPagamento === "debito") {
    return TIPO_DEBITO_PARA_CODIGO[dados.tipoCartaoDebito] ?? "DEBITO";
  }
  return { pix: "PIX", dinheiro: "DINHEIRO", credito: "CREDITO" }[dados.formaPagamento] ?? null;
}

let formasCache = null;
async function idFormaPagamento(codigo) {
  formasCache ??= await api("/api/admin/formas-pagamento");
  const forma = formasCache.find((f) => f.codigo === codigo);
  if (!forma) throw new Error(`Forma de pagamento ${codigo} não encontrada.`);
  return forma.id;
}

/** Registra o que já foi recebido (confirmado) e o restante como pendente na mesma forma. */
async function registrarPagamentos(pedidoApi, dados) {
  const codigo = await codigoFormaPagamento(dados);
  if (!codigo) return;
  const formaPagamentoId = await idFormaPagamento(codigo);
  const total = Number(pedidoApi.valorTotal);
  const recebido = Math.min(Math.max(0, Number(dados.valorPagoConfirmado) || 0), total);
  const pendente = Math.round((total - recebido) * 100) / 100;

  const trocoPara =
    dados.formaPagamento === "dinheiro" && dados.precisaTroco === "sim" && dados.valorRecebido
      ? Number(String(dados.valorRecebido).replace(",", "."))
      : null;

  const enviar = (valor, confirmado, comTroco) =>
    api(`/api/admin/pedidos/${pedidoApi.id}/pagamentos`, {
      method: "POST",
      headers: { "Idempotency-Key": crypto.randomUUID() },
      body: {
        formaPagamentoId,
        valor,
        modalidade: "NO_ATENDIMENTO",
        trocoPara: comTroco && trocoPara && trocoPara >= valor ? trocoPara : null,
        referenciaExterna: dados.identificadorPix || null,
        observacoes: null,
        confirmado,
      },
    });

  if (recebido > 0) await enviar(recebido, true, false);
  if (pendente > 0) await enviar(pendente, false, true);
}

export async function criarPedidoLoja(dados, { horarios, enderecoLoja }) {
  const faixa = horarios.find((h) => h.horario === dados.horarioEntrega);
  const corpo = {
    canal: "LOJ",
    clienteId: dados.clienteId ?? null,
    nomeCliente: dados.cliente,
    telefoneCliente: digitos(dados.telefone) || null,
    tipoAtendimento: TIPO_TELA_PARA_API[dados.tipoAtendimento],
    periodo: periodoPadrao(dados, horarios),
    horarioEntregaId: dados.tipoAtendimento === "entrega" ? faixa?.id ?? null : null,
    entrega: dados.tipoAtendimento === "entrega" ? entregaParaApi(dados, enderecoLoja) : null,
    itens: itensParaApi(dados.itens),
    desconto: null,
    observacoes: observacoesPedido(dados),
  };
  const criado = await api("/api/admin/pedidos", {
    method: "POST",
    headers: { "Idempotency-Key": crypto.randomUUID() },
    body: corpo,
  });
  try {
    await registrarPagamentos(criado, dados);
  } catch (falha) {
    throw new Error(
      `Pedido ${criado.codigo} cadastrado, mas o pagamento não foi registrado: ${falha.message}`,
      { cause: falha },
    );
  }
  return criado;
}

export async function alterarStatusPedido(pedido, rotulo, motivo = null) {
  const status = STATUS_ROTULO_PARA_API[rotulo];
  if (!status) throw new Error("Status inválido.");
  if (status === pedido.statusApi) return null;
  if (status === "CANCELADO") {
    return api(`/api/admin/pedidos/${pedido.idApi}/cancelar`, {
      method: "POST",
      body: { motivo: motivo || "Cancelado pelo Sistema da Loja" },
    });
  }
  return api(`/api/admin/pedidos/${pedido.idApi}/status`, {
    method: "PATCH",
    body: { status, observacao: null, motivo },
  });
}

function mesmosItens(a, b) {
  const chave = (lista) =>
    lista
      .map((i) => `${Number(i.produtoId)}x${i.quantidade}|${i.observacoes ?? ""}`)
      .sort()
      .join(";");
  return chave(a) === chave(b);
}

function mesmoEndereco(a, b) {
  const campos = ["cep", "rua", "numero", "bairro", "complemento", "referencia", "cidade", "estado"];
  return (
    campos.every((c) => String(a?.[c] ?? "").trim() === String(b?.[c] ?? "").trim()) &&
    Number(a?.distanciaKm ?? 0) === Number(b?.distanciaKm ?? 0)
  );
}

/** Aplica as alterações feitas no formulário usando os endpoints específicos da API. */
export async function editarPedido(original, dados, { horarios, enderecoLoja }) {
  const motivo = "Alteração pelo Sistema da Loja";

  if (dados.tipoAtendimento !== original.tipoAtendimento) {
    throw new Error("A API não permite trocar o tipo de atendimento de um pedido já criado. Cancele e registre um novo pedido.");
  }

  if (!mesmosItens(original.itens, dados.itens)) {
    await api(`/api/admin/pedidos/${original.idApi}/itens`, {
      method: "PUT",
      body: { itens: itensParaApi(dados.itens), desconto: null, motivo },
    });
  }

  if (dados.tipoAtendimento === "entrega") {
    if (dados.horarioEntrega && dados.horarioEntrega !== original.horarioEntrega) {
      const faixa = horarios.find((h) => h.horario === dados.horarioEntrega);
      if (!faixa) throw new Error("Horário de entrega não encontrado.");
      await api(`/api/admin/pedidos/${original.idApi}/horario-entrega`, {
        method: "PUT",
        body: { horarioEntregaId: faixa.id, motivo },
      });
    }
    if (!mesmoEndereco(original.enderecoEntrega, dados.enderecoEntrega)) {
      await api(`/api/admin/pedidos/${original.idApi}/endereco`, {
        method: "PUT",
        body: { entrega: entregaParaApi(dados, enderecoLoja), motivo },
      });
    }
  }

  if (dados.status && dados.status !== original.status) {
    await alterarStatusPedido(original, dados.status);
  }

  // Pagamentos: se a forma ou o valor pago mudou, as pendências são refeitas com base no total atualizado.
  const formaAlterada =
    dados.formaPagamento !== original.formaPagamento ||
    (dados.formaPagamento === "debito" && dados.tipoCartaoDebito !== original.tipoCartaoDebito);
  const novoPago = Math.max(0, Number(dados.valorPagoConfirmado) || 0);
  const adicional = Math.round((novoPago - original.valorPagoConfirmado) * 100) / 100;

  if (dados.status !== "Cancelado" && dados.formaPagamento && (formaAlterada || adicional > 0 || !mesmosItens(original.itens, dados.itens))) {
    for (const pagamento of original.pagamentos.filter((p) => p.status === "PENDENTE")) {
      await api(`/api/admin/pagamentos/${pagamento.id}/cancelar`, {
        method: "POST",
        body: { motivo },
      });
    }
    const atualizado = await api(`/api/admin/pedidos/${original.idApi}`);
    const emAberto = Math.round((Number(atualizado.valorTotal) - original.valorPagoConfirmado) * 100) / 100;
    if (emAberto > 0) {
      await registrarPagamentos(
        { id: original.idApi, valorTotal: emAberto },
        { ...dados, valorPagoConfirmado: Math.max(0, adicional) },
      );
    }
  }
}

export async function calcularTaxaEntrega(distanciaKm) {
  return api(`/api/publico/entregas/taxa?distanciaKm=${encodeURIComponent(distanciaKm)}`);
}
