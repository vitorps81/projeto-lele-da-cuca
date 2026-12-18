"use strict";

/**
 * Acompanhamento dos pedidos feitos neste navegador.
 * Usa o token de acompanhamento devolvido pela API na criação do pedido
 * (cabeçalho X-Acompanhamento-Token). O token não identifica o cliente.
 */
import { inicializarTema } from "./tema.js";
import { inicializarIdiomas, traduzir } from "./IDIOMAS/i18n.js";
import { api, listarPedidosSalvos } from "./api.js";

const INTERVALO_ATUALIZACAO = 20000;

const lista = document.getElementById("listaAcompanhamento");

const STATUS_CHAVES = {
  PENDENTE: "acompStatusPendente",
  EM_PREPARO: "acompStatusEmPreparo",
  PRONTO: "acompStatusPronto",
  SAIU_PARA_ENTREGA: "acompStatusSaiu",
  CONCLUIDO: "acompStatusConcluido",
  CANCELADO: "acompStatusCancelado",
  ENTREGA_NAO_REALIZADA: "acompStatusNaoEntregue",
};

const ETAPAS = ["PENDENTE", "EM_PREPARO", "PRONTO", "SAIU_PARA_ENTREGA", "CONCLUIDO"];

const formatarMoeda = (valor) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);

function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto != null) elemento.textContent = texto;
  return elemento;
}

function cartaoPedido(pedido) {
  const cartao = criar("article", `acompanhamento-pedido status-${pedido.status.toLowerCase()}`);

  const cabecalho = criar("div", "acompanhamento-cabecalho");
  cabecalho.append(
    criar("strong", null, `${traduzir("acompPedido")} ${pedido.codigo}`),
    criar("span", "acompanhamento-status", traduzir(STATUS_CHAVES[pedido.status] ?? pedido.status)),
  );

  const etapas = criar("ol", "acompanhamento-etapas");
  const indiceAtual = ETAPAS.indexOf(pedido.status);
  ETAPAS.filter((etapa) => pedido.tipoAtendimento === "ENTREGA" || etapa !== "SAIU_PARA_ENTREGA")
    .forEach((etapa) => {
      const item = criar("li", null, traduzir(STATUS_CHAVES[etapa]));
      if (indiceAtual >= 0 && ETAPAS.indexOf(etapa) <= indiceAtual) {
        item.classList.add("concluida");
      }
      etapas.appendChild(item);
    });

  const detalhes = criar("p", "acompanhamento-detalhes");
  const horario = pedido.horarioEntrega ? ` · ${String(pedido.horarioEntrega).slice(0, 5)}` : "";
  detalhes.textContent = `${pedido.tipoAtendimento === "ENTREGA" ? traduzir("pedidoPaginaEntrega") : traduzir("pedidoPaginaRetirada")}${horario} · ${formatarMoeda(Number(pedido.valorTotal))}`;

  const itens = criar("ul", "acompanhamento-itens");
  (pedido.itens ?? []).forEach((item) => {
    itens.appendChild(criar("li", null, `${item.quantidade}x ${item.nomeProduto}`));
  });

  cartao.append(cabecalho);
  if (!["CANCELADO", "ENTREGA_NAO_REALIZADA"].includes(pedido.status)) {
    cartao.append(etapas);
  }
  cartao.append(detalhes, itens);
  return cartao;
}

async function atualizar() {
  const salvos = listarPedidosSalvos();
  const codigoUrl = new URLSearchParams(location.search).get("codigo");

  if (salvos.length === 0) {
    lista.replaceChildren(criar("p", "pedido-carrinho-vazio", traduzir("acompNenhum")));
    return;
  }

  const ordenados = codigoUrl
    ? [...salvos].sort((a, b) => (a.codigo === codigoUrl ? -1 : b.codigo === codigoUrl ? 1 : 0))
    : salvos;

  const resultados = await Promise.all(
    ordenados.map((salvo) =>
      api("/api/publico/pedidos/acompanhamento", {
        headers: { "X-Acompanhamento-Token": salvo.token },
      })
        .then((pedido) => ({ ...pedido, codigo: pedido.codigo || salvo.codigo }))
        .catch(() => null),
    ),
  );

  const cartoes = resultados.filter(Boolean).map(cartaoPedido);
  lista.replaceChildren(
    ...(cartoes.length ? cartoes : [criar("p", "pedido-carrinho-vazio", traduzir("acompErro"))]),
  );
}

function iniciar() {
  inicializarTema();
  inicializarIdiomas();
  atualizar();
  setInterval(atualizar, INTERVALO_ATUALIZACAO);
  document.addEventListener("idiomaAlterado", atualizar);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciar, { once: true });
} else {
  iniciar();
}
