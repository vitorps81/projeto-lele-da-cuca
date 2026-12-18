import {
  configuracoesIniciais,
  diasSemana,
  modalidadesAtendimento,
  formasPagamentoConfiguraveis,
  estadosBrasileiros,
} from "../data/configuracoes.js";

/* 01. Configurações iniciais */

export function listarConfiguracoes() {
  return structuredClone(configuracoesIniciais);
}

/* 02. Normalização e formatação */

function normalizarTexto(valor) {
  return String(valor ?? "").trim();
}

function normalizarNumeros(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

export function formatarTelefoneConfiguracao(valor) {
  const numeros = normalizarNumeros(valor).slice(0, 11);

  if (numeros.length <= 2) {
    return numeros;
  }

  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }

  const ddd = numeros.slice(0, 2);
  const telefone = numeros.slice(2);
  const separador = telefone.length > 8 ? 5 : 4;

  return `(${ddd}) ${telefone.slice(0, separador)}-${telefone.slice(separador)}`;
}

export function formatarCepConfiguracao(valor) {
  const numeros = normalizarNumeros(valor).slice(0, 8);

  if (numeros.length <= 5) {
    return numeros;
  }

  return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
}

export function formatarMoedaConfiguracao(valor) {
  if (!Number.isFinite(valor)) {
    return "R$ 0,00";
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

/* 03. Validações auxiliares */

function telefoneValido(valor) {
  const numeros = normalizarNumeros(valor);

  return numeros.length === 10 || numeros.length === 11;
}

function emailValido(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
}

function horarioValido(valor) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);
}


/* 04. Validar estabelecimento */

export function validarEstabelecimento(dados = {}) {
  const erros = {};

  const estabelecimento = {
    nome: normalizarTexto(dados.nome),
    responsavel: normalizarTexto(dados.responsavel),
    telefone: normalizarNumeros(dados.telefone),
    whatsapp: normalizarNumeros(dados.whatsapp),
    email: normalizarTexto(dados.email).toLowerCase(),
    endereco: {
      cep: normalizarNumeros(dados.endereco?.cep),
      rua: normalizarTexto(dados.endereco?.rua),
      numero: normalizarTexto(dados.endereco?.numero),
      bairro: normalizarTexto(dados.endereco?.bairro),
      cidade: normalizarTexto(dados.endereco?.cidade),
      estado: normalizarTexto(dados.endereco?.estado).toUpperCase(),
      complemento: normalizarTexto(dados.endereco?.complemento),
    },
  };

  if (!estabelecimento.nome) {
    erros.nome = "Informe o nome do estabelecimento.";
  }

  if (
    estabelecimento.telefone &&
    !telefoneValido(estabelecimento.telefone)
  ) {
    erros.telefone = "Informe um telefone válido.";
  }

  if (
    estabelecimento.whatsapp &&
    !telefoneValido(estabelecimento.whatsapp)
  ) {
    erros.whatsapp = "Informe um WhatsApp válido.";
  }

  if (
    estabelecimento.email &&
    !emailValido(estabelecimento.email)
  ) {
    erros.email = "Informe um e-mail válido.";
  }

  if (
    estabelecimento.endereco.cep &&
    estabelecimento.endereco.cep.length !== 8
  ) {
    erros.cep = "O CEP deve possuir 8 dígitos.";
  }

  if (
    estabelecimento.endereco.estado &&
    !estadosBrasileiros.some(
      (estado) =>
        estado.sigla === estabelecimento.endereco.estado,
    )
  ) {
    erros.estado = "Selecione um estado válido.";
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    estabelecimento,
  };
}

/* 05. Validar funcionamento (dias e horários por período, como na API) */

