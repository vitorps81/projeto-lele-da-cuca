
/**
 * =========================================================
 * SISTEMA DE CARDÁPIO - LELÉ DA CUCA
 * ETAPA 14.7 - JAVASCRIPT E TRADUÇÕES
 * =========================================================
 *
 * 01. Configurações
 * 02. Catálogo demonstrativo
 * 03. Traduções dos produtos
 * 04. Armazenamento do carrinho
 * 05. Preparação dos produtos
 * 06. Operações do carrinho
 * 07. Renderização do carrinho
 * 08. Eventos
 * 09. Outras Delícias
 * 10. Aviso demonstrativo
 * 11. Atualização do idioma
 * 12. Inicialização
 *
 * Integração com a API do Lelé Conecta:
 * preços, disponibilidade, Marmita do Dia e "Outras Delícias"
 * são carregados de /api/publico/cardapio e /api/publico/marmita-do-dia.
 * =========================================================
 */

import { inicializarTema } from "./tema.js";

"use strict";

import {
    traduzir,
    aplicarTraducoes,
    inicializarIdiomas
} from "./IDIOMAS/i18n.js";


import {
    produtos,
    CHAVE_CARRINHO,
    carregarCatalogo,
    infoCardapio,
    calcularItensEstimados
} from "./dadosCardapio.js";

import { api } from "./api.js";


/**
 * =========================================================
 * 01. CONFIGURAÇÕES
 * =========================================================
 */

const MODO_DEMONSTRACAO = false;

/** Cardápio publicado da Marmita do Dia (null quando não há publicação hoje). */
let marmitaDoDia = null;

const LIMITE_POR_PRODUTO = 99;

const formatarMoeda = (valor) => {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(valor);
};

const elementos = {
    itens: document.getElementById("itensCarrinho"),
    contador: document.getElementById("contadorCarrinho"),
    subtotal: document.getElementById("subtotalCarrinho"),
    continuar: document.getElementById("continuarPedido")
};


/**
 * =========================================================
 * 03. CHAVES DE TRADUÇÃO DOS PRODUTOS
 * =========================================================
 */

const chavesProdutos = {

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
    "bebida-agua": "bebidaAgua"
};


/**
 * Retorna o nome traduzido do produto.
 * Caso não exista uma chave, utiliza o nome original.
 */
function nomeProdutoTraduzido(id) {

    const produto = produtos[id];

    if (!produto) {
        return "";
    }

    const chave = chavesProdutos[id];

    if (!chave) {
        return produto.nome;
    }

    return traduzir(chave) || produto.nome;
}


/**
 * =========================================================
 * 04. ARMAZENAMENTO DO CARRINHO
 * =========================================================
 */

function carregarCarrinho() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE_CARRINHO) || "{}"
        );

        if (
            !dados ||
            typeof dados !== "object" ||
            Array.isArray(dados)
        ) {
            return {};
        }

        const carrinhoValidado = {};

        for (const [id, quantidade] of Object.entries(dados)) {

            if (
                Object.hasOwn(produtos, id) &&
                Number.isInteger(quantidade) &&
                quantidade > 0 &&
                quantidade <= LIMITE_POR_PRODUTO
            ) {
                carrinhoValidado[id] = quantidade;
            }
        }

        return carrinhoValidado;

    } catch (erro) {

        console.warn(
            "Não foi possível carregar o carrinho.",
            erro
        );

        return {};
    }
}


let carrinho = {};


function salvarCarrinho() {

    try {

        localStorage.setItem(
            CHAVE_CARRINHO,
            JSON.stringify(carrinho)
        );

    } catch (erro) {

        console.warn(
            "Não foi possível salvar o carrinho.",
            erro
        );
    }
}


/**
 * =========================================================
 * 05. PREPARAÇÃO DOS PRODUTOS
 * =========================================================
 */

function textoPreco(produto) {
    if (!produto) {
        return traduzir("cardapioPrecoIndisponivel");
    }
    return formatarMoeda(produto.preco);
}

function configurarBotao(botao, id, produto) {
    if (!botao) return;

    const vendavel = Boolean(produto?.disponivel);

    botao.disabled = !vendavel;
    botao.dataset.adicionar = id;

    if (vendavel) {
        botao.removeAttribute("title");
    } else {
        botao.title = produto
            ? traduzir("cardapioProdutoIndisponivel")
            : traduzir("cardapioProdutoNaoCadastrado");
    }
}

