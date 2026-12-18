"use strict";

/**
 * =========================================================
 * FINALIZAÇÃO DO PEDIDO - WEB SITE APP (integrado à API)
 * =========================================================
 * - Itens, preços e promoções: /api/publico/cardapio (o total final vem do servidor).
 * - Situação da loja e janelas de hoje: /api/publico/loja.
 * - Faixas de entrega: /api/publico/entregas/disponibilidade.
 * - Taxa de entrega por distância: /api/publico/entregas/taxa.
 * - Envio: POST /api/publico/pedidos (ou /api/cliente/pedidos, se logado)
 *   com cabeçalho Idempotency-Key (reenvio seguro, sem pedido duplicado).
 * =========================================================
 */

import { inicializarTema } from "./tema.js";
import { inicializarIdiomas, traduzir } from "./IDIOMAS/i18n.js";
import {
  produtos,
  CHAVE_CARRINHO,
  carregarCatalogo,
  calcularItensEstimados,
} from "./dadosCardapio.js";
import {
  api,
  gerarChaveIdempotencia,
  salvarPedidoParaAcompanhar,
} from "./api.js";

/* 01. ELEMENTOS DA PÁGINA */
const elementos = {
  formulario: document.getElementById("formularioPedido"),
  modalidades: document.querySelectorAll('input[name="modalidade"]'),
  secaoEndereco: document.getElementById("secaoEndereco"),
  data: document.getElementById("pedidoData"),
  horario: document.getElementById("pedidoHorario"),
  itens: document.getElementById("pedidoItens"),
  subtotal: document.getElementById("pedidoSubtotal"),
  taxa: document.getElementById("pedidoTaxaEntrega"),
  total: document.getElementById("pedidoTotal"),
  confirmar: document.getElementById("confirmarPedido"),
  situacao: document.getElementById("pedidoSituacaoLoja"),
  pagamento: document.getElementById("formaPagamento"),
  campoTroco: document.getElementById("campoTroco"),
  troco: document.getElementById("pedidoTroco"),
  distancia: document.getElementById("entregaDistancia"),
};

const camposObrigatoriosEndereco = [
  "entregaRua",
  "entregaNumero",
  "entregaBairro",
  "entregaCidade",
  "entregaEstado",
  "entregaDistancia",
];

const FORMAS_PAGAMENTO = {
  dinheiro: "DINHEIRO",
  pix: "PIX",
  credito: "CREDITO",
  debito: "DEBITO",
  vale_refeicao: "VALE_REFEICAO",
  vale_alimentacao: "VALE_ALIMENTACAO",
};

const CHAVES_PRODUTOS = {
  "marmita-dia": "marmitaTitulo",
  "almoco-01": "pratoCarne",
  "almoco-02": "pratoCarneAcebolada",
  "almoco-03": "pratoFrango",
  "almoco-04": "pratoFrangoAcebolado",
  "almoco-05": "pratoVegetariano",
  "almoco-06": "pratoVegetarianoAcebolado",
  "almoco-07": "pratoParmegianaCarne",
  "almoco-08": "pratoParmegianaFrango",
  "noite-01": "burgerClassico",
  "noite-02": "burgerTradicional",
  "noite-03": "burgerTradicionalAlho",
  "noite-04": "burgerCostela",
  "noite-05": "burgerEspecial",
  "noite-06": "burgerCrocCroc",
  "noite-07": "burgerBrisketClassico",
  "noite-08": "burgerBrisketProvolone",
  "noite-09": "burgerBrisketBBQ",
  "noite-10": "burgerBrisketPicante",
  "noite-11": "burgerPulledPorkBBQ",
  "noite-12": "burgerPulledPork",
  "extra-arroz": "extraArroz",
  "extra-feijao": "extraFeijao",
  "extra-salada": "extraSalada",
  "extra-batata": "extraBatata",
  "extra-carne": "extraCarne",
  "extra-carne-acebolada": "extraCarneAcebolada",
  "extra-frango": "extraFrango",
  "extra-frango-acebolado": "extraFrangoAcebolado",
  "extra-ovos": "extraOvos",
  "bebida-refrigerante-lata": "bebidaRefrigeranteLata",
  "bebida-refrigerante-garrafa": "bebidaRefrigeranteGarrafa",
  "bebida-suco": "bebidaSuco",
  "bebida-agua": "bebidaAgua",
};

