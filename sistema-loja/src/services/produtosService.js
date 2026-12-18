import api from "./api.js";
import {
  produtosIniciais,
  categoriasProdutos,
} from "../data/produtos.js";

/* 01. Comunicação com a API */

export const produtosService = {
  listar({
    pagina = 0,
    tamanho = 20,
    categoriaId,
    ativo,
    disponivel,
    busca = "",
  } = {}) {
    const parametros = new URLSearchParams({
      page: String(pagina),
      size: String(tamanho),
    });

    if (
      categoriaId != null &&
      categoriaId !== "" &&
      categoriaId !== "todos"
    ) {
      parametros.set("categoriaId", String(categoriaId));
    }

    if (typeof ativo === "boolean") {
      parametros.set("ativo", String(ativo));
    }

    if (typeof disponivel === "boolean") {
      parametros.set("disponivel", String(disponivel));
    }

    if (String(busca).trim()) {
      parametros.set("busca", String(busca).trim());
    }

    return api(`/api/admin/produtos?${parametros.toString()}`);
  },

  obter(id) {
    return api(`/api/admin/produtos/${id}`);
  },

  criar(dados) {
    return api("/api/admin/produtos", {
      method: "POST",
      body: dados,
    });
  },

  atualizar(id, dados) {
    return api(`/api/admin/produtos/${id}`, {
      method: "PUT",
      body: dados,
    });
  },

  acaoEmMassa(ids, acao, categoriaId = null) {
    return api("/api/admin/produtos/acoes-em-massa", {
      method: "POST",
      body: {
        ids,
        acao,
        categoriaId,
      },
    });
  },

  /** Catálogo completo (a loja tem poucas dezenas de produtos; paginação e filtros ficam na tela). */
  async listarTodos() {
    const pagina = await api(
      "/api/admin/produtos?page=0&size=500&sort=ordemExibicao,asc&sort=nome,asc",
    );
    return (pagina?.conteudo ?? []).map(produtoDaApi);
  },

  reordenar(categoriaId, ids) {
    return api(
      `/api/admin/categorias/${categoriaId}/produtos/ordem`,
      {
        method: "PUT",
        body: { ids },
      }
    );
  },
};

export default produtosService;

/* 01.1. Conversão entre a API e o formato usado nas telas */

/** Produto da API -> formato das telas (mantém os campos da API e adiciona os aliases antigos). */
export function produtoDaApi(produto) {
  return {
    ...produto,
    id: produto.id,
    categoria: String(produto.categoriaId),
    preco: Number(produto.preco),
    imagem: produto.imagemUrl || null,
    ordem: produto.ordemExibicao,
    // A API não tem "arquivado": produto desativado (ativo = false) aparece como arquivado.
    arquivado: produto.ativo !== true,
  };
}

/** Formato das telas -> corpo do POST/PUT /api/admin/produtos. */
export function produtoParaApi(produto) {
  const imagem = produto.imagemUrl ?? produto.imagem ?? null;
  return {
    categoriaId: Number(produto.categoria ?? produto.categoriaId),
    codigo: produto.codigo || null,
    nome: String(produto.nome ?? "").trim(),
    descricao: String(produto.descricao ?? "").trim() || null,
    preco: Number(produto.preco),
    imagemUrl: imagem && !String(imagem).startsWith("data:") ? imagem : null,
    periodoVenda: produto.periodoVenda || "AMBOS",
    disponivel: produto.disponivel !== false,
    destaque: produto.destaque === true,
    participaPromocaoMarmita: produto.participaPromocaoMarmita === true,
    ordemExibicao: Number.isInteger(produto.ordemExibicao) ? produto.ordemExibicao : undefined,
    ativo: produto.ativo !== false,
  };
}

/* 02. Funções auxiliares */

function normalizarTexto(texto = "") {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function formatarPreco(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

/* 03. Listagem local temporária */

export function listarProdutos() {
  return structuredClone(produtosIniciais);
}

export function listarProdutosAtivos(
  produtos = listarProdutos()
) {
  return produtos.filter(
    (produto) => produto.ativo === true
  );
}

export function listarProdutosDisponiveis(
  produtos = listarProdutos()
) {
  return produtos.filter(
    (produto) =>
      produto.ativo === true &&
      produto.disponivel === true
  );
}

/* 04. Categorias locais temporárias */

export function listarCategorias() {
  return structuredClone(categoriasProdutos);
}

export function listarProdutosPorCategoria(
  categoriaId,
  produtos = listarProdutos()
) {
  if (!categoriaId || categoriaId === "todos") {
    return produtos;
  }

  return produtos.filter(
    (produto) => produto.categoria === categoriaId
  );
}

export function contarProdutosPorCategoria(
  categoriaId,
  produtos = listarProdutos()
) {
  return listarProdutosPorCategoria(
    categoriaId,
    produtos
  ).length;
}

/* 05. Pesquisa dos produtos */

export function buscarProdutoPorId(
  produtoId,
  produtos = listarProdutos()
) {
  return produtos.find(
    (produto) => produto.id === produtoId
  ) ?? null;
}

export function buscarProdutosPorNome(
  pesquisa,
  produtos = listarProdutos()
) {
  const termo = normalizarTexto(pesquisa);

  if (!termo) {
    return produtos;
  }

  return produtos.filter((produto) =>
    normalizarTexto(produto.nome).includes(termo)
  );
}

/* 06. Filtragem combinada */

export function filtrarProdutos(
  {
    pesquisa = "",
    categoria = "todos",
    somenteAtivos = false,
    somenteDisponiveis = false,
  } = {},
  produtos = listarProdutos()
) {
  let resultado = [...produtos];

  if (somenteAtivos) {
    resultado = listarProdutosAtivos(resultado);
  }

  if (somenteDisponiveis) {
    resultado = listarProdutosDisponiveis(resultado);
  }

  resultado = listarProdutosPorCategoria(
    categoria,
    resultado
  );

  resultado = buscarProdutosPorNome(
    pesquisa,
    resultado
  );

  return resultado;
}
