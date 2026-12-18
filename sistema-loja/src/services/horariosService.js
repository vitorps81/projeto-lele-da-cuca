import { horariosIniciais } from "../data/horarios.js";

/* 01. Configurações */

const CANAIS_CONTROLADOS = ["loja", "website"];

/* 02. Consultas */

export function listarHorarios() {
  return structuredClone(horariosIniciais);
}

export function ordenarHorarios(horarios) {
  return [...horarios].sort((a, b) =>
    a.horario.localeCompare(b.horario),
  );
}

export function buscarHorarioPorId(horarios, idHorario) {
  return horarios.find(
    (item) => item.id === idHorario,
  ) ?? null;
}

export function buscarHorarioPorHora(horarios, horario) {
  return horarios.find(
    (item) => item.horario === horario,
  ) ?? null;
}

/* 03. Pedidos vinculados */

export function listarPedidosDoHorario(
  pedidos,
  horario,
) {
  return CANAIS_CONTROLADOS.flatMap((canal) =>
    Array.isArray(pedidos?.[canal])
      ? pedidos[canal]
      : [],
  ).filter(
    (pedido) =>
      pedido.tipoAtendimento === "entrega" &&
      pedido.horarioEntrega === horario,
  );
}

export function contarPedidosOcupados(pedidos, horario) {
  // Faixas vindas da API já trazem a ocupação de hoje calculada pelo servidor.
  if (typeof horario === "object" && horario !== null) {
    return Number(horario.ocupadasHoje ?? 0);
  }

  return listarPedidosDoHorario(
    pedidos,
    horario,
  ).filter(
    (pedido) => pedido.status !== "Cancelado",
  ).length;
}

export function possuiPedidosVinculados(
  pedidos,
  horario,
) {
  return listarPedidosDoHorario(
    pedidos,
    horario,
  ).length > 0;
}

/* 04. Disponibilidade */

export function calcularDisponibilidadeHorario(
  horario,
  pedidos,
) {
  const ocupados = typeof horario.ocupadasHoje === "number"
    ? horario.ocupadasHoje
    : contarPedidosOcupados(pedidos, horario.horario);

  const vagasRestantes = Math.max(
    0,
    horario.capacidade - ocupados,
  );

  const vagasDisponiveis = horario.ativo
    ? vagasRestantes
    : 0;

  const percentualOcupacao = Math.min(
    100,
    (ocupados / horario.capacidade) * 100,
  );

  return {
    ...horario,
    ocupados,
    vagasRestantes,
    vagasDisponiveis,
    percentualOcupacao,
    lotado: ocupados >= horario.capacidade,
    disponivel:
      horario.ativo && vagasDisponiveis > 0,
    possuiPedidos: typeof horario.ocupadasHoje === "number"
      ? horario.ocupadasHoje > 0
      : possuiPedidosVinculados(pedidos, horario.horario),
  };
}

export function listarHorariosComDisponibilidade(
  horarios,
  pedidos,
) {
  return ordenarHorarios(horarios).map((horario) =>
    calcularDisponibilidadeHorario(horario, pedidos),
  );
}

export function verificarDisponibilidadeHorario(
  horarios,
  pedidos,
  horario,
) {
  const encontrado = buscarHorarioPorHora(
    horarios,
    horario,
  );

  if (!encontrado) {
    return false;
  }

  if (encontrado.disponivelParaPedido === false) {
    return false;
  }

  return calcularDisponibilidadeHorario(
    encontrado,
    pedidos,
  ).disponivel;
}

/* 05. Indicadores */

export function calcularIndicadoresHorarios(
  horarios,
  pedidos,
) {
  const lista = listarHorariosComDisponibilidade(
    horarios,
    pedidos,
  );

  const ativos = lista.filter((item) => item.ativo);

  return {
    totalHorarios: lista.length,
    horariosAtivos: ativos.length,
    horariosInativos: lista.length - ativos.length,
    horariosLotados: ativos.filter(
      (item) => item.lotado,
    ).length,
    capacidadeTotal: ativos.reduce(
      (total, item) => total + item.capacidade,
      0,
    ),
    pedidosOcupados: lista.reduce(
      (total, item) => total + item.ocupados,
      0,
    ),
    vagasDisponiveis: ativos.reduce(
      (total, item) => total + item.vagasDisponiveis,
      0,
    ),
  };
}

/* 06. Identificação */