/* Estado carregado da API */
const estado = {
  loja: null,
  faixasEntrega: [],
  taxa: { valor: null, erro: "", carregando: false },
  sessao: null,
  enviando: false,
  // Mesma chave enquanto o conteúdo não muda: um reenvio não duplica o pedido.
  chaveIdempotencia: null,
  assinaturaEnvio: null,
};

/* 02. FUNÇÕES AUXILIARES */
function traduzirNomeProduto(id, nome) {
  const chave = CHAVES_PRODUTOS[id];
  if (!chave) return nome;
  const texto = traduzir(chave);
  return texto === chave ? nome : texto;
}

function formatarMoeda(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function numeroDecimal(texto) {
  const valor = Number(String(texto ?? "").trim().replace(",", "."));
  return Number.isFinite(valor) ? valor : NaN;
}

function obterModalidade() {
  return (
    document.querySelector('input[name="modalidade"]:checked')?.value || null
  );
}

function horaAtualLoja() {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}

const paraMinutos = (hora) => {
  const [h, m] = String(hora).slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};

const paraHora = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

/* 03. CARRINHO */
function obterCarrinho() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "{}");
    if (dados && typeof dados === "object" && !Array.isArray(dados)) {
      return Object.fromEntries(
        Object.entries(dados).filter(
          ([id, quantidade]) =>
            Object.hasOwn(produtos, id) &&
            Number.isInteger(quantidade) &&
            quantidade >= 1 &&
            quantidade <= 99,
        ),
      );
    }
  } catch (erro) {
    console.warn("Erro ao carregar o carrinho:", erro);
  }
  return {};
}

function obterItensCarrinho() {
  return calcularItensEstimados(obterCarrinho()).map((item) => ({
    ...item,
    nome: traduzirNomeProduto(item.id, produtos[item.id].nome),
    disponivel: produtos[item.id].disponivel,
  }));
}

function calcularSubtotal(itens = obterItensCarrinho()) {
  return itens.reduce((total, item) => total + item.total, 0);
}

/* 04. RESUMO DO PEDIDO */
function carregarResumoPedido() {
  if (!elementos.itens) return;

  const itens = obterItensCarrinho();
  elementos.itens.replaceChildren();

  if (itens.length === 0) {
    const mensagem = document.createElement("p");
    mensagem.className = "pedido-carrinho-vazio";
    mensagem.textContent = traduzir("pedidoPaginaCarrinhoVazio");
    elementos.itens.appendChild(mensagem);
  } else {
    itens.forEach((produto) => {
      const item = document.createElement("div");
      item.className = "pedido-resumo-item";

      const informacoes = document.createElement("div");
      informacoes.className = "pedido-resumo-item-info";

      const nome = document.createElement("strong");
      nome.textContent = produto.nome;

      const detalhe = document.createElement("small");
      detalhe.textContent = `${produto.quantidade} x ${formatarMoeda(produto.preco)}`;
      if (produto.preco < produto.precoNormal) {
        detalhe.textContent += ` (${traduzir("pedidoPaginaPromocao")})`;
      }
      if (!produto.disponivel) {
        detalhe.textContent += ` · ${traduzir("pedidoPaginaItemIndisponivel")}`;
      }

      const valor = document.createElement("strong");
      valor.textContent = formatarMoeda(produto.total);

      informacoes.append(nome, detalhe);
      item.append(informacoes, valor);
      elementos.itens.appendChild(item);
    });
  }

  atualizarValoresPedido(itens);
  atualizarBotaoConfirmar(itens);
}

