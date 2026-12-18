import { useState, useEffect } from "react";
import useClientes from "../../contexts/useClientes.js";
import usePedidos from "../../contexts/usePedidos.js";
import Pagination from "../../components/common/Pagination.jsx";
import Modal from "../../components/modals/Modal.jsx";

import {
  pesquisarClientes,
  formatarTelefone,
  formatarDataCadastro,
  normalizarTelefone,
  calcularIndicadoresCliente,
  calcularIndicadoresClientes,
  listarPedidosDoCliente,
  validarCliente,
} from "../../services/clientesService.js";

import "./Clientes.css";

/* 01. Configurações */

const CLIENTES_POR_PAGINA = 6;

const NOMES_CANAIS = {
  website: "Web Site App",
  loja: "Pedidos da Loja",
  ifood: "iFood",
  "99food": "99Food",
};

const CAMPOS_ENDERECO = [
  { nome: "cep", titulo: "CEP", placeholder: "00000-000" },
  { nome: "rua", titulo: "Rua", placeholder: "Nome da rua" },
  { nome: "numero", titulo: "Número", placeholder: "Número" },
  { nome: "bairro", titulo: "Bairro", placeholder: "Nome do bairro" },
  {
    nome: "complemento",
    titulo: "Complemento",
    placeholder: "Apartamento, bloco...",
  },
  {
    nome: "referencia",
    titulo: "Ponto de referência",
    placeholder: "Próximo a...",
  },
];

function obterIniciais(nome) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palavra) => palavra.charAt(0).toUpperCase())
    .join("");
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarCep(valor) {
  const numeros = normalizarTelefone(valor);

  return numeros.length === 8
    ? numeros.replace(/^(\d{5})(\d{3})$/, "$1-$2")
    : numeros;
}

function criarFormulario(cliente = null) {
  return {
    nome: cliente?.nome ?? "",
    telefone: cliente?.telefone ?? "",
    email: cliente?.email ?? "",
    endereco: {
      cep: cliente?.endereco?.cep ?? "",
      rua: cliente?.endereco?.rua ?? "",
      numero: cliente?.endereco?.numero ?? "",
      bairro: cliente?.endereco?.bairro ?? "",
      complemento: cliente?.endereco?.complemento ?? "",
      referencia: cliente?.endereco?.referencia ?? "",
    },
    observacoes: cliente?.observacoes ?? "",
  };
}

/* 02. Campo do formulário */

function CampoCliente({
  nome,
  titulo,
  valor,
  onChange,
  placeholder = "",
  tipo = "text",
  obrigatorio = false,
  erro,
  completo = false,
  maxLength,
}) {
  const campoId = `cliente-campo-${nome}`;

  return (
    <div
      className={`clientes-campo ${completo ? "clientes-campo-completo" : ""}`}
    >
      <label htmlFor={campoId}>
        {titulo}
        {obrigatorio && <span className="clientes-obrigatorio"> *</span>}
      </label>

      <input
        id={campoId}
        name={nome}
        type={tipo}
        value={valor}
        placeholder={placeholder}
        maxLength={maxLength}
        required={obrigatorio}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? `${campoId}-erro` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />

      {erro && (
        <span id={`${campoId}-erro`} className="clientes-campo-erro">
          {erro}
        </span>
      )}
    </div>
  );
}

/* 03. Modal de cadastro e edição */