function prepararProdutos() {

    const cards = document.querySelectorAll(
        ".cardapio-produto[data-produto-id]"
    );

    cards.forEach((card) => {

        const id = card.dataset.produtoId;
        const produto = produtos[id];

        const preco = card.querySelector(
            ".cardapio-produto-preco"
        );

        const botao = card.querySelector(
            ".cardapio-adicionar, .btn-adicionar-carrinho"
        );

        const descricao = card.querySelector(
            ".cardapio-produto-descricao"
        );

        if (preco) {
            preco.textContent = produto && !produto.disponivel
                ? `${textoPreco(produto)} · ${traduzir("cardapioIndisponivelHoje")}`
                : textoPreco(produto);
            preco.removeAttribute("data-preco-pendente");
        }

        // Descrição cadastrada no Sistema da Loja substitui o texto provisório.
        if (descricao && produto?.descricao) {
            descricao.removeAttribute("data-i18n");
            descricao.textContent = produto.descricao;
        }

        card.classList.toggle(
            "cardapio-produto-indisponivel",
            !produto?.disponivel
        );

        configurarBotao(botao, id, produto);
    });

    prepararMarmita();
}

/** Tabela e preço da Marmita do Dia conforme o cardápio publicado. */
function prepararMarmita() {

    const secaoMarmita = document.getElementById("marmitas");

    if (!secaoMarmita) {
        return;
    }

    const produto = produtos["marmita-dia"];

    const botaoMarmita = secaoMarmita.querySelector(
        ".cardapio-marmita-rodape .cardapio-adicionar"
    );

    const precoMarmita = secaoMarmita.querySelector(
        ".cardapio-marmita-rodape strong"
    );

    const corpoTabela = secaoMarmita.querySelector(
        ".cardapio-tabela tbody"
    );

    const aviso = secaoMarmita.querySelector(
        "[data-i18n='cardapioAvisoMarmitas'], .cardapio-aviso-marmita-api"
    );

    const publicada = Boolean(marmitaDoDia);
    const vendavel = publicada && marmitaDoDia.disponivelParaVenda && produto?.disponivel;

    if (precoMarmita) {
        if (!publicada || !produto) {
            precoMarmita.textContent = traduzir("cardapioMarmitaNaoPublicada");
        } else {
            let texto = formatarMoeda(marmitaDoDia.valorNormal);
            if (marmitaDoDia.promocaoAtiva) {
                texto += ` · ${traduzir("cardapioPromocaoMarmita")
                    .replace("{qtd}", marmitaDoDia.quantidadeMinimaPromocao)
                    .replace("{valor}", formatarMoeda(marmitaDoDia.valorPromocional))}`;
            }
            precoMarmita.textContent = texto;
        }
    }

    if (corpoTabela && publicada) {
        corpoTabela.replaceChildren();
        marmitaDoDia.itens.forEach((item, indice) => {
            const linha = document.createElement("tr");
            const numero = document.createElement("td");
            numero.textContent = String(indice + 1).padStart(2, "0");
            const nome = document.createElement("td");
            nome.textContent = item.nome;
            linha.append(numero, nome);
            corpoTabela.appendChild(linha);
        });
    }

    if (aviso) {
        aviso.classList.add("cardapio-aviso-marmita-api");
        aviso.removeAttribute("data-i18n");
        aviso.textContent = publicada
            ? (marmitaDoDia.observacoes || traduzir("cardapioMarmitaPublicadaAviso"))
            : traduzir("cardapioMarmitaNaoPublicadaAviso");
    }

    if (botaoMarmita) {
        botaoMarmita.dataset.adicionar = "marmita-dia";
        botaoMarmita.disabled = !vendavel;
        if (vendavel) {
            botaoMarmita.removeAttribute("title");
        } else {
            botaoMarmita.title = traduzir("cardapioMarmitaNaoPublicada");
        }
    }
}


/**
 * =========================================================
 * 06. OPERAÇÕES DO CARRINHO
 * =========================================================
 */

function adicionarProduto(id) {

    if (!Object.hasOwn(produtos, id) || !produtos[id].disponivel) {
        return;
    }

    const quantidadeAtual = carrinho[id] || 0;

    if (quantidadeAtual >= LIMITE_POR_PRODUTO) {

        alert(
            traduzir("carrinhoLimite")
        );

        return;
    }

    carrinho[id] = quantidadeAtual + 1;

    atualizarCarrinho();
}