function atualizarBotaoConfirmar(itens = obterItensCarrinho()) {
  if (!elementos.confirmar) return;
  const lojaAceita = estado.loja?.situacao?.aceitandoPedidosWeb !== false;
  elementos.confirmar.disabled =
    itens.length === 0 || estado.enviando || !lojaAceita;
}

/* 05. VALORES DO PEDIDO */
function atualizarValoresPedido(itens = obterItensCarrinho()) {
  if (!elementos.subtotal || !elementos.taxa || !elementos.total) return;

  const modalidade = obterModalidade();
  const subtotal = calcularSubtotal(itens);

  elementos.subtotal.textContent = formatarMoeda(subtotal);

  if (itens.length === 0) {
    elementos.taxa.textContent = formatarMoeda(0);
    elementos.total.textContent = formatarMoeda(0);
    return;
  }

  if (modalidade === "entrega") {
    if (estado.taxa.carregando) {
      elementos.taxa.textContent = traduzir("pedidoPaginaCalculando");
      elementos.total.textContent = traduzir("pedidoPaginaACalcular");
    } else if (estado.taxa.valor != null) {
      elementos.taxa.textContent =
        estado.taxa.valor === 0
          ? traduzir("pedidoPaginaEntregaGratis")
          : formatarMoeda(estado.taxa.valor);
      elementos.total.textContent = formatarMoeda(subtotal + estado.taxa.valor);
    } else {
      elementos.taxa.textContent = estado.taxa.erro
        ? traduzir("pedidoPaginaTaxaIndisponivel")
        : traduzir("pedidoPaginaACalcular");
      elementos.total.textContent = traduzir("pedidoPaginaPendente");
    }
  } else if (modalidade === "retirada") {
    elementos.taxa.textContent = formatarMoeda(0);
    elementos.total.textContent = formatarMoeda(subtotal);
  } else {
    elementos.taxa.textContent = traduzir("pedidoPaginaADefinir");
    elementos.total.textContent = traduzir("pedidoPaginaACalcular");
  }
}

/* 06. SITUAÇÃO DA LOJA */
function mostrarSituacaoLoja() {
  const caixa = elementos.situacao;
  if (!caixa) return;

  if (!estado.loja) {
    caixa.hidden = false;
    caixa.className = "pedido-situacao-loja pedido-situacao-erro";
    caixa.textContent = traduzir("pedidoPaginaLojaIndisponivel");
    return;
  }

  const situacao = estado.loja.situacao;
  caixa.hidden = false;

  if (situacao?.aceitandoPedidosWeb) {
    caixa.className = "pedido-situacao-loja pedido-situacao-aberta";
    caixa.textContent = traduzir("pedidoPaginaLojaAceitando");
  } else {
    caixa.className = "pedido-situacao-loja pedido-situacao-fechada";
    caixa.textContent =
      situacao?.mensagem || traduzir("pedidoPaginaLojaFechada");
  }

  // Modalidades desativadas pela loja
  elementos.modalidades.forEach((opcao) => {
    const ativa =
      opcao.value === "entrega"
        ? estado.loja.aceitaEntregas
        : estado.loja.aceitaRetiradas;
    opcao.disabled = !ativa;
    opcao.closest(".pedido-modalidade")?.classList.toggle("pedido-modalidade-indisponivel", !ativa);
  });
}

/* 07. MODALIDADES DE RECEBIMENTO */
function atualizarModalidade() {
  const teleEntrega = obterModalidade() === "entrega";

  if (elementos.secaoEndereco) {
    elementos.secaoEndereco.hidden = !teleEntrega;
    elementos.secaoEndereco
      .querySelectorAll("input, select, textarea")
      .forEach((campo) => {
        campo.disabled = !teleEntrega;
        campo.required =
          teleEntrega && camposObrigatoriosEndereco.includes(campo.id);
      });
  }

  carregarHorarios();
  atualizarValoresPedido();
}

/* 08. DATA DO PEDIDO (pedidos pelo site são sempre para hoje) */
function configurarDataPedido() {
  if (!elementos.data) return;
  const hoje =
    estado.loja?.situacao?.data ||
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  elementos.data.value = hoje;
  elementos.data.min = hoje;
  elementos.data.max = hoje;
}