export function gerarIdHorario(horarios) {
  const maiorNumero = horarios.reduce(
    (maior, item) => {
      const correspondencia = String(item.id).match(
        /^HOR-(\d+)$/,
      );

      if (!correspondencia) {
        return maior;
      }

      const numero = Number(correspondencia[1]);

      return Number.isSafeInteger(numero)
        ? Math.max(maior, numero)
        : maior;
    },
    0,
  );

  const proximoNumero = maiorNumero + 1;

  if (!Number.isSafeInteger(proximoNumero)) {
    return null;
  }

  return `HOR-${String(proximoNumero).padStart(3, "0")}`;
}

/* 07. Validação */

export function validarHorario(
  horarios,
  pedidos,
  dados,
  idHorario = null,
) {
  const horario = String(dados?.horario ?? "").trim();
  const capacidade = Number(dados?.capacidade);
  const ativo = dados?.ativo !== false;
  const erros = {};

  const horarioOriginal = idHorario
    ? buscarHorarioPorId(horarios, idHorario)
    : null;

  if (idHorario && !horarioOriginal) {
    erros.geral = "Horário não encontrado.";
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
    erros.horario = "Informe um horário válido.";
  } else {
    const existente = buscarHorarioPorHora(
      horarios,
      horario,
    );

    if (existente && existente.id !== idHorario) {
      erros.horario = "Este horário já está cadastrado.";
    }
  }

  if (
    !Number.isSafeInteger(capacidade) ||
    capacidade < 1
  ) {
    erros.capacidade =
      "Informe uma capacidade inteira maior que zero.";
  }

  if (horarioOriginal) {
    const ocupados = typeof horarioOriginal.ocupadasHoje === "number"
      ? horarioOriginal.ocupadasHoje
      : contarPedidosOcupados(pedidos, horarioOriginal.horario);

    const possuiPedidos = typeof horarioOriginal.ocupadasHoje === "number"
      ? ocupados > 0
      : possuiPedidosVinculados(pedidos, horarioOriginal.horario);

    if (
      possuiPedidos &&
      horario !== horarioOriginal.horario
    ) {
      erros.horario =
        "Não é possível alterar um horário com pedidos vinculados.";
    }

    if (capacidade < ocupados) {
      erros.capacidade =
        `A capacidade não pode ser inferior a ${ocupados} pedido(s).`;
    }
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
    horario: {
      horario,
      capacidade,
      ativo,
    },
  };
}

/* 08. Cadastro */

export function cadastrarHorario(
  horarios,
  pedidos,
  dados,
) {
  const validacao = validarHorario(
    horarios,
    pedidos,
    dados,
  );

  if (!validacao.valido) {
    return horarios;
  }

  const id = gerarIdHorario(horarios);

  if (!id) {
    return horarios;
  }

  const novoHorario = {
    id,
    ...validacao.horario,
  };

  return ordenarHorarios([
    ...horarios,
    novoHorario,
  ]);
}

/* 09. Atualização */

export function atualizarHorario(
  horarios,
  pedidos,
  idHorario,
  dados,
) {
  const original = buscarHorarioPorId(
    horarios,
    idHorario,
  );

  if (!original) {
    return horarios;
  }

  const validacao = validarHorario(
    horarios,
    pedidos,
    {
      ...original,
      ...dados,
    },
    idHorario,
  );

  if (!validacao.valido) {
    return horarios;
  }

  return ordenarHorarios(
    horarios.map((item) =>
      item.id === idHorario
        ? {
            ...item,
            ...validacao.horario,
            id: original.id,
          }
        : item,
    ),
  );
}

/* 10. Ativação e desativação */

export function alterarStatusHorario(
  horarios,
  idHorario,
  ativo,
) {
  const original = buscarHorarioPorId(
    horarios,
    idHorario,
  );

  if (!original || typeof ativo !== "boolean") {
    return horarios;
  }

  if (original.ativo === ativo) {
    return horarios;
  }

  return horarios.map((item) =>
    item.id === idHorario
      ? {
          ...item,
          ativo,
        }
      : item,
  );
}

/* 11. Exclusão */

export function excluirHorario(
  horarios,
  pedidos,
  idHorario,
) {
  const horario = buscarHorarioPorId(
    horarios,
    idHorario,
  );

  if (!horario) {
    return horarios;
  }

  if (
    possuiPedidosVinculados(
      pedidos,
      horario.horario,
    )
  ) {
    return horarios;
  }

  return horarios.filter(
    (item) => item.id !== idHorario,
  );
}
