import { clientesIniciais } from "../data/clientes.js";

/* 01. Formatação */

export function normalizarTelefone(telefone = "") {
  return String(telefone ?? "").replace(/\D/g, "");
}

export function normalizarTexto(texto = "") {
  return String(texto ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function formatarTelefone(telefone) {
  const numeros = normalizarTelefone(telefone);

  if (numeros.length === 11) {
    return numeros.replace(
      /^(\d{2})(\d{5})(\d{4})$/,
      "($1) $2-$3",
    );
  }

  if (numeros.length === 10) {
    return numeros.replace(
      /^(\d{2})(\d{4})(\d{4})$/,
      "($1) $2-$3",
    );
  }

  return numeros || "Não informado";
}

export function formatarDataCadastro(data) {
  const dataCadastro = new Date(data);

  if (!Number.isFinite(dataCadastro.getTime())) {
    return "Não informado";
  }

  return dataCadastro.toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
}

/* 02. Consultas */

export function listarClientes() {
  return structuredClone(clientesIniciais);
}

export function buscarClientePorId(clientes, idCliente) {
  return clientes.find(
    (cliente) => cliente.id === idCliente,
  ) ?? null;
}

export function buscarClientePorTelefone(clientes, telefone) {
  const numero = normalizarTelefone(telefone);

  if (!numero) {
    return null;
  }

  return clientes.find(
    (cliente) =>
      normalizarTelefone(cliente.telefone) === numero,
  ) ?? null;
}

export function pesquisarClientes(clientes, pesquisa) {
  const termo = normalizarTexto(pesquisa);
  const telefone = normalizarTelefone(pesquisa);

  if (!termo) {
    return clientes;
  }

  return clientes.filter((cliente) => {
    const correspondeNome = normalizarTexto(
      cliente.nome,
    ).includes(termo);

    const correspondeId = normalizarTexto(
      cliente.id,
    ).includes(termo);

    const correspondeTelefone =
      telefone.length > 0 &&
      /^[\d\s()+-]+$/.test(pesquisa) &&
      normalizarTelefone(cliente.telefone).includes(telefone);

    return (
      correspondeNome ||
      correspondeId ||
      correspondeTelefone
    );
  });
}

/* 03. Identificação */

export function gerarIdCliente(clientes) {
  const maiorNumero = clientes.reduce((maior, cliente) => {
    const correspondencia = String(cliente.id).match(
      /^CLI-(\d+)$/,
    );

    if (!correspondencia) {
      return maior;
    }

    const numero = Number(correspondencia[1]);

    return Number.isSafeInteger(numero)
      ? Math.max(maior, numero)
      : maior;
  }, 0);

  const proximoNumero = maiorNumero + 1;

  if (!Number.isSafeInteger(proximoNumero)) {
    return null;
  }

  return `CLI-${String(proximoNumero).padStart(3, "0")}`;
}

/* 04. Preparação e validação */

function prepararDadosCliente(dados = {}) {
  const texto = (valor) => String(valor ?? "").trim();

  return {
    nome: texto(dados.nome),
    telefone: normalizarTelefone(dados.telefone),
    email: texto(dados.email),
    endereco: {
      cep: normalizarTelefone(dados.endereco?.cep),
      rua: texto(dados.endereco?.rua),
      numero: texto(dados.endereco?.numero),
      bairro: texto(dados.endereco?.bairro),
      complemento: texto(dados.endereco?.complemento),
      referencia: texto(dados.endereco?.referencia),
    },
    observacoes: texto(dados.observacoes),
  };
}

export function validarCliente(
  clientes,
  dados,
  idCliente = null,
) {
  const cliente = prepararDadosCliente(dados);
  const erros = {};

  if (!cliente.nome) {
    erros.nome = "Informe o nome do cliente.";
  }

  if (![10, 11].includes(cliente.telefone.length)) {
    erros.telefone = "Informe um telefone válido com DDD.";
  } else {
    const existente = buscarClientePorTelefone(
      clientes,
      cliente.telefone,
    );

    if (existente && existente.id !== idCliente) {
      erros.telefone = "Este telefone já está cadastrado.";
    }
  }

  if (
    cliente.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email)
  ) {
    erros.email = "Informe um e-mail válido.";
  }

  if (
    cliente.endereco.cep &&
    cliente.endereco.cep.length !== 8
  ) {
    erros.cep = "Informe um CEP com 8 dígitos.";
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    cliente,
  };
}

/* 05. Cadastro e atualização */

export function cadastrarCliente(clientes, dados) {
  const validacao = validarCliente(clientes, dados);

  if (!validacao.valido) {
    return clientes;
  }

  const id = gerarIdCliente(clientes);

  if (!id) {
    return clientes;
  }

  const novoCliente = {
    ...validacao.cliente,
    id,
    dataCadastro: new Date().toISOString(),
  };

  return [novoCliente, ...clientes];
}

export function atualizarCliente(
  clientes,
  idCliente,
  dados,
) {
  const clienteOriginal = buscarClientePorId(
    clientes,
    idCliente,
  );

  if (!clienteOriginal) {
    return clientes;
  }

  const validacao = validarCliente(
    clientes,
    dados,
    idCliente,
  );

  if (!validacao.valido) {
    return clientes;
  }

  return clientes.map((cliente) =>
    cliente.id === idCliente
      ? {
          ...cliente,
          ...validacao.cliente,
          id: clienteOriginal.id,
          dataCadastro: clienteOriginal.dataCadastro,
        }
      : cliente,
  );
}

/* 06. Pedidos vinculados */

export function listarPedidosDoCliente(pedidos, idCliente) {
  if (!idCliente) {
    return [];
  }

  return Object.entries(pedidos ?? {}).flatMap(
    ([canal, lista]) =>
      Array.isArray(lista)
        ? lista
            .filter(
              (pedido) => pedido.clienteId === idCliente,
            )
            .map((pedido) => ({
              ...pedido,
              canal,
            }))
        : [],
  );
}

export function calcularIndicadoresCliente(
  pedidos,
  idCliente,
) {
  const lista = listarPedidosDoCliente(
    pedidos,
    idCliente,
  );

  const pedidosValidos = lista.filter(
    (pedido) => pedido.status !== "Cancelado",
  );

  const valorCentavos = pedidosValidos.reduce(
    (total, pedido) =>
      total + Math.round((Number(pedido.valor) || 0) * 100),
    0,
  );

  return {
    quantidade: lista.length,
    finalizados: lista.filter(
      (pedido) => pedido.status === "Finalizado",
    ).length,
    cancelados: lista.filter(
      (pedido) => pedido.status === "Cancelado",
    ).length,
    valorTotal: valorCentavos / 100,
    ticketMedio: pedidosValidos.length
      ? valorCentavos / 100 / pedidosValidos.length
      : 0,
  };
}

export function calcularIndicadoresClientes(
  clientes,
  pedidos,
) {
  return clientes.reduce(
    (total, cliente) => {
      const indicadores = calcularIndicadoresCliente(
        pedidos,
        cliente.id,
      );

      return {
        totalClientes: total.totalClientes + 1,
        clientesComPedidos:
          total.clientesComPedidos +
          (indicadores.quantidade > 0 ? 1 : 0),
        totalPedidos:
          total.totalPedidos + indicadores.quantidade,
      };
    },
    {
      totalClientes: 0,
      clientesComPedidos: 0,
      totalPedidos: 0,
    },
  );
}