/* 09. HORÁRIOS */
function adicionarOpcao(valor, texto, desabilitada = false, dados = {}) {
  const opcao = document.createElement("option");
  opcao.value = valor;
  opcao.textContent = texto;
  opcao.disabled = desabilitada;
  Object.entries(dados).forEach(([chave, conteudo]) => {
    opcao.dataset[chave] = conteudo;
  });
  elementos.horario.appendChild(opcao);
}

/** Retirada: horários a cada 15 minutos dentro das janelas de pedidos pelo site de hoje. */
function horariosRetirada() {
  const janelas = estado.loja?.situacao?.janelasHoje ?? [];
  const antecedencia = 15;
  const agora = paraMinutos(horaAtualLoja()) + antecedencia;
  const lista = [];

  janelas.forEach((janela) => {
    if (!janela.inicioPedidosWeb || !janela.fimPedidosWeb) return;
    const fimWeb = paraMinutos(janela.fimPedidosWeb);
    if (paraMinutos(horaAtualLoja()) >= fimWeb) return;
    const inicio = Math.max(paraMinutos(janela.horaAbertura), agora);
    const fim = paraMinutos(janela.horaFechamento);
    for (let m = Math.ceil(inicio / 15) * 15; m <= fim - 15; m += 15) {
      lista.push({ hora: paraHora(m), periodo: janela.periodo });
    }
  });

  return lista;
}

async function carregarHorarios() {
  if (!elementos.horario) return;

  const modalidade = obterModalidade();
  const selecionado = elementos.horario.value;

  elementos.horario.replaceChildren();
  adicionarOpcao("", traduzir("pedidoPaginaSelecionarHorario"), true);
  elementos.horario.options[0].selected = true;

  if (modalidade === "entrega") {
    try {
      estado.faixasEntrega = await api("/api/publico/entregas/disponibilidade");
    } catch (erro) {
      estado.faixasEntrega = [];
      console.warn("Não foi possível carregar os horários de entrega.", erro);
    }

    if (obterModalidade() !== "entrega") return;

    estado.faixasEntrega.forEach((faixa) => {
      const hora = String(faixa.horario).slice(0, 5);
      const texto = faixa.disponivel
        ? hora
        : `${hora} - ${faixa.motivoIndisponivel || traduzir("pedidoPaginaHorarioEsgotado")}`;
      adicionarOpcao(String(faixa.id), texto, !faixa.disponivel, {
        periodo: faixa.periodo,
        hora,
      });
    });
  } else if (modalidade === "retirada") {
    horariosRetirada().forEach(({ hora, periodo }) => {
      adicionarOpcao(hora, hora, false, { periodo, hora });
    });
  }

  if (elementos.horario.options.length === 1 && modalidade) {
    elementos.horario.options[0].textContent = traduzir("pedidoPaginaSemHorarios");
  }

  const ainda = [...elementos.horario.options].find(
    (opcao) => opcao.value === selecionado && !opcao.disabled,
  );
  if (ainda) ainda.selected = true;
}

/* 10. TAXA DE ENTREGA (API) */
let temporizadorTaxa = null;

function agendarCalculoTaxa() {
  clearTimeout(temporizadorTaxa);
  const distancia = numeroDecimal(elementos.distancia?.value);

  if (!Number.isFinite(distancia) || distancia < 0) {
    estado.taxa = { valor: null, erro: "", carregando: false };
    atualizarValoresPedido();
    return;
  }

  estado.taxa = { valor: null, erro: "", carregando: true };
  atualizarValoresPedido();

  temporizadorTaxa = setTimeout(async () => {
    try {
      const calculo = await api(
        `/api/publico/entregas/taxa?distanciaKm=${encodeURIComponent(distancia)}`,
      );
      estado.taxa = { valor: Number(calculo.valorTaxa), erro: "", carregando: false };
      elementos.distancia.setCustomValidity("");
    } catch (erro) {
      estado.taxa = { valor: null, erro: erro.message, carregando: false };
      elementos.distancia.setCustomValidity(erro.message);
    }
    atualizarValoresPedido();
  }, 350);
}

