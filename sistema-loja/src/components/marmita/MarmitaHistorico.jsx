import { useMemo, useRef, useState } from "react";

import { statusMarmita } from "../../data/marmitas";

import {
  formatarData,
  formatarMoeda,
  obterMensagemPromocao,
  validarValoresMarmita,
} from "../../services/marmitasService";

/* Funções auxiliares */
const normalizarTexto = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const obterStatus = (status) =>
  statusMarmita.find((item) => item.id === status)?.nome ?? "Desconhecido";

const obterDadosHistorico = (marmita) => marmita.publicacao ?? marmita;

const obterPreco = (marmita) =>
  validarValoresMarmita(marmita).valido
    ? formatarMoeda(marmita.valorNormal)
    : "A definir";

/* Componente */
export default function MarmitaHistorico({
  marmitas = [],
  novaData,
  marmitaOrigemId,
  onAlterarData,
  onAlterarOrigem,
  onCriar,
  onConsultar,
  onCopiar,
}) {
  const [pesquisa, setPesquisa] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroPromocao, setFiltroPromocao] = useState("todas");
  const [ordenacao, setOrdenacao] = useState("recentes");
  const [cardapioExpandido, setCardapioExpandido] = useState(null);

  const formularioRef = useRef(null);

  /* Indicadores */
  const indicadores = [
    {
      id: "total",
      titulo: "Total de cardápios",
      valor: marmitas.length,
      icone: "▤",
    },
    {
      id: "preparacao",
      titulo: "Em preparação",
      valor: marmitas.filter((item) => item.status === "preparacao").length,
      icone: "◷",
    },
    {
      id: "publicado",
      titulo: "Publicados",
      valor: marmitas.filter((item) => item.status === "publicado").length,
      icone: "✓",
    },
    {
      id: "encerrado",
      titulo: "Encerrados",
      valor: marmitas.filter((item) => item.status === "encerrado").length,
      icone: "▣",
    },
  ];

  /* Filtros e ordenação */
  const marmitasFiltradas = useMemo(() => {
    const termo = normalizarTexto(pesquisa);

    return marmitas
      .filter((marmita) => {
        const dados = obterDadosHistorico(marmita);

        const texto = normalizarTexto(
          [
            marmita.data,
            formatarData(marmita.data),
            obterStatus(marmita.status),
            dados.observacoes,
            ...dados.itens.map((item) => item.nome),
          ].join(" "),
        );

        const correspondePesquisa = !termo || texto.includes(termo);

        const correspondeStatus =
          filtroStatus === "todos" || marmita.status === filtroStatus;

        const correspondePromocao =
          filtroPromocao === "todas" ||
          (filtroPromocao === "ativas" && dados.promocaoAtiva) ||
          (filtroPromocao === "inativas" && !dados.promocaoAtiva);

        return correspondePesquisa && correspondeStatus && correspondePromocao;
      })
      .sort((a, b) =>
        ordenacao === "recentes"
          ? b.data.localeCompare(a.data)
          : a.data.localeCompare(b.data),
      );
  }, [marmitas, pesquisa, filtroStatus, filtroPromocao, ordenacao]);

  const marmitaOrigem = marmitas.find(
    (marmita) => String(marmita.id) === String(marmitaOrigemId),
  );

  const dataDuplicada = marmitas.some((marmita) => marmita.data === novaData);

  const possuiFiltros =
    pesquisa !== "" ||
    filtroStatus !== "todos" ||
    filtroPromocao !== "todas" ||
    ordenacao !== "recentes";

  /* Ações */
  const limparFiltros = () => {
    setPesquisa("");
    setFiltroStatus("todos");
    setFiltroPromocao("todas");
    setOrdenacao("recentes");
  };

  const alternarConsulta = (id) => {
    setCardapioExpandido((anterior) => (anterior === id ? null : id));
  };

  const prepararCopia = (id) => {
    onCopiar(id);

    const reduzirMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    formularioRef.current?.scrollIntoView({
      behavior: reduzirMovimento ? "instant" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="md-historico-area">
      {/* Indicadores */}
      <div className="md-indicadores">
        {indicadores.map((indicador) => (
          <article
            key={indicador.id}
            className={`md-indicador md-historico-indicador-${indicador.id}`}
          >
            <span className="md-indicador-icone">{indicador.icone}</span>

            <div className="md-indicador-conteudo">
              <span>{indicador.titulo}</span>
              <strong>{indicador.valor}</strong>
            </div>
          </article>
        ))}
      </div>

      {/* Preparação de cardápios */}
      <section ref={formularioRef} className="md-card md-historico-preparacao">
        <div className="md-card-cabecalho">
          <h2>Preparar novo cardápio</h2>
          <p>
            Crie um cardápio ou reaproveite os alimentos de um cardápio
            anterior.
          </p>
        </div>

        <form className="md-historico-formulario" onSubmit={onCriar}>
          <div className="md-form-grid">
            <div className="md-campo">
              <label htmlFor="historico-nova-data">Data do cardápio</label>

              <input
                id="historico-nova-data"
                type="date"
                required
                value={novaData}
                onChange={(evento) => onAlterarData(evento.target.value)}
              />
            </div>

            <div className="md-campo">
              <label htmlFor="historico-origem">
                Reaproveitar cardápio anterior
              </label>

              <select
                id="historico-origem"
                value={marmitaOrigemId}
                onChange={(evento) => onAlterarOrigem(evento.target.value)}
              >
                <option value="">Começar um novo cardápio</option>

                {[...marmitas]
                  .sort((a, b) => b.data.localeCompare(a.data))
                  .map((marmita) => (
                    <option key={marmita.id} value={marmita.id}>
                      {formatarData(marmita.data)} —{" "}
                      {obterStatus(marmita.status)}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {marmitaOrigem && (
            <div className="md-historico-copia">
              <h3>Cardápio selecionado: {formatarData(marmitaOrigem.data)}</h3>

              <div className="md-historico-copia-itens">
                {obterDadosHistorico(marmitaOrigem).itens.map((item) => (
                  <span key={item.id}>{item.nome}</span>
                ))}
              </div>

              <p>
                Os alimentos serão reaproveitados e inicialmente ativados. A
                promoção começará desativada e os avisos serão preenchidos
                novamente.
              </p>
            </div>
          )}

          {dataDuplicada && (
            <div className="md-informacao">
              Já existe um cardápio para essa data. Selecione outra data ou
              consulte o cardápio existente.
            </div>
          )}

          <div className="md-historico-form-acoes">
            {marmitaOrigem && (
              <button
                type="button"
                className="md-botao md-botao-secundario"
                onClick={() => onAlterarOrigem("")}
              >
                Cancelar cópia
              </button>
            )}

            <button
              type="submit"
              className="md-botao md-botao-primario"
              disabled={!novaData || dataDuplicada}
            >
              {marmitaOrigem ? "Copiar cardápio" : "+ Criar cardápio"}
            </button>
          </div>
        </form>
      </section>

      {/* Histórico */}
      <section className="md-card">
        <div className="md-card-cabecalho">
          <h2>Histórico de cardápios</h2>
          <p>
            Consulte os preços, promoções e alimentos dos cardápios cadastrados.
          </p>
        </div>

        <div className="md-historico-filtros">
          <div className="md-campo md-historico-pesquisa">
            <label htmlFor="historico-pesquisa">Pesquisar</label>

            <input
              id="historico-pesquisa"
              type="search"
              placeholder="Pesquisar data ou alimento..."
              value={pesquisa}
              onChange={(evento) => setPesquisa(evento.target.value)}
            />
          </div>

          <div className="md-campo">
            <label htmlFor="historico-status">Situação</label>

            <select
              id="historico-status"
              value={filtroStatus}
              onChange={(evento) => setFiltroStatus(evento.target.value)}
            >
              <option value="todos">Todos</option>

              {statusMarmita.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="md-campo">
            <label htmlFor="historico-promocao">Promoção</label>

            <select
              id="historico-promocao"
              value={filtroPromocao}
              onChange={(evento) => setFiltroPromocao(evento.target.value)}
            >
              <option value="todas">Todas</option>
              <option value="ativas">Ativadas</option>
              <option value="inativas">Desativadas</option>
            </select>
          </div>

          <div className="md-campo">
            <label htmlFor="historico-ordenacao">Ordenação</label>

            <select
              id="historico-ordenacao"
              value={ordenacao}
              onChange={(evento) => setOrdenacao(evento.target.value)}
            >
              <option value="recentes">Mais recentes</option>
              <option value="antigos">Mais antigos</option>
            </select>
          </div>
        </div>

        {possuiFiltros && (
          <div className="md-historico-limpar">
            <button
              type="button"
              className="md-botao md-botao-secundario"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </div>
        )}

        <div className="md-historico-lista">
          {marmitasFiltradas.length === 0 ? (
            <div className="md-historico-vazio">
              <strong>Nenhum cardápio encontrado.</strong>
              <p>Verifique os filtros ou prepare um novo cardápio.</p>
            </div>
          ) : (
            marmitasFiltradas.map((marmita) => {
              const dados = obterDadosHistorico(marmita);

              const expandido = cardapioExpandido === marmita.id;

              const quantidadeAtivos = dados.itens.filter(
                (item) => item.disponivel,
              ).length;

              const promocaoValida =
                dados.promocaoAtiva && validarValoresMarmita(dados).valido;

              return (
                <article
                  key={marmita.id}
                  className={`md-historico-item ${
                    expandido ? "expandido" : ""
                  }`}
                >
                  <div className="md-historico-item-topo">
                    <div className="md-historico-identificacao">
                      <div className="md-historico-calendario">
                        <strong>{marmita.data.split("-")[2]}</strong>

                        <span>
                          {marmita.data.split("-")[1]}/
                          {marmita.data.split("-")[0]}
                        </span>
                      </div>

                      <div>
                        <h3>{formatarData(marmita.data)}</h3>

                        <p>{quantidadeAtivos} alimento(s) disponível(is)</p>
                      </div>
                    </div>

                    <span
                      className={`marmita-status marmita-status-${marmita.status}`}
                    >
                      {obterStatus(marmita.status)}
                    </span>

                    <div className="md-historico-preco">
                      <span>Valor individual</span>
                      <strong>{obterPreco(dados)}</strong>
                    </div>
                  </div>

                  <div className="md-historico-item-rodape">
                    <span
                      className={`md-historico-promocao ${
                        promocaoValida ? "ativa" : ""
                      }`}
                    >
                      {promocaoValida
                        ? obterMensagemPromocao(dados)
                        : dados.promocaoAtiva
                          ? "Promoção a configurar"
                          : "Sem promoção"}
                    </span>

                    <div className="md-historico-acoes">
                      <button
                        type="button"
                        className="md-botao md-botao-secundario"
                        aria-expanded={expandido}
                        aria-controls={
                          expandido
                            ? `md-historico-detalhes-${marmita.id}`
                            : undefined
                        }
                        onClick={() => alternarConsulta(marmita.id)}
                      >
                        {expandido ? "Recolher" : "Consultar"}
                      </button>

                      <button
                        type="button"
                        className="md-botao md-botao-primario"
                        onClick={() => prepararCopia(marmita.id)}
                      >
                        Copiar
                      </button>
                    </div>
                  </div>

                  {expandido && (
                    <div
                      id={`md-historico-detalhes-${marmita.id}`}
                      className="md-historico-detalhes"
                    >
                      <div className="md-historico-detalhes-cabecalho">
                        <h3>Informações do cardápio</h3>

                        <span>
                          {marmita.publicacao
                            ? "Última versão publicada"
                            : "Registro do gerenciamento"}
                        </span>
                      </div>

                      <div className="md-form-grid">
                        <div className="md-historico-detalhe">
                          <span>Valor normal</span>
                          <strong>{obterPreco(dados)}</strong>
                        </div>

                        <div className="md-historico-detalhe">
                          <span>Valor promocional</span>
                          <strong>
                            {promocaoValida
                              ? `${formatarMoeda(dados.valorPromocional)} cada`
                              : "Sem promoção válida"}
                          </strong>

                          {promocaoValida && (
                            <small>
                              A partir de {dados.quantidadeMinimaPromocao}{" "}
                              unidades
                            </small>
                          )}
                        </div>
                      </div>

                      <div className="md-historico-composicao">
                        <h4>Composição do cardápio</h4>

                        {dados.itens.length === 0 ? (
                          <p>Nenhum alimento cadastrado.</p>
                        ) : (
                          <ul>
                            {dados.itens.map((item) => (
                              <li key={item.id}>
                                <span>{item.nome}</span>

                                <span
                                  className={`md-status-alimento ${
                                    item.disponivel
                                      ? "disponivel"
                                      : "indisponivel"
                                  }`}
                                >
                                  {item.disponivel ? "Ativo" : "Desativado"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {dados.observacoes?.trim() && (
                        <div className="md-historico-aviso">
                          <h4>Avisos aos clientes</h4>
                          <p>{dados.observacoes}</p>
                        </div>
                      )}

                      <div className="md-historico-acoes">
                        <button
                          type="button"
                          className="md-botao md-botao-secundario"
                          onClick={() => onConsultar(marmita.id)}
                        >
                          {marmita.status === "encerrado"
                            ? "Abrir cardápio"
                            : "Abrir gerenciamento"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <div className="md-tabela-rodape">
          Exibindo {marmitasFiltradas.length} de {marmitas.length} cardápios.
        </div>
      </section>
    </div>
  );
}
