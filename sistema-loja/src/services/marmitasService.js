import {
  configuracoesMarmita,
  criarMarmitaVazia
} from "../data/marmitas";

/* Formatação */
export const formatarMoeda = (valor) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

export const obterDataAtual = () =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo"
  }).format(new Date());

export const formatarData = (data) =>
  data
    ? new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR")
    : "—";

const converterCentavos = (valor) =>
  Math.round(Number(valor) * 100);

const normalizarNome = (nome) =>
  String(nome ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("pt-BR");

/* Validação dos valores */
export const validarValoresMarmita = (marmita) => {
  const valorNormal = Number(marmita.valorNormal);
  const valorPromocional = Number(marmita.valorPromocional);
  const quantidadeMinima = Number(
    marmita.quantidadeMinimaPromocao
  );

  if (!Number.isFinite(valorNormal) || converterCentavos(valorNormal) <= 0) {
    return {
      valido: false,
      mensagem: "Informe um valor normal maior que zero."
    };
  }

  if (marmita.promocaoAtiva) {
    if (
      !Number.isInteger(quantidadeMinima) ||
      quantidadeMinima < 2
    ) {
      return {
        valido: false,
        mensagem: "A promoção deve exigir pelo menos duas marmitas."
      };
    }

    if (
      !Number.isFinite(valorPromocional) ||
      converterCentavos(valorPromocional) <= 0 ||
      converterCentavos(valorPromocional) >=
        converterCentavos(valorNormal)
    ) {
      return {
        valido: false,
        mensagem: "O valor promocional deve ser maior que zero e menor que o valor normal."
      };
    }
  }

  return {
    valido: true,
    mensagem: ""
  };
};

/* Cálculo da promoção */
export const calcularValorMarmitas = (
  quantidade,
  configuracao = configuracoesMarmita
) => {
  const quantidadeNumerica = Number(quantidade);

  if (
    !Number.isInteger(quantidadeNumerica) ||
    quantidadeNumerica < 0
  ) {
    throw new Error("Quantidade de marmitas inválida.");
  }

  const validacao = validarValoresMarmita(configuracao);

  if (!validacao.valido) {
    throw new Error(validacao.mensagem);
  }

  const valorNormal = converterCentavos(
    configuracao.valorNormal
  );

  const promocaoAplicada =
    configuracao.promocaoAtiva &&
    quantidadeNumerica >=
      Number(configuracao.quantidadeMinimaPromocao);

  const valorUnitario = promocaoAplicada
    ? converterCentavos(configuracao.valorPromocional)
    : valorNormal;

  const subtotal = valorNormal * quantidadeNumerica;
  const total = valorUnitario * quantidadeNumerica;
  const desconto = subtotal - total;

  return {
    quantidade: quantidadeNumerica,
    valorNormal: valorNormal / 100,
    valorUnitario: valorUnitario / 100,
    subtotal: subtotal / 100,
    desconto: desconto / 100,
    total: total / 100,
    promocaoAplicada
  };
};

/* Informações da promoção */
export const obterMensagemPromocao = (marmita) => {
  if (!marmita.promocaoAtiva) return "";

  return `Na compra de ${marmita.quantidadeMinimaPromocao} ou mais marmitas, pague ${formatarMoeda(marmita.valorPromocional)} cada.`;
};

/* Alimentos */
export const obterAlimentosFixos = (marmita) =>
  (marmita?.itens ?? []).filter((item) => item.fixo);

export const obterAlimentosDoDia = (marmita) =>
  (marmita?.itens ?? []).filter((item) => !item.fixo);

export const obterAlimentosDisponiveis = (marmita) =>
  (marmita?.itens ?? []).filter((item) => item.disponivel);

export const obterIndicadoresMarmita = (marmita) => {
  const itens = marmita?.itens ?? [];

  const disponiveis = itens.filter(
    (item) => item.disponivel
  ).length;

  return {
    total: itens.length,
    disponiveis,
    indisponiveis: itens.length - disponiveis,
    fixos: itens.filter((item) => item.fixo).length,
    valorNormal:
      marmita?.valorNormal ??
      configuracoesMarmita.valorNormal,
    promocaoAtiva: Boolean(marmita?.promocaoAtiva)
  };
};

const verificarEdicao = (marmita) => {
  if (!marmita || marmita.status === "encerrado") {
    throw new Error("Este cardápio não pode ser alterado.");
  }
};

export const adicionarAlimento = (marmita, nome) => {
  verificarEdicao(marmita);

  const nomeLimpo = String(nome ?? "")
    .trim()
    .replace(/\s+/g, " ");

  if (!nomeLimpo) {
    throw new Error("Informe o nome do alimento.");
  }

  if (nomeLimpo.length > 100) {
    throw new Error("O nome deve ter até 100 caracteres.");
  }

  const duplicado = marmita.itens.some(
    (item) =>
      normalizarNome(item.nome) === normalizarNome(nomeLimpo)
  );

  if (duplicado) {
    throw new Error("Este alimento já está cadastrado.");
  }

  return {
    ...marmita,
    itens: [
      ...marmita.itens,
      {
        id: crypto.randomUUID(),
        nome: nomeLimpo,
        fixo: false,
        disponivel: true
      }
    ]
  };
};

export const editarAlimento = (marmita, id, novoNome) => {
  verificarEdicao(marmita);

  const alimento = marmita.itens.find(
    (item) => item.id === id
  );

  if (!alimento) {
    throw new Error("Alimento não encontrado.");
  }

  if (alimento.fixo) {
    throw new Error("Alimentos fixos não podem ser renomeados.");
  }

  const nomeLimpo = String(novoNome ?? "")
    .trim()
    .replace(/\s+/g, " ");

  if (!nomeLimpo) {
    throw new Error("Informe o nome do alimento.");
  }

  if (nomeLimpo.length > 100) {
    throw new Error("O nome deve ter até 100 caracteres.");
  }

  const duplicado = marmita.itens.some(
    (item) =>
      item.id !== id &&
      normalizarNome(item.nome) === normalizarNome(nomeLimpo)
  );

  if (duplicado) {
    throw new Error("Este alimento já está cadastrado.");
  }

  return {
    ...marmita,
    itens: marmita.itens.map((item) =>
      item.id === id
        ? { ...item, nome: nomeLimpo }
        : item
    )
  };
};

export const alterarDisponibilidadeAlimento = (
  marmita,
  id
) => {
  verificarEdicao(marmita);

  if (!marmita.itens.some((item) => item.id === id)) {
    throw new Error("Alimento não encontrado.");
  }

  return {
    ...marmita,
    itens: marmita.itens.map((item) =>
      item.id === id
        ? { ...item, disponivel: !item.disponivel }
        : item
    )
  };
};

export const removerAlimento = (marmita, id) => {
  verificarEdicao(marmita);

  const alimento = marmita.itens.find(
    (item) => item.id === id
  );

  if (!alimento) {
    throw new Error("Alimento não encontrado.");
  }

  if (alimento.fixo) {
    throw new Error("Alimentos fixos não podem ser excluídos.");
  }

  return {
    ...marmita,
    itens: marmita.itens.filter(
      (item) => item.id !== id
    )
  };
};

/* Cardápio diário */
export const prepararCardapioDoDia = (
  marmitas = [],
  data = obterDataAtual()
) => {
  const existente = marmitas.find(
    (marmita) => marmita.data === data
  );

  if (existente) {
    return {
      marmitas,
      marmita: existente,
      criado: false
    };
  }

  const anterior = [...marmitas]
    .filter((marmita) => marmita.data < data)
    .sort((a, b) => b.data.localeCompare(a.data))[0];

  const novaMarmita = criarMarmitaVazia(
    data,
    anterior?.valorNormal ??
      configuracoesMarmita.valorNormal
  );

  return {
    marmitas: [...marmitas, novaMarmita],
    marmita: novaMarmita,
    criado: true
  };
};

/* Publicação */
export const validarPublicacao = (marmita) => {
  if (!marmita || marmita.status === "encerrado") {
    return {
      valido: false,
      mensagem: "Este cardápio não pode ser publicado."
    };
  }

  if (!marmita.data) {
    return {
      valido: false,
      mensagem: "Informe a data do cardápio."
    };
  }

  const validacaoValores = validarValoresMarmita(marmita);

  if (!validacaoValores.valido) {
    return validacaoValores;
  }

  if (obterAlimentosDisponiveis(marmita).length === 0) {
    return {
      valido: false,
      mensagem: "Ative pelo menos um alimento antes de publicar."
    };
  }

  return {
    valido: true,
    mensagem: ""
  };
};

export const publicarCardapio = (marmita) => {
  const validacao = validarPublicacao(marmita);

  if (!validacao.valido) {
    throw new Error(validacao.mensagem);
  }

  const publicacao = {
    data: marmita.data,
    titulo: configuracoesMarmita.titulo,
    valorNormal: Number(marmita.valorNormal),
    promocaoAtiva: Boolean(marmita.promocaoAtiva),
    quantidadeMinimaPromocao: Number(
      marmita.quantidadeMinimaPromocao
    ),
    valorPromocional: Number(marmita.valorPromocional),
    observacoes: String(marmita.observacoes ?? "").trim(),
    itens: obterAlimentosDisponiveis(marmita).map(
      (item) => ({ ...item })
    ),
    publicadoEm: new Date().toISOString()
  };

  return {
    ...marmita,
    status: "publicado",
    publicacao
  };
};

/* Compara só o que é publicado (ids mudam ao gravar na API). */
const resumirAlimento = (item) => ({
  nome: String(item.nome ?? "").trim(),
  categoria: String(item.categoria ?? "").toLowerCase()
});

export const possuiAlteracoesNaoPublicadas = (marmita) => {
  if (
    marmita?.status !== "publicado" ||
    !marmita.publicacao
  ) {
    return false;
  }

  const atual = {
    data: marmita.data,
    valorNormal: Number(marmita.valorNormal),
    promocaoAtiva: Boolean(marmita.promocaoAtiva),
    quantidadeMinimaPromocao: Number(
      marmita.quantidadeMinimaPromocao
    ),
    valorPromocional: Number(marmita.valorPromocional),
    observacoes: String(marmita.observacoes ?? "").trim(),
    itens: obterAlimentosDisponiveis(marmita).map(resumirAlimento)
  };

  const publicado = {
    data: marmita.publicacao.data,
    valorNormal: marmita.publicacao.valorNormal,
    promocaoAtiva: marmita.publicacao.promocaoAtiva,
    quantidadeMinimaPromocao:
      marmita.publicacao.quantidadeMinimaPromocao,
    valorPromocional: marmita.publicacao.valorPromocional,
    observacoes: String(marmita.publicacao.observacoes ?? "").trim(),
    itens: (marmita.publicacao.itens ?? []).map(resumirAlimento)
  };

  return JSON.stringify(atual) !== JSON.stringify(publicado);
};

export const encerrarCardapio = (marmita) => {
  if (marmita?.status !== "publicado") {
    throw new Error("Somente cardápios publicados podem ser encerrados.");
  }

  if (possuiAlteracoesNaoPublicadas(marmita)) {
    throw new Error("Atualize a publicação antes de encerrar o cardápio.");
  }

  return {
    ...marmita,
    status: "encerrado",
    encerradoEm: new Date().toISOString()
  };
};