/* 11. PAGAMENTO */
function atualizarPagamento() {
  const dinheiro = elementos.pagamento?.value === "dinheiro";
  if (elementos.campoTroco) {
    elementos.campoTroco.hidden = !dinheiro;
  }
  if (!dinheiro && elementos.troco) {
    elementos.troco.value = "";
  }
}

async function carregarFormasPagamento() {
  try {
    const formas = await api("/api/publico/formas-pagamento");
    const ativas = new Set(formas.filter((f) => f.ativo).map((f) => f.codigo));
    Array.from(elementos.pagamento?.options ?? []).forEach((opcao) => {
      const codigo = FORMAS_PAGAMENTO[opcao.value];
      if (codigo) {
        opcao.disabled = !ativas.has(codigo);
      }
    });
  } catch (erro) {
    console.warn("Não foi possível carregar as formas de pagamento.", erro);
  }
}

/* 12. VALIDAÇÃO */
function validarPedido() {
  const formulario = elementos.formulario;
  if (!formulario) return false;

  const nome = document.getElementById("clienteNome");
  const telefone = document.getElementById("clienteTelefone");
  const cep = document.getElementById("entregaCep");
  const estadoUf = document.getElementById("entregaEstado");
  const modalidade = obterModalidade();
  const itens = obterItensCarrinho();

  if (itens.length === 0) {
    alert(traduzir("pedidoPaginaCarrinhoVazio"));
    return false;
  }

  const indisponivel = itens.find((item) => !item.disponivel);
  if (indisponivel) {
    alert(`${indisponivel.nome}: ${traduzir("pedidoPaginaItemIndisponivel")}`);
    return false;
  }

  formulario.querySelectorAll("input, select, textarea").forEach((campo) => {
    campo.setCustomValidity("");
  });

  if (nome.value.trim().length < 3) {
    nome.setCustomValidity(traduzir("pedidoPaginaErroNome"));
  }

  if (!/^\d{10,11}$/.test(telefone.value.replace(/\D/g, ""))) {
    telefone.setCustomValidity(traduzir("pedidoPaginaErroTelefone"));
  }

  if (modalidade === "entrega") {
    const cepNumeros = cep.value.replace(/\D/g, "");
    if (cepNumeros && !/^\d{8}$/.test(cepNumeros)) {
      cep.setCustomValidity(traduzir("pedidoPaginaErroCep"));
    }

    for (const id of camposObrigatoriosEndereco) {
      const campo = document.getElementById(id);
      if (!campo.value.trim()) {
        campo.setCustomValidity(traduzir("pedidoPaginaErroCampo"));
      }
    }

    if (estadoUf.value.trim() && !/^[A-Za-z]{2}$/.test(estadoUf.value.trim())) {
      estadoUf.setCustomValidity(traduzir("pedidoPaginaErroUf"));
    }

    if (estado.taxa.erro) {
      elementos.distancia.setCustomValidity(estado.taxa.erro);
    } else if (elementos.distancia.value.trim() && estado.taxa.valor == null) {
      elementos.distancia.setCustomValidity(traduzir("pedidoPaginaCalculando"));
    }
  }

  const opcaoHorario = elementos.horario.selectedOptions[0];
  if (!opcaoHorario || !opcaoHorario.value || opcaoHorario.disabled) {
    elementos.horario.setCustomValidity(traduzir("pedidoPaginaErroHorario"));
  }

  if (!FORMAS_PAGAMENTO[elementos.pagamento.value]) {
    elementos.pagamento.setCustomValidity(traduzir("pedidoPaginaErroPagamento"));
  }

  if (elementos.troco?.value.trim()) {
    const troco = numeroDecimal(elementos.troco.value);
    if (!Number.isFinite(troco) || troco <= 0) {
      elementos.troco.setCustomValidity(traduzir("pedidoPaginaErroTroco"));
    }
  }

  return formulario.reportValidity();
}