function validarPeriodoFuncionamento(id, dados = {}, erros) {
  const periodo = {
    ativo: dados.ativo === true,
    dias: Object.fromEntries(
      diasSemana.map(({ id: dia }) => [dia, dados.dias?.[dia] === true]),
    ),
    inicio: normalizarTexto(dados.inicio),
    fim: normalizarTexto(dados.fim),
    inicioWeb: normalizarTexto(dados.inicioWeb),
    fimWeb: normalizarTexto(dados.fimWeb),
  };

  if (!periodo.ativo) {
    return periodo;
  }

  if (!Object.values(periodo.dias).some(Boolean)) {
    erros[`${id}Dias`] = "Selecione pelo menos um dia para este período.";
  }

  if (!horarioValido(periodo.inicio)) {
    erros[`${id}Inicio`] = "Informe um horário de abertura válido.";
  }

  if (!horarioValido(periodo.fim)) {
    erros[`${id}Fim`] = "Informe um horário de encerramento válido.";
  } else if (horarioValido(periodo.inicio) && periodo.fim <= periodo.inicio) {
    erros[`${id}Fim`] = "O encerramento deve ser depois da abertura.";
  }

  const possuiWeb = periodo.inicioWeb || periodo.fimWeb;

  if (possuiWeb) {
    if (!horarioValido(periodo.inicioWeb) || !horarioValido(periodo.fimWeb)) {
      erros[`${id}Web`] = "Informe o início e o fim dos pedidos pelo site.";
    } else if (periodo.fimWeb <= periodo.inicioWeb) {
      erros[`${id}Web`] = "O fim dos pedidos pelo site deve ser depois do início.";
    } else if (horarioValido(periodo.fim) && periodo.fimWeb > periodo.fim) {
      erros[`${id}Web`] = "Os pedidos pelo site devem terminar até o encerramento.";
    }
  }

  return periodo;
}

export function validarFuncionamento(dados = {}) {
  const erros = {};

  const almoco = validarPeriodoFuncionamento("almoco", dados.almoco, erros);
  const hamburgueres = validarPeriodoFuncionamento(
    "hamburgueres",
    dados.hamburgueres,
    erros,
  );

  const funcionamento = {
    almoco,
    hamburgueres,
    dias: Object.fromEntries(
      diasSemana.map(({ id }) => [
        id,
        (almoco.ativo && almoco.dias[id]) ||
          (hamburgueres.ativo && hamburgueres.dias[id]),
      ]),
    ),
    fechamentoTemporario: dados.fechamentoTemporario === true,
  };

  if (!almoco.ativo && !hamburgueres.ativo) {
    erros.periodos = "Mantenha pelo menos um período ativo.";
  }

  diasSemana.forEach(({ id }) => {
    if (
      almoco.ativo &&
      hamburgueres.ativo &&
      almoco.dias[id] &&
      hamburgueres.dias[id] &&
      horarioValido(almoco.fim) &&
      horarioValido(hamburgueres.inicio) &&
      almoco.inicio < hamburgueres.fim &&
      hamburgueres.inicio < almoco.fim
    ) {
      erros.periodos = "Os horários do almoço e do jantar não podem se sobrepor.";
    }
  });

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    funcionamento,
  };
}

/* 06. Validar atendimento */

function converterNumero(valor) {
  if (typeof valor === "number") return valor;
  const texto = String(valor ?? "").trim().replace(",", ".");
  if (!/^\d+(?:\.\d+)?$/.test(texto)) return NaN;
  return Number(texto);
}