function aumentarQuantidade(id) {

    if (!Object.hasOwn(produtos, id)) {
        return;
    }

    adicionarProduto(id);
}


function diminuirQuantidade(id) {

    if (!Object.hasOwn(carrinho, id)) {
        return;
    }

    carrinho[id]--;

    if (carrinho[id] <= 0) {
        delete carrinho[id];
    }

    atualizarCarrinho();
}


function removerProduto(id) {

    if (!Object.hasOwn(carrinho, id)) {
        return;
    }

    delete carrinho[id];

    atualizarCarrinho();
}


function atualizarCarrinho() {

    salvarCarrinho();

    renderizarCarrinho();
}


/**
 * =========================================================
 * 07. RENDERIZAÇÃO DO CARRINHO
 * =========================================================
 */

function criarBotao(icone, rotulo, acao, id) {

    const botao = document.createElement("button");

    botao.type = "button";

    botao.className = "carrinho-acao";

    botao.dataset.acaoCarrinho = acao;

    botao.dataset.id = id;

    botao.setAttribute(
        "aria-label",
        rotulo
    );

    botao.title = rotulo;

    const elementoIcone = document.createElement("i");

    elementoIcone.className = `bi ${icone}`;

    elementoIcone.setAttribute(
        "aria-hidden",
        "true"
    );

    botao.appendChild(elementoIcone);

    return botao;
}


function criarItemCarrinho(id, quantidade) {

    const produto = produtos[id];

    const item = document.createElement("div");

    item.className = "carrinho-item";

    // INFORMAÇÕES DO PRODUTO

    const informacoes = document.createElement("div");

    informacoes.className = "carrinho-item-info";

    const nome = document.createElement("strong");

    nome.textContent = nomeProdutoTraduzido(id);

    const preco = document.createElement("span");

    const estimado = calcularItensEstimados(carrinho).find((item) => item.id === id);

    preco.textContent = formatarMoeda(estimado ? estimado.total : produto.preco * quantidade);

    informacoes.append(
        nome,
        preco
    );

    // CONTROLES DE QUANTIDADE

    const controles = document.createElement("div");

    controles.className = "carrinho-item-controles";

    const diminuir = criarBotao(
        "bi-dash-lg",
        traduzir("carrinhoDiminuir"),
        "diminuir",
        id
    );

    const numero = document.createElement("span");

    numero.className = "carrinho-item-quantidade";

    numero.textContent = quantidade;

    const aumentar = criarBotao(
        "bi-plus-lg",
        traduzir("carrinhoAumentar"),
        "aumentar",
        id
    );

    const remover = criarBotao(
        "bi-trash3",
        traduzir("carrinhoRemover"),
        "remover",
        id
    );

    controles.append(
        diminuir,
        numero,
        aumentar,
        remover
    );

    item.append(
        informacoes,
        controles
    );

    return item;
}


function renderizarCarrinho() {

    if (!elementos.itens) {
        return;
    }

    elementos.itens.replaceChildren();

    let quantidadeTotal = 0;
    let subtotal = 0;

    const itens = Object.entries(carrinho);

    // CARRINHO VAZIO

    if (itens.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.className = "carrinho-vazio";

        mensagem.textContent =
            traduzir("carrinhoVazio");

        elementos.itens.appendChild(mensagem);

    } else {

        // PRODUTOS ADICIONADOS (com a promoção da marmita, quando vigente)

        calcularItensEstimados(carrinho).forEach((item) => {

            quantidadeTotal += item.quantidade;

            subtotal += item.total;

            elementos.itens.appendChild(
                criarItemCarrinho(item.id, item.quantidade)
            );
        });
    }

    // CONTADOR DO CARRINHO

    if (elementos.contador) {

        const chave = quantidadeTotal === 1
            ? "carrinhoItem"
            : "carrinhoItens";

        elementos.contador.textContent =
            `${quantidadeTotal} ${traduzir(chave)}`;
    }

    // SUBTOTAL

    if (elementos.subtotal) {

        elementos.subtotal.textContent = formatarMoeda(subtotal);
    }

    // BOTÃO CONTINUAR PEDIDO

    if (elementos.continuar) {

        const carrinhoVazio = quantidadeTotal === 0;

        elementos.continuar.setAttribute(
            "aria-disabled",
            String(carrinhoVazio)
        );

        elementos.continuar.classList.toggle(
            "carrinho-desabilitado",
            carrinhoVazio
        );
    }
}