/* 13. MONTAGEM E ENVIO */
function montarPedido() {
  const modalidade = obterModalidade();
  const opcaoHorario = elementos.horario.selectedOptions[0];
  const valor = (id) => document.getElementById(id)?.value.trim() || "";
  const observacoes = [valor("observacoesPedido")];

  if (modalidade === "retirada") {
    observacoes.unshift(`Retirada prevista: ${opcaoHorario.dataset.hora}`);
  }

  const trocoPara =
    elementos.pagamento.value === "dinheiro" && elementos.troco?.value.trim()
      ? numeroDecimal(elementos.troco.value)
      : null;

  return {
    nomeCliente: valor("clienteNome"),
    telefoneCliente: valor("clienteTelefone").replace(/\D/g, ""),
    tipoAtendimento: modalidade === "entrega" ? "ENTREGA" : "RETIRADA",
    periodo: opcaoHorario.dataset.periodo,
    horarioEntregaId: modalidade === "entrega" ? Number(opcaoHorario.value) : null,
    entrega:
      modalidade === "entrega"
        ? {
            nomeDestinatario: valor("clienteNome"),
            telefoneDestinatario: valor("clienteTelefone").replace(/\D/g, ""),
            cep: valor("entregaCep").replace(/\D/g, "") || null,
            logradouro: valor("entregaRua"),
            numero: valor("entregaNumero"),
            complemento: valor("entregaComplemento") || null,
            bairro: valor("entregaBairro"),
            cidade: valor("entregaCidade"),
            estado: valor("entregaEstado").toUpperCase(),
            distanciaKm: numeroDecimal(valor("entregaDistancia")),
          }
        : null,
    itens: Object.entries(obterCarrinho()).map(([id, quantidade]) => ({
      produtoId: produtos[id].apiId,
      quantidade,
    })),
    observacoes: observacoes.filter(Boolean).join(" | ") || null,
    pagamento: {
      formaPagamento: FORMAS_PAGAMENTO[elementos.pagamento.value],
      trocoPara,
    },
  };
}

function mostrarConfirmacao(pedido) {
  const modalidade = obterModalidade();
  const opcaoHorario = elementos.horario.selectedOptions[0];

  document.getElementById("confirmacaoCliente").textContent = pedido.nomeCliente;
  document.getElementById("confirmacaoModalidade").textContent =
    modalidade === "entrega"
      ? traduzir("pedidoPaginaEntrega")
      : traduzir("pedidoPaginaRetirada");
  document.getElementById("confirmacaoHorario").textContent =
    pedido.horarioEntrega
      ? String(pedido.horarioEntrega).slice(0, 5)
      : opcaoHorario?.dataset.hora || "";
  document.getElementById("confirmacaoCodigo").textContent = pedido.codigo;
  document.getElementById("confirmacaoTotal").textContent = formatarMoeda(
    Number(pedido.valorTotal),
  );

  const link = document.getElementById("confirmacaoAcompanhar");
  if (link) {
    link.href = `./acompanhamento.html?codigo=${encodeURIComponent(pedido.codigo)}`;
  }

  const modalElemento = document.getElementById("modalConfirmacaoPedido");
  if (window.bootstrap?.Modal) {
    window.bootstrap.Modal.getOrCreateInstance(modalElemento).show();
  } else {
    // Sem o JavaScript do Bootstrap (CDN bloqueado): mostra o resumo e leva ao acompanhamento.
    alert(`${traduzir("pedidoPaginaConfirmacaoTitulo")}\n${traduzir("pedidoPaginaConfirmacaoCodigo")} ${pedido.codigo}`);
    window.location.href = link?.href || "./acompanhamento.html";
  }
}