export function validarAtendimento(dados = {}) {
  const erros = {};

  const atendimento = {
    ...Object.fromEntries(
      modalidadesAtendimento.map(({ id }) => [
        id,
        dados[id] === true,
      ]),
    ),
    pedidoMinimo: converterNumero(dados.pedidoMinimo),
    distanciaGratisKm: converterNumero(dados.distanciaGratisKm),
    distanciaMaximaKm: converterNumero(dados.distanciaMaximaKm),
    antecedenciaMinutos: converterNumero(dados.antecedenciaMinutos),
    taxaEntrega: 0,
    pagamentos: Object.fromEntries(
      formasPagamentoConfiguraveis.map(({ id }) => [
        id,
        dados.pagamentos?.[id] === true,
      ]),
    ),
  };

  if (!modalidadesAtendimento.some(({ id }) => atendimento[id])) {
    erros.modalidades =
      "Mantenha pelo menos uma modalidade de atendimento ativa.";
  }

  if (!Number.isFinite(atendimento.pedidoMinimo) || atendimento.pedidoMinimo < 0) {
    erros.pedidoMinimo = "Informe um pedido mínimo válido (0 para não exigir).";
  }

  if (!Number.isFinite(atendimento.distanciaGratisKm) || atendimento.distanciaGratisKm < 0) {
    erros.distanciaGratisKm = "Informe a distância de entrega grátis em km.";
  }

  if (
    !Number.isFinite(atendimento.distanciaMaximaKm) ||
    atendimento.distanciaMaximaKm <= 0 ||
    atendimento.distanciaMaximaKm < atendimento.distanciaGratisKm
  ) {
    erros.distanciaMaximaKm =
      "A distância máxima deve ser maior ou igual à distância grátis.";
  }

  if (
    !Number.isInteger(atendimento.antecedenciaMinutos) ||
    atendimento.antecedenciaMinutos < 0 ||
    atendimento.antecedenciaMinutos > 720
  ) {
    erros.antecedenciaMinutos = "Informe a antecedência em minutos (0 a 720).";
  }

  if (!Object.values(atendimento.pagamentos).some(Boolean)) {
    erros.pagamentos =
      "Mantenha pelo menos uma forma de pagamento ativa.";
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    atendimento,
  };
}

/* 07. Atualização das configurações */

export function atualizarEstabelecimento(configuracoes, dados) {
  const validacao = validarEstabelecimento(dados);

  if (!validacao.valido) {
    return configuracoes;
  }

  return {
    ...configuracoes,
    estabelecimento: validacao.estabelecimento,
  };
}

export function atualizarFuncionamento(configuracoes, dados) {
  const validacao = validarFuncionamento(dados);

  if (!validacao.valido) {
    return configuracoes;
  }

  return {
    ...configuracoes,
    funcionamento: validacao.funcionamento,
  };
}

export function atualizarAtendimento(configuracoes, dados) {
  const validacao = validarAtendimento(dados);

  if (!validacao.valido) {
    return configuracoes;
  }

  return {
    ...configuracoes,
    atendimento: validacao.atendimento,
  };
}

/* 08. Consultas operacionais */

export function listarModalidadesAtivas(configuracoes) {
  return modalidadesAtendimento.filter(
    ({ id }) => configuracoes?.atendimento?.[id] === true,
  );
}

export function listarPagamentosAtivos(configuracoes) {
  return formasPagamentoConfiguraveis.filter(
    ({ id }) =>
      configuracoes?.atendimento?.pagamentos?.[id] === true,
  );
}

export function verificarModalidadeAtiva(configuracoes, modalidade) {
  return modalidadesAtendimento.some(
    ({ id }) =>
      id === modalidade &&
      configuracoes?.atendimento?.[id] === true,
  );
}

export function verificarPagamentoAtivo(configuracoes, pagamento) {
  return formasPagamentoConfiguraveis.some(
    ({ id }) =>
      id === pagamento &&
      configuracoes?.atendimento?.pagamentos?.[id] === true,
  );
}

/** A taxa definitiva é calculada pela API conforme a distância (faixas cadastradas). */
export function obterTaxaEntregaPadrao() {
  return 0;
}

/* 09. Alterações e restauração */

export function possuiAlteracoesConfiguracao(original, atualizado) {
  return JSON.stringify(original) !== JSON.stringify(atualizado);
}

export function restaurarCategoriaConfiguracao(
  configuracoes,
  categoria,
) {
  if (!Object.hasOwn(configuracoesIniciais, categoria)) {
    return configuracoes;
  }

  return {
    ...configuracoes,
    [categoria]: structuredClone(
      configuracoesIniciais[categoria],
    ),
  };
}