/**
 * =========================================================
 * 08. EVENTOS
 * =========================================================
 */

function configurarEventos() {

    // ADICIONAR PRODUTO

    document.addEventListener("click", (evento) => {

        const alvo = evento.target;

        if (!(alvo instanceof Element)) {
            return;
        }

        const botaoAdicionar = alvo.closest(
            "[data-adicionar], .btn-adicionar-carrinho[data-produto]"
        );

        if (
            !botaoAdicionar ||
            botaoAdicionar.disabled
        ) {
            return;
        }

        const id =
            botaoAdicionar.dataset.adicionar ||
            botaoAdicionar.dataset.produto;

        adicionarProduto(id);
    });


    // CONTROLES INTERNOS DO CARRINHO

    elementos.itens?.addEventListener(
        "click",
        (evento) => {

            const alvo = evento.target;

            if (!(alvo instanceof Element)) {
                return;
            }

            const botao = alvo.closest(
                "[data-acao-carrinho]"
            );

            if (!botao) {
                return;
            }

            const id = botao.dataset.id;

            const acao = botao.dataset.acaoCarrinho;

            switch (acao) {

                case "aumentar":

                    aumentarQuantidade(id);

                    break;

                case "diminuir":

                    diminuirQuantidade(id);

                    break;

                case "remover":

                    removerProduto(id);

                    break;
            }
        }
    );


    // CONTINUAR PEDIDO

    elementos.continuar?.addEventListener("click", (evento) => {

        // Impede a navegação caso o carrinho esteja vazio.
        if (Object.keys(carrinho).length === 0) {

            evento.preventDefault();

            return;
        }

        // O cliente pode acessar a página de Pedidos
        // mesmo durante o desenvolvimento demonstrativo.
        // Nenhum pedido real será enviado.

    });

}


/**
 * =========================================================
 * 09. OUTRAS DELÍCIAS
 * =========================================================
 *
 * Esta categoria será dinâmica.
 *
 * Futuramente, os produtos cadastrados no
 * Sistema da Loja poderão aparecer aqui
 * por meio do back-end Java.
 */

function criarCardDinamico(id, produto) {

    const card = document.createElement("article");
    card.className = "cardapio-produto";
    card.dataset.produtoId = id;

    const imagem = document.createElement("div");
    imagem.className = "cardapio-produto-imagem";

    if (produto.imagemUrl && /^https?:\/\//i.test(produto.imagemUrl)) {
        const img = document.createElement("img");
        img.src = produto.imagemUrl;
        img.alt = produto.nome;
        img.loading = "lazy";
        img.decoding = "async";
        imagem.appendChild(img);
    } else {
        const icone = document.createElement("i");
        icone.className = "bi bi-stars";
        icone.setAttribute("aria-hidden", "true");
        imagem.appendChild(icone);
    }

    const info = document.createElement("div");
    info.className = "cardapio-produto-info";

    const titulo = document.createElement("h3");
    titulo.textContent = produto.nome;

    const descricao = document.createElement("p");
    descricao.className = "cardapio-produto-descricao";
    descricao.textContent = produto.descricao || "";

    const rodape = document.createElement("div");
    rodape.className = "cardapio-produto-rodape";

    const preco = document.createElement("span");
    preco.className = "cardapio-produto-preco";

    const botao = document.createElement("button");
    botao.className = "cardapio-adicionar";
    botao.type = "button";

    const textoBotao = document.createElement("span");
    textoBotao.dataset.i18n = "carrinhoAdicionar";
    textoBotao.textContent = traduzir("carrinhoAdicionar");

    const iconeBotao = document.createElement("i");
    iconeBotao.className = "bi bi-plus-lg";
    iconeBotao.setAttribute("aria-hidden", "true");

    botao.append(textoBotao, " ", iconeBotao);
    rodape.append(preco, botao);
    info.append(titulo, descricao, rodape);
    card.append(imagem, info);

    return card;
}

