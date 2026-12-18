import { useState } from "react";
import "./Horarios.css";

import useHorarios from "../../contexts/useHorarios.js";
import usePedidos from "../../contexts/usePedidos.js";
import Modal from "../../components/modals/Modal.jsx";

import {
  listarHorariosComDisponibilidade,
  calcularIndicadoresHorarios,
  validarHorario,
} from "../../services/horariosService.js";

import {
  criarHorarioEntrega,
  atualizarHorarioEntrega,
  alterarAtivoHorarioEntrega,
} from "../../services/horariosApi.js";

/* 01. Formulário de horário */

function HorarioFormulario({
  horario,
  horarios,
  pedidos,
  onClose,
  onSalvar,
}) {
  const [hora, setHora] = useState(horario?.horario ?? "");
  const [capacidade, setCapacidade] = useState(
    String(horario?.capacidade ?? 5),
  );
  const [ativo, setAtivo] = useState(horario?.ativo ?? true);
  const [erros, setErros] = useState({});

  const possuiAlteracoes =
    hora !== (horario?.horario ?? "") ||
    capacidade !== String(horario?.capacidade ?? 5) ||
    ativo !== (horario?.ativo ?? true);

  const solicitarFechamento = () => {
    if (
      possuiAlteracoes &&
      !window.confirm("Descartar as alterações não salvas?")
    ) {
      return;
    }

    onClose();
  };

  const salvar = async (event) => {
    event.preventDefault();

    const dados = {
      horario: hora,
      capacidade,
      ativo,
    };

    const validacao = validarHorario(
      horarios,
      pedidos,
      dados,
      horario?.id ?? null,
    );

    setErros(validacao.erros);

    if (!validacao.valido) return;

    const resultado = await onSalvar(
      validacao.horario,
      horario?.id ?? null,
    );

    if (resultado !== true) {
      setErros({
        geral: typeof resultado === "string"
          ? resultado
          : "Não foi possível salvar o horário.",
      });
    }
  };

  return (
    <Modal
      aberto={true}
      titulo={horario ? "Editar Horário" : "Novo Horário"}
      onClose={solicitarFechamento}
    >
      <form
        className="horarios-formulario"
        onSubmit={salvar}
        noValidate
      >
        <p className="horarios-formulario-descricao">
          Defina o horário de entrega e a quantidade máxima
          de pedidos permitidos.
        </p>

        <div className="horarios-formulario-campo">
          <label htmlFor="horario-entrega">
            Horário de entrega *
          </label>

          <input
            id="horario-entrega"
            type="time"
            value={hora}
            onChange={(event) => setHora(event.target.value)}
            disabled={Boolean(horario?.possuiPedidos)}
            aria-invalid={Boolean(erros.horario)}
            required
          />

          {horario?.possuiPedidos && (
            <small>
              Este horário possui pedidos vinculados e não
              pode ser alterado.
            </small>
          )}

          {erros.horario && (
            <span className="horarios-erro" role="alert">
              {erros.horario}
            </span>
          )}
        </div>

        <div className="horarios-formulario-campo">
          <label htmlFor="horario-capacidade">
            Capacidade máxima de pedidos *
          </label>

          <input
            id="horario-capacidade"
            type="number"
            min={Math.max(1, horario?.ocupados ?? 0)}
            step="1"
            value={capacidade}
            onChange={(event) =>
              setCapacidade(event.target.value)
            }
            aria-invalid={Boolean(erros.capacidade)}
            required
          />

          <small>
            Quantidade máxima de pedidos neste horário.
          </small>

          {erros.capacidade && (
            <span className="horarios-erro" role="alert">
              {erros.capacidade}
            </span>
          )}
        </div>

        {horario && (
          <div className="horarios-formulario-ocupacao">
            <span>Pedidos ocupados atualmente</span>
            <strong>{horario.ocupados}</strong>
          </div>
        )}

        <div className="horarios-formulario-status">
          <div>
            <strong>Horário ativo</strong>
            <p>Permitir novos pedidos neste horário.</p>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Horário ativo"
            aria-checked={ativo}
            className={`horarios-switch ${ativo ? "ativo" : ""}`}
            onClick={() => setAtivo(!ativo)}
          >
            <span />
          </button>
        </div>

        {erros.geral && (
          <span className="horarios-erro" role="alert">
            {erros.geral}
          </span>
        )}

        <div className="horarios-formulario-acoes">
          <button
            type="button"
            className="horarios-botao-secundario"
            onClick={solicitarFechamento}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="horarios-botao-principal"
          >
            {horario ? "Salvar Alterações" : "Cadastrar Horário"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* 02. Card de horário */

function HorarioCard({
  horario,
  onEditar,
  onAlterarStatus,
  onExcluir,
}) {
  const status = !horario.ativo
    ? "inativo"
    : horario.lotado
      ? "lotado"
      : "disponivel";

  const nomeStatus = {
    inativo: "Desativado",
    lotado: "Horário lotado",
    disponivel: "Disponível",
  };

  return (
    <article className={`horarios-card ${status}`}>
      <div className="horarios-card-cabecalho">
        <div className="horarios-card-hora">
          <span className="horarios-card-icone" aria-hidden="true">
            ◷
          </span>
          <h3>{horario.horario}</h3>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={horario.ativo}
          aria-label={`Ativar horário ${horario.horario}`}
          title={horario.ativo ? "Desativar" : "Ativar"}
          className={`horarios-switch ${
            horario.ativo ? "ativo" : ""
          }`}
          onClick={() => onAlterarStatus(horario)}
        >
          <span />
        </button>
      </div>

      <div className={`horarios-card-status ${status}`}>
        <span />
        {nomeStatus[status]}
      </div>

      <div className="horarios-card-capacidade">
        <div className="horarios-card-capacidade-linha">
          <span>Capacidade de pedidos</span>
          <strong>
            {horario.ocupados}/{horario.capacidade}
          </strong>
        </div>

        <div
          className="horarios-barra"
          role="progressbar"
          aria-label={`Ocupação das ${horario.horario}`}
          aria-valuemin={0}
          aria-valuemax={horario.capacidade}
          aria-valuenow={Math.min(
            horario.ocupados,
            horario.capacidade,
          )}
        >
          <div
            className="horarios-barra-preenchimento"
            style={{
              width: `${horario.percentualOcupacao}%`,
            }}
          />
        </div>

        <p>
          {!horario.ativo
            ? "Novos pedidos bloqueados"
            : horario.lotado
              ? "Limite de pedidos atingido"
              : `${horario.vagasDisponiveis} vaga(s) disponível(is)`}
        </p>
      </div>

      <div className="horarios-card-acoes">
        <button
          type="button"
          className="horarios-card-editar"
          onClick={() => onEditar(horario)}
        >
          <span aria-hidden="true">✎</span>
          Editar
        </button>

        <button
          type="button"
          className="horarios-card-excluir"
          onClick={() => onExcluir(horario)}
          disabled={horario.possuiPedidos}
          aria-label={`Excluir horário ${horario.horario}`}
          title={
            horario.possuiPedidos
              ? "Horário possui pedidos vinculados"
              : "Excluir horário"
          }
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
          </svg>
        </button>
      </div>
    </article>
  );
}

/* 03. Componente principal */

export default function Horarios() {
  const { horarios, carregando, erro, recarregar } = useHorarios();
  const { pedidos } = usePedidos();

  const [modal, setModal] = useState(null);
  const [notificacao, setNotificacao] = useState(null);

  const horariosDisponibilidade =
    listarHorariosComDisponibilidade(horarios, pedidos);

  const indicadores = calcularIndicadoresHorarios(
    horarios,
    pedidos,
  );

  const horarioSelecionado =
    horariosDisponibilidade.find(
      (item) => item.id === modal?.id,
    ) ?? null;

  const fecharModal = () => setModal(null);

  const notificar = (mensagem, tipo = "sucesso") => {
    setNotificacao({ mensagem, tipo });
  };

  /* 04. Cadastro e edição (API) */

  const salvarHorario = async (dados, idHorario = null) => {
    const original = idHorario
      ? horarios.find((item) => item.id === idHorario)
      : null;

    try {
      if (original) {
        await atualizarHorarioEntrega(original, dados);
      } else {
        await criarHorarioEntrega(dados);
      }
    } catch (falha) {
      return falha.message || "Não foi possível salvar o horário.";
    }

    await recarregar().catch(() => {});
    fecharModal();

    notificar(
      idHorario
        ? "Horário atualizado com sucesso!"
        : "Horário cadastrado com sucesso!",
    );

    return true;
  };

  /* 05. Ativação e desativação */

  const alterarStatus = async (horario) => {
    const novoStatus = !horario.ativo;

    try {
      await alterarAtivoHorarioEntrega(horario.id, novoStatus);
    } catch (falha) {
      notificar(falha.message || "Não foi possível alterar o horário.", "erro");
      return;
    }

    await recarregar().catch(() => {});

    notificar(
      novoStatus
        ? `Horário ${horario.horario} ativado com sucesso!`
        : `Horário ${horario.horario} desativado com sucesso!`,
    );
  };

  /* 06. Remoção: a API não exclui faixas (preserva o histórico de pedidos), apenas desativa */

  const confirmarExclusao = async () => {
    if (!horarioSelecionado) return;

    fecharModal();

    if (!horarioSelecionado.ativo) {
      notificar("Este horário já está desativado.", "erro");
      return;
    }

    await alterarStatus(horarioSelecionado);
  };

  /* 07. Indicadores */

  const cardsIndicadores = [
    {
      titulo: "Horários ativos",
      valor: indicadores.horariosAtivos,
      descricao: `${indicadores.totalHorarios} horários cadastrados`,
      icone: "◷",
    },
    {
      titulo: "Capacidade total",
      valor: indicadores.capacidadeTotal,
      descricao: "Pedidos nos horários ativos",
      icone: "▤",
    },
    {
      titulo: "Vagas disponíveis",
      valor: indicadores.vagasDisponiveis,
      descricao: "Disponíveis para novos pedidos",
      icone: "✓",
    },
  ];

  /* 08. Interface */

  if (carregando) {
    return (
      <main className="horarios-page">
        <p role="status">Carregando horários de entrega...</p>
      </main>
    );
  }

  return (
    <main className="horarios-page">
      {erro && (
        <div className="horarios-alerta-erro" role="alert">
          Não foi possível carregar os horários da API: {erro}
        </div>
      )}

      <section className="horarios-cabecalho">
        <div>
          <h1>Horários de Entrega</h1>
          <p>
            Gerencie os horários e a capacidade de entregas
            do restaurante.
          </p>
        </div>

        <button
          type="button"
          className="horarios-botao-principal"
          onClick={() => setModal({ tipo: "cadastro" })}
        >
          <span aria-hidden="true">+</span>
          Novo Horário
        </button>
      </section>

      <section
        className="horarios-indicadores"
        aria-label="Indicadores de horários"
      >
        {cardsIndicadores.map((item) => (
          <article
            className="horarios-indicador"
            key={item.titulo}
          >
            <div className="horarios-indicador-conteudo">
              <span>{item.titulo}</span>
              <strong>{item.valor}</strong>
              <small>{item.descricao}</small>
            </div>

            <div
              className="horarios-indicador-icone"
              aria-hidden="true"
            >
              {item.icone}
            </div>
          </article>
        ))}
      </section>

      {notificacao && (
        <div
          className={`horarios-notificacao ${notificacao.tipo}`}
          role="status"
        >
          <span>{notificacao.mensagem}</span>

          <button
            type="button"
            aria-label="Fechar notificação"
            onClick={() => setNotificacao(null)}
          >
            ×
          </button>
        </div>
      )}

      <section className="horarios-conteudo">
        <div className="horarios-conteudo-cabecalho">
          <div>
            <h2>Horários cadastrados</h2>
            <p>
              Controle a disponibilidade e o limite de
              pedidos de cada horário.
            </p>
          </div>

          <span className="horarios-contador">
            {indicadores.totalHorarios} horário(s)
          </span>
        </div>

        <div className="horarios-grid">
          {horariosDisponibilidade.map((horario) => (
            <HorarioCard
              key={horario.id}
              horario={horario}
              onEditar={(item) =>
                setModal({
                  tipo: "edicao",
                  id: item.id,
                })
              }
              onAlterarStatus={alterarStatus}
              onExcluir={(item) =>
                setModal({
                  tipo: "exclusao",
                  id: item.id,
                })
              }
            />
          ))}

          <button
            type="button"
            className="horarios-card-adicionar"
            onClick={() => setModal({ tipo: "cadastro" })}
          >
            <span aria-hidden="true">+</span>
            <strong>Adicionar horário</strong>
            <small>Configure um novo horário de entrega</small>
          </button>
        </div>

        <div className="horarios-observacao">
          <span aria-hidden="true">ⓘ</span>
          <p>
            Horários desativados ou lotados ficam indisponíveis
            para novos pedidos. A ocupação exibida é a de hoje e
            os pedidos existentes são preservados.
          </p>
        </div>
      </section>

      {(modal?.tipo === "cadastro" ||
        (modal?.tipo === "edicao" && horarioSelecionado)) && (
        <HorarioFormulario
          key={horarioSelecionado?.id ?? "novo-horario"}
          horario={horarioSelecionado}
          horarios={horarios}
          pedidos={pedidos}
          onClose={fecharModal}
          onSalvar={salvarHorario}
        />
      )}

      {modal?.tipo === "exclusao" && horarioSelecionado && (
        <Modal
          aberto={true}
          titulo="Remover Horário"
          onClose={fecharModal}
        >
          <div className="horarios-confirmacao">
            <div className="horarios-confirmacao-icone">
              !
            </div>

            <h3>Deseja remover este horário?</h3>

            <p>
              O horário de entrega das{" "}
              <strong>{horarioSelecionado.horario}</strong>{" "}
              será desativado e deixará de aparecer para novos pedidos.
              O histórico dos pedidos é preservado e ele pode ser reativado depois.
            </p>

            <div className="horarios-formulario-acoes">
              <button
                type="button"
                className="horarios-botao-secundario"
                onClick={fecharModal}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="horarios-botao-excluir"
                onClick={confirmarExclusao}
              >
                Remover Horário
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
