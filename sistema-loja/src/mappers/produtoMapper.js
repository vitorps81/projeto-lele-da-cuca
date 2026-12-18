/* 01. Períodos de venda */

export const PERIODOS_VENDA = [
  { id: "ALMOCO", nome: "Almoço" },
  { id: "JANTAR", nome: "Jantar" },
  { id: "AMBOS", nome: "Almoço e Jantar" },
];

/* 02. Validações auxiliares */

function validarId(valor, campo) {
  const id = Number(valor);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error(`${campo} inválido.`);
  }

  return id;
}

function validarPeriodo(periodo) {
  const valido = PERIODOS_VENDA.some(
    (item) => item.id === periodo
  );

  if (!valido) {
    throw new Error("Período de venda inválido.");
  }

  return periodo;
}

/* 03. Conversão da API para o front-end */

export function paraProdutoFrontend(produto) {
  if (!produto) {
    throw new Error("Produto não informado.");
  }

  const preco = Number(produto.preco);

  if (
    produto.preco == null ||
    !Number.isFinite(preco) ||
    preco < 0
  ) {
    throw new Error("Preço do produto inválido.");
  }

  return {
    id: validarId(produto.id, "ID do produto"),
    codigo: produto.codigo ?? "",
    nome: produto.nome ?? "",
    descricao: produto.descricao ?? "",
    categoria: String(
      validarId(produto.categoriaId, "Categoria")
    ),
    categoriaNome: produto.categoriaNome ?? "",
    preco,
    imagem: produto.imagemUrl ?? null,
    periodoVenda: validarPeriodo(produto.periodoVenda),
    disponivel: produto.disponivel === true,
    destaque: produto.destaque === true,
    participaPromocaoMarmita:
      produto.participaPromocaoMarmita === true,
    ordemExibicao: produto.ordemExibicao ?? 0,
    ativo: produto.ativo === true,
  };
}

/* 04. Conversão da listagem paginada */

export function paraPaginaProdutos(resposta) {
  if (!Array.isArray(resposta?.conteudo)) {
    throw new Error("Resposta de produtos inválida.");
  }

  return {
    conteudo: resposta.conteudo.map(paraProdutoFrontend),
    pagina: resposta.pagina,
    tamanho: resposta.tamanho,
    totalElementos: resposta.totalElementos,
    totalPaginas: resposta.totalPaginas,
  };
}

/* 05. Conversão do front-end para a API */

export function paraProdutoRequest(produto) {
  if (!produto) {
    throw new Error("Produto não informado.");
  }

  const nome = String(produto.nome ?? "").trim();
  const descricao = String(produto.descricao ?? "").trim();
  const codigo = String(produto.codigo ?? "").trim();
  const preco = Number(produto.preco);
  const imagemUrl = String(produto.imagem ?? "").trim() || null;
  const ordemExibicao = produto.ordemExibicao ?? null;

  if (!nome || nome.length > 150) {
    throw new Error("Informe um nome de produto válido.");
  }

  if (descricao.length > 2000) {
    throw new Error("A descrição excede o limite permitido.");
  }

  if (codigo.length > 30) {
    throw new Error("O código excede o limite permitido.");
  }

  if (
    !Number.isFinite(preco) ||
    preco <= 0 ||
    preco > 99999999.99 ||
    Math.abs(preco * 100 - Math.round(preco * 100)) > 0.000001
  ) {
    throw new Error("Informe um preço válido.");
  }

  if (
    imagemUrl &&
    (
      imagemUrl.length > 500 ||
      /^(data:|blob:)/i.test(imagemUrl)
    )
  ) {
    throw new Error(
      "A imagem precisa possuir um endereço persistente."
    );
  }

  if (
    ordemExibicao !== null &&
    (
      !Number.isInteger(ordemExibicao) ||
      ordemExibicao < 0
    )
  ) {
    throw new Error("Ordem de exibição inválida.");
  }

  const ativo = produto.ativo !== false;

  return {
    categoriaId: validarId(produto.categoria, "Categoria"),
    codigo: codigo || null,
    nome,
    descricao: descricao || null,
    preco,
    imagemUrl,
    periodoVenda: validarPeriodo(produto.periodoVenda),
    disponivel: ativo && produto.disponivel !== false,
    destaque: produto.destaque === true,
    participaPromocaoMarmita:
      produto.participaPromocaoMarmita === true,
    ordemExibicao,
    ativo,
  };
}