/**
 * "Outras Delícias": produtos cadastrados no Sistema da Loja que ainda não
 * possuem card fixo no HTML (ex.: sobremesas e novidades).
 */
function prepararOutrasDelicias() {

    const lista = document.getElementById(
        "listaOutrasDelicias"
    );

    const mensagem = document.getElementById(
        "outrasDeliciasVazia"
    );

    if (!lista) {
        return;
    }

    lista.querySelectorAll(".cardapio-produto[data-dinamico]").forEach((card) => card.remove());

    const idsNoHtml = new Set(
        [...document.querySelectorAll(".cardapio-produto[data-produto-id]")]
            .map((card) => card.dataset.produtoId)
    );

    Object.entries(produtos)
        .filter(([id]) => !idsNoHtml.has(id) && id !== "marmita-dia")
        .forEach(([id, produto]) => {
            const card = criarCardDinamico(id, produto);
            card.dataset.dinamico = "true";
            lista.appendChild(card);
        });

    if (mensagem) {
        mensagem.hidden =
            lista.querySelectorAll(".cardapio-produto").length > 0;
    }
}


/**
 * =========================================================
 * 10. AVISO DE AMBIENTE DE TESTE
 * =========================================================
 */

function mostrarAvisoDemonstracao() {

    if (!MODO_DEMONSTRACAO) {
        return;
    }

    const apresentacao = document.querySelector(
        ".cardapio-apresentacao"
    );

    if (!apresentacao) {
        return;
    }

    // Evita criar avisos duplicados.

    let aviso = apresentacao.querySelector(
        ".cardapio-aviso-demo"
    );

    if (!aviso) {

        aviso = document.createElement("p");

        aviso.className = "cardapio-aviso-demo";

        aviso.setAttribute("role", "status");

        apresentacao.appendChild(aviso);
    }

    aviso.textContent =
        traduzir("avisoDemonstracao");
}


/**
 * =========================================================
 * 11. ATUALIZAÇÃO DO IDIOMA NO CARDÁPIO
 * =========================================================
 */

function atualizarIdiomaCardapio() {

    // Traduz os elementos estáticos do HTML.

    aplicarTraducoes();

    // Atualiza os preços demonstrativos.

    prepararProdutos();

    // Atualiza nomes, botões e textos do carrinho.

    renderizarCarrinho();

    // Atualiza o aviso demonstrativo.

    mostrarAvisoDemonstracao();
}


/**
 * =========================================================
 * 12. INICIALIZAÇÃO
 * =========================================================
 */

async function carregarMarmitaDoDia() {
    try {
        marmitaDoDia = await api("/api/publico/marmita-do-dia");
    } catch (erro) {
        marmitaDoDia = null;
        console.warn("Não foi possível carregar a Marmita do Dia.", erro);
    }
}

function mostrarErroCatalogo() {
    if (!infoCardapio.erro) return;

    const apresentacao = document.querySelector(".cardapio-apresentacao");
    if (!apresentacao) return;

    let aviso = apresentacao.querySelector(".cardapio-aviso-demo");
    if (!aviso) {
        aviso = document.createElement("p");
        aviso.className = "cardapio-aviso-demo";
        aviso.setAttribute("role", "alert");
        apresentacao.appendChild(aviso);
    }
    aviso.textContent = traduzir("cardapioErroApi");
}

async function iniciarCardapio() {

    // Inicializa o modo claro e escuro.
    inicializarTema();

    // Inicializa os idiomas.
    inicializarIdiomas();

    // Configura os eventos uma única vez.
    configurarEventos();

    // Carrega o cardápio e a Marmita do Dia da API.
    await Promise.all([carregarCatalogo(), carregarMarmitaDoDia()]);

    carrinho = carregarCarrinho();
    salvarCarrinho();

    prepararOutrasDelicias();

    // Atualiza toda a interface.
    atualizarIdiomaCardapio();

    mostrarErroCatalogo();

    // Atualiza a página quando o usuário troca o idioma.
    document.addEventListener(
        "idiomaAlterado",
        () => {
            atualizarIdiomaCardapio();
            mostrarErroCatalogo();
        }
    );
}


// Aguarda o carregamento do HTML.

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        iniciarCardapio,
        { once: true }
    );

} else {

    iniciarCardapio();
}

/**
 * =========================================================
 * FIM DO JAVASCRIPT - CARDÁPIO
 * =========================================================
 */
