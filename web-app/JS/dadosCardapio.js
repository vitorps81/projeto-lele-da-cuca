"use strict";

/**
 * Catálogo do Web Site App, carregado da API (/api/publico/cardapio).
 *
 * Os cards do cardápio usam data-produto-id = código do produto em minúsculas
 * (ex.: "almoco-01" corresponde ao código ALMOCO-01 cadastrado no Sistema da Loja).
 * Preços, disponibilidade e promoções vêm sempre do servidor.
 */
import { api } from "./api.js";

// Nova chave: o carrinho antigo usava preços de teste.
export const CHAVE_CARRINHO = "lele_carrinho_v2";

/** slug (código em minúsculas) -> dados do produto vindos da API */
export const produtos = {};

/** Informações complementares do cardápio (promoção da marmita vigente hoje). */
export const infoCardapio = {
    carregado: false,
    erro: null,
    promocaoMarmita: null,
    categorias: []
};

export const slugProduto = (codigo) => String(codigo || "").toLowerCase();

export async function carregarCatalogo() {
    try {
        const cardapio = await api("/api/publico/cardapio");

        Object.keys(produtos).forEach((chave) => delete produtos[chave]);

        (cardapio?.categorias ?? []).forEach((categoria) => {
            (categoria.produtos ?? []).forEach((produto) => {
                if (!produto.codigo) return;
                produtos[slugProduto(produto.codigo)] = {
                    apiId: produto.id,
                    codigo: produto.codigo,
                    nome: produto.nome,
                    descricao: produto.descricao ?? "",
                    preco: Number(produto.preco),
                    imagemUrl: produto.imagemUrl ?? null,
                    periodo: produto.periodoVenda,
                    disponivel: produto.disponivel === true,
                    participaPromocaoMarmita: produto.participaPromocaoMarmita === true,
                    categoriaId: categoria.id,
                    categoriaNome: categoria.nome
                };
            });
        });

        infoCardapio.promocaoMarmita = cardapio?.promocaoMarmita ?? null;
        infoCardapio.categorias = cardapio?.categorias ?? [];
        infoCardapio.carregado = true;
        infoCardapio.erro = null;
    } catch (erro) {
        infoCardapio.carregado = false;
        infoCardapio.erro = erro.message;
        console.warn("Não foi possível carregar o cardápio da API.", erro);
    }

    return produtos;
}

/**
 * Estimativa do subtotal no navegador (o valor final é sempre calculado pela API).
 * Aplica a promoção da Marmita do Dia vigente hoje quando a quantidade mínima é atingida.
 */
export function calcularItensEstimados(carrinho) {
    const promocao = infoCardapio.promocaoMarmita;
    const promocaoValida = Boolean(promocao?.vigenteHoje);

    const quantidadeElegivel = Object.entries(carrinho)
        .filter(([id]) => produtos[id]?.participaPromocaoMarmita)
        .reduce((total, [, quantidade]) => total + quantidade, 0);

    const aplicaPromocao =
        promocaoValida && quantidadeElegivel >= Number(promocao.quantidadeMinima);

    return Object.entries(carrinho)
        .filter(([id]) => produtos[id])
        .map(([id, quantidade]) => {
            const produto = produtos[id];
            const preco =
                aplicaPromocao && produto.participaPromocaoMarmita
                    ? Math.min(produto.preco, Number(promocao.precoPromocional))
                    : produto.preco;
            return {
                id,
                quantidade,
                preco,
                precoNormal: produto.preco,
                total: Math.round(preco * quantidade * 100) / 100
            };
        });
}