function ClienteFormularioModal({ cliente, clientes, onClose, onSalvar }) {
  const editando = Boolean(cliente);

  const [formularioInicial] = useState(() => criarFormulario(cliente));

  const [formulario, setFormulario] = useState(() => criarFormulario(cliente));

  const [erros, setErros] = useState({});

  const possuiAlteracoes =
    JSON.stringify(formulario) !== JSON.stringify(formularioInicial);

  function limparErro(campo) {
    setErros((anteriores) => {
      const novos = { ...anteriores };
      delete novos[campo];
      delete novos.geral;
      return novos;
    });
  }

  function alterarCampo(campo, valor) {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));

    limparErro(campo);
  }

  function alterarEndereco(campo, valor) {
    setFormulario((anterior) => ({
      ...anterior,
      endereco: {
        ...anterior.endereco,
        [campo]: valor,
      },
    }));

    limparErro(campo);
  }

  function fecharFormulario() {
    if (
      possuiAlteracoes &&
      !window.confirm("Existem alterações não salvas. Deseja sair mesmo assim?")
    ) {
      return;
    }

    onClose();
  }

  async function salvarFormulario(event) {
    event.preventDefault();

    const validacao = validarCliente(clientes, formulario, cliente?.id ?? null);

    if (!validacao.valido) {
      setErros(validacao.erros);

      const primeiroCampo = Object.keys(validacao.erros)[0];

      document.getElementById(`cliente-campo-${primeiroCampo}`)?.focus();

      return;
    }

    const resultado = await onSalvar(validacao.cliente, cliente?.id ?? null);

    if (resultado !== true) {
      setErros({
        geral: typeof resultado === "string"
          ? resultado
          : "Não foi possível salvar o cliente. Tente novamente.",
      });
    }
  }

  return (
    <Modal
      aberto={true}
      titulo={editando ? "Editar Cliente" : "Novo Cliente"}
      tamanho="grande"
      onClose={fecharFormulario}
    >
      <form
        className="clientes-formulario"
        onSubmit={salvarFormulario}
        noValidate
      >
        <section className="clientes-modal-secao">
          <h3>Dados pessoais</h3>
          <p>Informe os dados de identificação do cliente.</p>

          <div className="clientes-modal-grid">
            <CampoCliente
              nome="nome"
              titulo="Nome completo"
              valor={formulario.nome}
              placeholder="Digite o nome do cliente"
              obrigatorio
              completo
              maxLength={120}
              erro={erros.nome}
              onChange={(valor) => alterarCampo("nome", valor)}
            />

            <CampoCliente
              nome="telefone"
              titulo="Telefone"
              tipo="tel"
              valor={formulario.telefone}
              placeholder="(51) 00000-0000"
              obrigatorio
              erro={erros.telefone}
              onChange={(valor) =>
                alterarCampo("telefone", normalizarTelefone(valor).slice(0, 11))
              }
            />

            <CampoCliente
              nome="email"
              titulo="E-mail"
              tipo="email"
              valor={formulario.email}
              placeholder="cliente@email.com"
              maxLength={150}
              erro={erros.email}
              onChange={(valor) => alterarCampo("email", valor)}
            />
          </div>
        </section>

        <section className="clientes-modal-secao">
          <h3>Endereço</h3>
          <p>Informações opcionais para facilitar futuras entregas.</p>

          <div className="clientes-modal-grid">
            {CAMPOS_ENDERECO.map((campo) => (
              <CampoCliente
                key={campo.nome}
                nome={campo.nome}
                titulo={campo.titulo}
                valor={formulario.endereco[campo.nome]}
                placeholder={campo.placeholder}
                maxLength={campo.nome === "cep" ? 8 : 150}
                erro={erros[campo.nome]}
                onChange={(valor) =>
                  alterarEndereco(
                    campo.nome,
                    campo.nome === "cep"
                      ? normalizarTelefone(valor).slice(0, 8)
                      : valor,
                  )
                }
              />
            ))}
          </div>
        </section>

        <section className="clientes-modal-secao">
          <h3>Observações</h3>

          <div className="clientes-campo">
            <label htmlFor="cliente-observacoes">Informações adicionais</label>

            <textarea
              id="cliente-observacoes"
              value={formulario.observacoes}
              placeholder="Acrescente informações úteis sobre o cliente..."
              maxLength={500}
              rows={4}
              onChange={(event) =>
                alterarCampo("observacoes", event.target.value)
              }
            />

            <span className="clientes-contador">
              {formulario.observacoes.length}/500
            </span>
          </div>
        </section>

        <p className="clientes-observacao">* Campos obrigatórios.</p>

        {erros.geral && (
          <p className="clientes-campo-erro" role="alert">
            {erros.geral}
          </p>
        )}

        <div className="clientes-modal-acoes">
          <button
            type="button"
            className="clientes-modal-cancelar"
            onClick={fecharFormulario}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="clientes-modal-salvar"
            disabled={editando && !possuiAlteracoes}
          >
            {editando ? "Salvar alterações" : "Cadastrar cliente"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* 04. Modal de visualização */

function ClienteDetalhesModal({ cliente, pedidos, onClose, onEditar }) {
  const indicadores = calcularIndicadoresCliente(pedidos, cliente.id);

  const pedidosCliente = listarPedidosDoCliente(pedidos, cliente.id);

  const endereco = cliente.endereco ?? {};

  const dadosPessoais = [
    ["Nome completo", cliente.nome],
    ["Código do cliente", cliente.id],
    ["Telefone", formatarTelefone(cliente.telefone)],
    ["E-mail", cliente.email],
    ["Data de cadastro", formatarDataCadastro(cliente.dataCadastro)],
  ];

  const dadosEndereco = [
    ["CEP", formatarCep(endereco.cep)],
    ["Rua", endereco.rua],
    ["Número", endereco.numero],
    ["Bairro", endereco.bairro],
    ["Complemento", endereco.complemento],
    ["Ponto de referência", endereco.referencia],
  ];

  const resumo = [
    ["Total de pedidos", indicadores.quantidade],
    ["Pedidos finalizados", indicadores.finalizados],
    ["Valor dos pedidos", formatarMoeda(indicadores.valorTotal)],
    ["Ticket médio", formatarMoeda(indicadores.ticketMedio)],
  ];

  return (
    <Modal
      aberto={true}
      titulo="Detalhes do Cliente"
      tamanho="grande"
      onClose={onClose}
    >
      <div className="clientes-detalhes">
        <div className="clientes-perfil">
          <div className="clientes-avatar clientes-avatar-grande">
            {obterIniciais(cliente.nome)}
          </div>

          <div>
            <h3>{cliente.nome}</h3>
            <p>{cliente.id}</p>
            <span>Cliente cadastrado</span>
          </div>
        </div>

        <div className="clientes-detalhes-indicadores">
          {resumo.map(([titulo, valor]) => (
            <article key={titulo}>
              <span>{titulo}</span>
              <strong>{valor}</strong>
            </article>
          ))}
        </div>

        <section className="clientes-modal-secao">
          <h3>Dados pessoais</h3>

          <dl className="clientes-modal-grid clientes-dados">
            {dadosPessoais.map(([titulo, valor]) => (
              <div key={titulo}>
                <dt>{titulo}</dt>
                <dd>{valor || "Não informado"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="clientes-modal-secao">
          <h3>Endereço</h3>

          <dl className="clientes-modal-grid clientes-dados">
            {dadosEndereco.map(([titulo, valor]) => (
              <div key={titulo}>
                <dt>{titulo}</dt>
                <dd>{valor || "Não informado"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="clientes-modal-secao">
          <h3>Observações</h3>

          <p className="clientes-detalhes-observacoes">
            {cliente.observacoes || "Nenhuma observação registrada."}
          </p>
        </section>

        <section className="clientes-modal-secao">
          <h3>Histórico de pedidos</h3>

          {pedidosCliente.length === 0 ? (
            <div className="clientes-historico-vazio">
              <span aria-hidden="true">▤</span>
              <strong>Nenhum pedido vinculado</strong>
              <p>Os pedidos deste cliente aparecerão aqui.</p>
            </div>
          ) : (
            <div className="clientes-tabela-container">
              <table className="clientes-tabela">
                <thead>
                  <tr>
                    <th scope="col">Pedido</th>
                    <th scope="col">Canal</th>
                    <th scope="col">Status</th>
                    <th scope="col">Valor</th>
                  </tr>
                </thead>

                <tbody>
                  {pedidosCliente.map((pedido) => (
                    <tr key={`${pedido.canal}-${pedido.id}`}>
                      <td>{pedido.id}</td>
                      <td>{NOMES_CANAIS[pedido.canal] ?? pedido.canal}</td>
                      <td>
                        <span
                          className={`clientes-historico-status ${
                            pedido.status === "Cancelado"
                              ? "cancelado"
                              : pedido.status === "Finalizado"
                                ? "finalizado"
                                : "andamento"
                          }`}
                        >
                          {pedido.status}
                        </span>
                      </td>
                      <td>{formatarMoeda(pedido.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="clientes-observacao">
            Os valores e o ticket médio desconsideram pedidos cancelados.
          </p>
        </section>

        <div className="clientes-modal-acoes">
          <button
            type="button"
            className="clientes-modal-cancelar"
            onClick={onClose}
          >
            Fechar
          </button>

          <button
            type="button"
            className="clientes-modal-salvar"
            onClick={() => onEditar(cliente)}
          >
            Editar cliente
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* 05. Componente principal */

export default function Clientes() {
  const {
    clientes,
    salvarCliente: salvarClienteNaApi,
    carregando,
    erro: erroCarregamento,
  } = useClientes();
  const { pedidos } = usePedidos();

  const [pesquisa, setPesquisa] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [modal, setModal] = useState(null);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [notificacao, setNotificacao] = useState(null);

  useEffect(() => {
    if (!notificacao) return;

    const temporizador = setTimeout(() => setNotificacao(null), 4000);

    return () => clearTimeout(temporizador);
  }, [notificacao]);

  const dados = calcularIndicadoresClientes(clientes, pedidos);

  const indicadores = [
    {
      titulo: "Total de clientes",
      valor: dados.totalClientes,
      icone: "♙",
    },
    {
      titulo: "Clientes com pedidos",
      valor: dados.clientesComPedidos,
      icone: "✓",
    },
    {
      titulo: "Pedidos registrados",
      valor: dados.totalPedidos,
      icone: "▤",
    },
  ];

  /* 06. Pesquisa e paginação */

  const clientesFiltrados = pesquisarClientes(clientes, pesquisa);

  const totalPaginas = Math.ceil(
    clientesFiltrados.length / CLIENTES_POR_PAGINA,
  );

  const paginaSegura = Math.min(
    Math.max(1, paginaAtual),
    Math.max(1, totalPaginas),
  );

  const indiceInicial = (paginaSegura - 1) * CLIENTES_POR_PAGINA;

  const clientesPaginados = clientesFiltrados.slice(
    indiceInicial,
    indiceInicial + CLIENTES_POR_PAGINA,
  );

  function alterarPesquisa(valor) {
    setPesquisa(valor);
    setPaginaAtual(1);
  }

  /* 07. Controle dos modais */

  function abrirCadastro() {
    setClienteSelecionado(null);
    setModal("cadastro");
  }

  function abrirEdicao(cliente) {
    setClienteSelecionado(cliente);
    setModal("edicao");
  }

  function abrirDetalhes(cliente) {
    setClienteSelecionado(cliente);
    setModal("detalhes");
  }

  function fecharModal() {
    setModal(null);
    setClienteSelecionado(null);
  }

  async function salvarCliente(dadosCliente, idCliente = null) {
    const editando = Boolean(idCliente);

    try {
      await salvarClienteNaApi(dadosCliente, idCliente);
    } catch (falha) {
      return falha.message || "Não foi possível salvar o cliente.";
    }

    if (!editando) {
      setPesquisa("");
      setPaginaAtual(1);
    }

    fecharModal();

    setNotificacao({
      mensagem: editando
        ? "Cliente atualizado com sucesso!"
        : "Cliente cadastrado com sucesso!",
    });

    return true;
  }

  /* 08. Interface */

  if (carregando) {
    return (
      <div className="clientes-pagina">
        <p role="status">Carregando clientes...</p>
      </div>
    );
  }

  return (
    <div className="clientes-pagina">
      {erroCarregamento && (
        <div className="clientes-alerta-erro" role="alert">
          Não foi possível carregar os clientes da API: {erroCarregamento}
        </div>
      )}

      <header className="clientes-cabecalho">
        <div>
          <h1>Clientes</h1>
          <p>Gerencie e acompanhe os clientes do restaurante.</p>
        </div>

        <button
          type="button"
          className="clientes-novo-botao"
          onClick={abrirCadastro}
        >
          <span aria-hidden="true">+</span>
          Novo Cliente
        </button>
      </header>

      <section
        className="clientes-indicadores"
        aria-label="Indicadores de clientes"
      >
        {indicadores.map((indicador) => (
          <article className="clientes-indicador" key={indicador.titulo}>
            <div className="clientes-indicador-topo">
              <span>{indicador.titulo}</span>

              <span className="clientes-indicador-icone" aria-hidden="true">
                {indicador.icone}
              </span>
            </div>

            <strong>{indicador.valor}</strong>
          </article>
        ))}
      </section>

      <section className="clientes-conteudo">
        <div className="clientes-conteudo-cabecalho">
          <div>
            <h2>Clientes cadastrados</h2>
            <p>
              Exibindo {clientesFiltrados.length} de {clientes.length}{" "}
              cliente(s).
            </p>
          </div>
        </div>

        <div className="clientes-filtros">
          <div className="clientes-pesquisa">
            <label htmlFor="clientes-pesquisa">Pesquisar cliente</label>

            <input
              id="clientes-pesquisa"
              type="search"
              placeholder="Nome, código ou telefone..."
              value={pesquisa}
              onChange={(event) => alterarPesquisa(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="clientes-limpar-botao"
            onClick={() => alterarPesquisa("")}
            disabled={!pesquisa}
          >
            Limpar pesquisa
          </button>
        </div>

        <div className="clientes-tabela-container">
          <table className="clientes-tabela">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Telefone</th>
                <th scope="col">Pedidos</th>
                <th scope="col">Cadastro</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>

            <tbody>
              {clientesPaginados.map((cliente) => {
                const indicadoresCliente = calcularIndicadoresCliente(
                  pedidos,
                  cliente.id,
                );

                return (
                  <tr key={cliente.id}>
                    <td>
                      <div className="clientes-identificacao">
                        <div className="clientes-avatar" aria-hidden="true">
                          {obterIniciais(cliente.nome)}
                        </div>

                        <div className="clientes-identificacao-texto">
                          <strong>{cliente.nome}</strong>
                          <span>{cliente.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{formatarTelefone(cliente.telefone)}</td>

                    <td>
                      <span className="clientes-pedidos-quantidade">
                        {indicadoresCliente.quantidade}
                      </span>
                    </td>

                    <td>{formatarDataCadastro(cliente.dataCadastro)}</td>

                    <td>
                      <div className="clientes-acoes">
                        <button
                          type="button"
                          className="clientes-acao-botao"
                          onClick={() => abrirDetalhes(cliente)}
                        >
                          Visualizar
                        </button>

                        <button
                          type="button"
                          className="clientes-acao-botao clientes-editar-botao"
                          onClick={() => abrirEdicao(cliente)}
                        >
                          Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="clientes-sem-resultados">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          paginaAtual={paginaSegura}
          totalPaginas={totalPaginas}
          onPageChange={setPaginaAtual}
        />

        <p className="clientes-observacao">
          Os pedidos vinculados aos clientes são atualizados automaticamente
          conforme os registros do sistema.
        </p>
      </section>

      {(modal === "cadastro" || modal === "edicao") && (
        <ClienteFormularioModal
          key={clienteSelecionado?.id ?? "novo"}
          cliente={clienteSelecionado}
          clientes={clientes}
          onClose={fecharModal}
          onSalvar={salvarCliente}
        />
      )}

      {modal === "detalhes" && clienteSelecionado && (
        <ClienteDetalhesModal
          cliente={clienteSelecionado}
          pedidos={pedidos}
          onClose={fecharModal}
          onEditar={abrirEdicao}
        />
      )}

      {notificacao && (
        <div className="clientes-notificacao" role="status">
          <span className="clientes-notificacao-icone" aria-hidden="true">
            ✓
          </span>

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
    </div>
  );
}
