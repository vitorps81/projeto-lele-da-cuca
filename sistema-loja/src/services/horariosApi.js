import api from "./api.js";

/*
  Faixas de horário de entrega da API (/api/admin/horarios-entrega) no formato do Sistema da Loja.
  A ocupação vem de /api/admin/entregas/disponibilidade (pedidos de hoje, sem os cancelados).
*/

const LIMITE_ALMOCO = "17:00";

export function periodoDoHorario(horario) {
  return horario < LIMITE_ALMOCO ? "ALMOCO" : "JANTAR";
}

export function horarioDaApi(item, disponibilidade = []) {
  const doDia = disponibilidade.find((d) => d.id === item.id);
  return {
    id: item.id,
    codigo: item.codigo,
    horario: String(item.horario).slice(0, 5),
    periodo: item.periodo,
    capacidade: item.capacidadeMaxima,
    ativo: item.ativo,
    ocupadasHoje: doDia ? Number(doDia.ocupadas) : 0,
    // Situação de hoje na visão da loja (faixa ativa, exceções e capacidade).
    // A antecedência mínima é conferida no formulário do pedido.
    disponivelParaPedido: doDia ? doDia.disponivel : false,
    motivoIndisponivel: doDia?.motivoIndisponivel ?? null,
  };
}

export async function carregarHorariosEntrega() {
  const [horarios, disponibilidade] = await Promise.all([
    api("/api/admin/horarios-entrega"),
    api("/api/admin/entregas/disponibilidade"),
  ]);
  return horarios
    .map((item) => horarioDaApi(item, disponibilidade))
    .sort((a, b) => a.horario.localeCompare(b.horario));
}

function corpo(dados, original) {
  return {
    codigo: original?.codigo ?? `ENT-${dados.horario.replace(":", "")}`,
    horario: dados.horario,
    periodo: original?.periodo && original.horario === dados.horario
      ? original.periodo
      : periodoDoHorario(dados.horario),
    capacidadeMaxima: dados.capacidade,
    ativo: dados.ativo,
  };
}

export function criarHorarioEntrega(dados) {
  return api("/api/admin/horarios-entrega", { method: "POST", body: corpo(dados) });
}

export function atualizarHorarioEntrega(original, dados) {
  return api(`/api/admin/horarios-entrega/${original.id}`, {
    method: "PUT",
    body: corpo(dados, original),
  });
}

export function alterarAtivoHorarioEntrega(id, ativo) {
  return api(`/api/admin/horarios-entrega/${id}/ativo?ativo=${ativo}`, { method: "PATCH" });
}