async function enviarPedido(evento) {
  evento.preventDefault();

  if (estado.enviando || !validarPedido()) return;

  const dados = montarPedido();
  const assinatura = JSON.stringify(dados);

  if (assinatura !== estado.assinaturaEnvio) {
    estado.assinaturaEnvio = assinatura;
    estado.chaveIdempotencia = gerarChaveIdempotencia();
  }

  estado.enviando = true;
  atualizarBotaoConfirmar();
  const textoBotao = elementos.confirmar?.querySelector("span");
  const textoOriginal = textoBotao?.textContent;
  if (textoBotao) textoBotao.textContent = traduzir("pedidoPaginaEnviando");

  try {
    const rota =
      estado.sessao?.autenticado && estado.sessao.tipo === "CLIENTE"
        ? "/api/cliente/pedidos"
        : "/api/publico/pedidos";

    const pedido = await api(rota, {
      method: "POST",
      headers: { "Idempotency-Key": estado.chaveIdempotencia },
      body: dados,
    });

    salvarPedidoParaAcompanhar(pedido.codigo, pedido.tokenAcompanhamento);

    try {
      localStorage.removeItem(CHAVE_CARRINHO);
    } catch {
      /* ignora */
    }

    estado.chaveIdempotencia = null;
    estado.assinaturaEnvio = null;

    elementos.formulario.reset();
    carregarResumoPedido();
    estado.enviando = false;
    mostrarConfirmacao(pedido);
  } catch (erro) {
    alert(`${traduzir("pedidoPaginaErroEnvio")}\n\n${erro.message}`);
    // Horários e taxa podem ter mudado: recarrega.
    carregarHorarios();
  } finally {
    estado.enviando = false;
    if (textoBotao) textoBotao.textContent = textoOriginal;
    atualizarBotaoConfirmar();
  }
}

/* 14. EVENTOS */
function configurarEventosPedido() {
  elementos.modalidades.forEach((modalidade) => {
    modalidade.addEventListener("change", atualizarModalidade);
  });

  elementos.distancia?.addEventListener("input", agendarCalculoTaxa);
  elementos.pagamento?.addEventListener("change", atualizarPagamento);

  document.addEventListener("idiomaAlterado", () => {
    carregarResumoPedido();
    carregarHorarios();
    mostrarSituacaoLoja();
    elementos.formulario
      ?.querySelectorAll("input, select, textarea")
      .forEach((campo) => campo.setCustomValidity(""));
  });

  elementos.formulario?.addEventListener("submit", enviarPedido);

  ["input", "change"].forEach((tipo) => {
    elementos.formulario?.addEventListener(tipo, (evento) => {
      if (
        evento.target !== elementos.distancia &&
        typeof evento.target.setCustomValidity === "function"
      ) {
        evento.target.setCustomValidity("");
      }
    });
  });
}

/* 15. INICIALIZAÇÃO */
async function carregarDadosIniciais() {
  const [loja, sessao] = await Promise.all([
    api("/api/publico/loja").catch((erro) => {
      console.warn("Não foi possível carregar a situação da loja.", erro);
      return null;
    }),
    api("/api/auth/sessao").catch(() => null),
    carregarCatalogo(),
    carregarFormasPagamento(),
  ]);

  estado.loja = loja;
  estado.sessao = sessao;

  // Cidade/UF padrão: as do restaurante (o cliente pode alterar).
  const cidade = document.getElementById("entregaCidade");
  const uf = document.getElementById("entregaEstado");
  if (cidade && !cidade.value && loja?.cidade) cidade.value = loja.cidade;
  if (uf && !uf.value && loja?.estado) uf.value = loja.estado;

  // Cliente logado: preenche nome automaticamente.
  if (sessao?.autenticado && sessao.tipo === "CLIENTE") {
    const nome = document.getElementById("clienteNome");
    if (nome && !nome.value) nome.value = sessao.nome || "";
  }
}

async function iniciarPaginaPedido() {
  inicializarTema();
  inicializarIdiomas();
  configurarEventosPedido();

  await carregarDadosIniciais();

  configurarDataPedido();
  mostrarSituacaoLoja();
  carregarResumoPedido();
  atualizarModalidade();
  atualizarPagamento();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarPaginaPedido, {
    once: true,
  });
} else {
  iniciarPaginaPedido();
}
