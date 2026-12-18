import api from "./api.js";

/*
  Cardápios da Marmita do Dia na API (/api/admin/marmitas) no formato do Sistema da Loja.
  Publicar cria/atualiza a promoção do dia e deixa o produto "Marmita do Dia" à venda (se a data for hoje).
*/

const STATUS = { PREPARACAO: "preparacao", PUBLICADO: "publicado", ENCERRADO: "encerrado" };
const minusculo = (valor) => String(valor ?? "").toLowerCase();

function itemDaApi(item) {
  return {
    id: item.id,
    nome: item.nome,
    categoria: minusculo(item.categoria) || "principal",
    fixo: Boolean(item.fixo),
    disponivel: item.disponivel !== false,
    descricao: item.descricao ?? "",
  };
}

export function marmitaDaApi(marmita) {
  const publicacao = marmita.publicacao
    ? {
        ...marmita.publicacao,
        valorNormal: Number(marmita.publicacao.valorNormal),
        valorPromocional: Number(marmita.publicacao.valorPromocional),
        quantidadeMinimaPromocao: Number(marmita.publicacao.quantidadeMinimaPromocao),
        promocaoAtiva: Boolean(marmita.publicacao.promocaoAtiva),
        observacoes: marmita.publicacao.observacoes ?? "",
        itens: (marmita.publicacao.itens ?? []).map(itemDaApi),
      }
    : null;

  return {
    id: marmita.id,
    data: marmita.data,
    titulo: marmita.titulo,
    descricao: marmita.descricao ?? "",
    observacoes: marmita.observacoes ?? "",
    status: STATUS[marmita.status] ?? "preparacao",
    valorNormal: Number(marmita.valorNormal),
    promocaoAtiva: Boolean(marmita.promocaoAtiva),
    quantidadeMinimaPromocao: Number(marmita.quantidadeMinimaPromocao),
    valorPromocional: Number(marmita.valorPromocional),
    produtoId: marmita.produtoId ?? null,
    itens: (marmita.itens ?? []).map(itemDaApi),
    publicacao,
    publicadoEm: marmita.publicadoEm ?? null,
    encerradoEm: marmita.encerradoEm ?? null,
  };
}

function hojeMais(dias) {
  const data = new Date(Date.now() + dias * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(data);
}

export async function carregarMarmitas() {
  const lista = await api(`/api/admin/marmitas?inicio=${hojeMais(-180)}&fim=${hojeMais(90)}`);
  return lista.map(marmitaDaApi);
}

export async function criarMarmita(data, copiarDeId = null, valorNormal = null) {
  return marmitaDaApi(
    await api("/api/admin/marmitas", {
      method: "POST",
      body: { data, copiarDeId, valorNormal },
    }),
  );
}

export async function salvarMarmita(marmita) {
  const numero = (valor) => {
    const convertido = Number(String(valor ?? "").replace(",", "."));
    return Number.isFinite(convertido) ? convertido : null;
  };
  return marmitaDaApi(
    await api(`/api/admin/marmitas/${marmita.id}`, {
      method: "PUT",
      body: {
        titulo: marmita.titulo || null,
        descricao: marmita.descricao || null,
        observacoes: marmita.observacoes || null,
        valorNormal: numero(marmita.valorNormal),
        promocaoAtiva: Boolean(marmita.promocaoAtiva),
        quantidadeMinimaPromocao: numero(marmita.quantidadeMinimaPromocao),
        valorPromocional: numero(marmita.valorPromocional),
        produtoId: marmita.produtoId ?? null,
        itens: marmita.itens.map((item) => ({
          nome: item.nome,
          categoria: String(item.categoria || "principal").toUpperCase(),
          fixo: Boolean(item.fixo),
          disponivel: item.disponivel !== false,
          descricao: item.descricao || null,
        })),
      },
    }),
  );
}

export async function publicarMarmita(id) {
  return marmitaDaApi(await api(`/api/admin/marmitas/${id}/publicar`, { method: "POST" }));
}

export async function encerrarMarmita(id) {
  return marmitaDaApi(await api(`/api/admin/marmitas/${id}/encerrar`, { method: "POST" }));
}
