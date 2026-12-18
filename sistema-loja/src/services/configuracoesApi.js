import api from "./api.js";
import { diasSemana } from "../data/configuracoes.js";

/*
  Conversão entre as Configurações do Sistema da Loja e a API:
  - estabelecimento  -> /api/admin/configuracoes (nome, contatos, endereço)
  - funcionamento    -> /api/admin/horarios-funcionamento (um registro por dia e período)
                        + canal WEB (fechamento temporário = site deixa de aceitar pedidos)
  - atendimento      -> /api/admin/configuracoes (modalidades, mínimo, distâncias, antecedência)
                        + /api/admin/formas-pagamento (ativa/desativa)
  "responsavel" ainda não existe na API (decisão pendente) e fica apenas nesta sessão.
*/

const PERIODOS = { almoco: "ALMOCO", hamburgueres: "JANTAR" };
const FORMAS = { dinheiro: "DINHEIRO", pix: "PIX", debito: "DEBITO", credito: "CREDITO" };

const hora = (valor) => (valor ? String(valor).slice(0, 5) : "");
const decimal = (valor) =>
  valor == null ? "" : String(Number(valor)).replace(".", ",");

function montarPeriodo(registros, periodo) {
  const doPeriodo = registros.filter((h) => h.periodo === periodo);
  const ativos = doPeriodo.filter((h) => h.ativo);
  const referencia = ativos[0] ?? doPeriodo[0] ?? null;

  return {
    ativo: ativos.length > 0,
    dias: Object.fromEntries(
      diasSemana.map(({ id }, indice) => [
        id,
        ativos.some((h) => h.diaSemana === indice + 1),
      ]),
    ),
    inicio: hora(referencia?.horaAbertura),
    fim: hora(referencia?.horaFechamento),
    inicioWeb: hora(referencia?.inicioPedidosWeb),
    fimWeb: hora(referencia?.fimPedidosWeb),
  };
}

export async function carregarConfiguracoes() {
  const [config, horarios, formas, canais] = await Promise.all([
    api("/api/admin/configuracoes"),
    api("/api/admin/horarios-funcionamento"),
    api("/api/admin/formas-pagamento"),
    api("/api/admin/canais"),
  ]);

  const almoco = montarPeriodo(horarios, "ALMOCO");
  const hamburgueres = montarPeriodo(horarios, "JANTAR");
  const web = canais.find((canal) => canal.codigo === "WEB");

  return {
    estabelecimento: {
      nome: config.nomeFantasia ?? "",
      responsavel: "",
      telefone: config.telefone ?? "",
      whatsapp: config.whatsapp ?? "",
      email: config.email ?? "",
      endereco: {
        cep: config.cep ?? "",
        rua: config.logradouro ?? "",
        numero: config.numero ?? "",
        bairro: config.bairro ?? "",
        cidade: config.cidade ?? "",
        estado: config.estado ?? "",
        complemento: config.complemento ?? "",
      },
    },
    funcionamento: {
      almoco,
      hamburgueres,
      dias: Object.fromEntries(
        diasSemana.map(({ id }) => [id, almoco.dias[id] || hamburgueres.dias[id]]),
      ),
      fechamentoTemporario: web ? web.aceitaPedidos !== true : false,
    },
    atendimento: {
      entrega: config.aceitaEntregas === true,
      retirada: config.aceitaRetiradas === true,
      local: config.aceitaConsumoLocal === true,
      pedidoMinimo: decimal(config.pedidoMinimo),
      distanciaGratisKm: decimal(config.distanciaEntregaGratisKm),
      distanciaMaximaKm: decimal(config.distanciaMaximaEntregaKm),
      antecedenciaMinutos: String(config.antecedenciaMinimaEntregaMinutos ?? 30),
      taxaEntrega: 0,
      pagamentos: Object.fromEntries(
        Object.entries(FORMAS).map(([id, codigo]) => [
          id,
          formas.some((forma) => forma.codigo === codigo && forma.ativo),
        ]),
      ),
    },
    // Dados brutos usados para salvar sem perder campos que a tela não exibe
    _api: { config, horarios, formas, canais },
  };
}

function corpoConfiguracao(config, alteracoes) {
  return {
    nomeFantasia: config.nomeFantasia,
    razaoSocial: config.razaoSocial,
    cnpj: config.cnpj,
    descricao: config.descricao,
    telefone: config.telefone,
    whatsapp: config.whatsapp,
    email: config.email,
    cep: config.cep,
    logradouro: config.logradouro,
    numero: config.numero,
    complemento: config.complemento,
    bairro: config.bairro,
    cidade: config.cidade,
    estado: config.estado,
    logoUrl: config.logoUrl,
    instagramUrl: config.instagramUrl,
    aceitaEntregas: config.aceitaEntregas,
    aceitaRetiradas: config.aceitaRetiradas,
    aceitaConsumoLocal: config.aceitaConsumoLocal,
    pedidoMinimo: config.pedidoMinimo,
    mensagemLojaFechada: config.mensagemLojaFechada,
    distanciaEntregaGratisKm: config.distanciaEntregaGratisKm,
    distanciaMaximaEntregaKm: config.distanciaMaximaEntregaKm,
    antecedenciaMinimaEntregaMinutos: config.antecedenciaMinimaEntregaMinutos,
    ...alteracoes,
  };
}

const vazioParaNulo = (valor) => {
  const texto = String(valor ?? "").trim();
  return texto ? texto : null;
};

export async function salvarEstabelecimento(dados, brutos) {
  await api("/api/admin/configuracoes", {
    method: "PUT",
    body: corpoConfiguracao(brutos.config, {
      nomeFantasia: dados.nome,
      telefone: vazioParaNulo(dados.telefone),
      whatsapp: vazioParaNulo(dados.whatsapp),
      email: vazioParaNulo(dados.email),
      cep: vazioParaNulo(dados.endereco.cep),
      logradouro: vazioParaNulo(dados.endereco.rua),
      numero: vazioParaNulo(dados.endereco.numero),
      bairro: vazioParaNulo(dados.endereco.bairro),
      cidade: vazioParaNulo(dados.endereco.cidade),
      estado: vazioParaNulo(dados.endereco.estado),
      complemento: vazioParaNulo(dados.endereco.complemento),
    }),
  });
}

export async function salvarFuncionamento(dados, brutos) {
  const { horarios, canais } = brutos;

  // Primeiro desativa o que deixou de existir (evita sobreposição temporária), depois grava o restante.
  const operacoes = [];
  for (const [chave, periodo] of Object.entries(PERIODOS)) {
    const valores = dados[chave];
    diasSemana.forEach(({ id }, indice) => {
      const diaSemana = indice + 1;
      const existente = horarios.find(
        (h) => h.periodo === periodo && h.diaSemana === diaSemana,
      );
      const desejado = valores.ativo && valores.dias[id];
      const corpo = {
        diaSemana,
        periodo,
        horaAbertura: valores.inicio,
        horaFechamento: valores.fim,
        inicioPedidosWeb: valores.inicioWeb || null,
        fimPedidosWeb: valores.fimWeb || null,
        ativo: desejado,
      };
      if (existente && !desejado && existente.ativo) {
        operacoes.unshift(() =>
          api(`/api/admin/horarios-funcionamento/${existente.id}/ativo?ativo=false`, {
            method: "PATCH",
          }),
        );
      } else if (existente && desejado) {
        operacoes.push(() =>
          api(`/api/admin/horarios-funcionamento/${existente.id}`, {
            method: "PUT",
            body: corpo,
          }),
        );
      } else if (!existente && desejado) {
        operacoes.push(() =>
          api("/api/admin/horarios-funcionamento", { method: "POST", body: corpo }),
        );
      }
    });
  }
  for (const operacao of operacoes) {
    await operacao();
  }

  await alterarRecebimentoWeb(!dados.fechamentoTemporario, canais);
}

/** Pausa ou retoma os pedidos do Web Site App (canal WEB). */
export async function alterarRecebimentoWeb(aceitaPedidos, canais) {
  const web = canais.find((canal) => canal.codigo === "WEB");
  if (!web || web.aceitaPedidos === aceitaPedidos) return;
  await api(`/api/admin/canais/${web.id}`, {
    method: "PUT",
    body: {
      nome: web.nome,
      descricao: web.descricao,
      urlExterna: web.urlExterna,
      aceitaPedidos,
      ordemExibicao: web.ordemExibicao,
      ativo: web.ativo,
    },
  });
}

export async function salvarAtendimento(dados, brutos) {
  await api("/api/admin/configuracoes", {
    method: "PUT",
    body: corpoConfiguracao(brutos.config, {
      aceitaEntregas: dados.entrega,
      aceitaRetiradas: dados.retirada,
      aceitaConsumoLocal: dados.local,
      pedidoMinimo: dados.pedidoMinimo,
      distanciaEntregaGratisKm: dados.distanciaGratisKm,
      distanciaMaximaEntregaKm: dados.distanciaMaximaKm,
      antecedenciaMinimaEntregaMinutos: dados.antecedenciaMinutos,
    }),
  });

  for (const [id, codigo] of Object.entries(FORMAS)) {
    const forma = brutos.formas.find((item) => item.codigo === codigo);
    if (forma && forma.ativo !== dados.pagamentos[id]) {
      await api(`/api/admin/formas-pagamento/${forma.id}`, {
        method: "PUT",
        body: {
          nome: forma.nome,
          descricao: forma.descricao,
          ordemExibicao: forma.ordemExibicao,
          ativo: dados.pagamentos[id],
        },
      });
    }
  }
}

export const salvarCategoriaConfiguracao = {
  estabelecimento: salvarEstabelecimento,
  funcionamento: salvarFuncionamento,
  atendimento: salvarAtendimento,
};
