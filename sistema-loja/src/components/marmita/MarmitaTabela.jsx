import { useState } from "react";
import { obterAlimentosDoDia } from "../../services/marmitasService";

function IconeEditar() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4z" />
    </svg>
  );
}

function IconeExcluir() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M5 6l1 14h12l1-14" />
      <path d="M10 10v6M14 10v6" />
    </svg>
  );
}

export default function MarmitaTabela({
  marmita,
  onAdicionar,
  onEditar,
  onRemover,
  onDisponibilidade,
  somenteLeitura = false,
}) {
  const [novoAlimento, setNovoAlimento] = useState("");
  const [itemEditando, setItemEditando] = useState(null);
  const [nomeEditado, setNomeEditado] = useState("");
  const [erro, setErro] = useState("");

  const alimentos = obterAlimentosDoDia(marmita);

  /* Gerenciamento dos alimentos */
  const adicionar = (evento) => {
    evento.preventDefault();

    if (somenteLeitura || !novoAlimento.trim()) return;

    try {
      onAdicionar(novoAlimento.trim());
      setNovoAlimento("");
      setErro("");
    } catch (error) {
      setErro(error.message || "Não foi possível adicionar o alimento.");
    }
  };

  const iniciarEdicao = (alimento) => {
    if (somenteLeitura) return;

    setItemEditando(alimento.id);
    setNomeEditado(alimento.nome);
    setErro("");
  };

  const cancelarEdicao = () => {
    setItemEditando(null);
    setNomeEditado("");
    setErro("");
  };

  const salvarEdicao = () => {
    if (somenteLeitura || itemEditando === null || !nomeEditado.trim()) {
      return;
    }

    try {
      onEditar(itemEditando, nomeEditado.trim());
      cancelarEdicao();
    } catch (error) {
      setErro(error.message || "Não foi possível editar o alimento.");
    }
  };

  const remover = (alimento) => {
    if (somenteLeitura) return;

    const confirmado = window.confirm(
      `Deseja excluir "${alimento.nome}" do cardápio?`,
    );

    if (!confirmado) return;

    try {
      onRemover(alimento.id);

      if (itemEditando === alimento.id) {
        cancelarEdicao();
      }

      setErro("");
    } catch (error) {
      setErro(error.message || "Não foi possível excluir o alimento.");
    }
  };

  const alterarDisponibilidade = (id) => {
    if (somenteLeitura) return;

    try {
      onDisponibilidade(id);
      setErro("");
    } catch (error) {
      setErro(error.message || "Não foi possível alterar a disponibilidade.");
    }
  };

  return (
    <section className="md-card">
      <div className="md-card-cabecalho">
        <h2>Alimentos do dia</h2>
        <p>Adicione os demais alimentos que compõem a marmita.</p>
      </div>

      {!somenteLeitura && (
        <form className="md-adicionar-alimento" onSubmit={adicionar}>
          <input
            type="text"
            aria-label="Nome do novo alimento"
            placeholder="Digite o nome do alimento..."
            maxLength={100}
            value={novoAlimento}
            onChange={(evento) => setNovoAlimento(evento.target.value)}
          />

          <button
            type="submit"
            className="md-botao md-botao-primario"
            disabled={!novoAlimento.trim()}
          >
            + Adicionar
          </button>
        </form>
      )}

      {erro && (
        <div className="md-erro" role="alert">
          {erro}
        </div>
      )}

      <div className="md-tabela-rolagem">
        <table className="md-tabela" aria-label="Alimentos do dia">
          <thead>
            <tr>
              <th scope="col">Nº</th>
              <th scope="col">Alimento</th>
              <th scope="col">Disponibilidade</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>

          <tbody>
            {alimentos.length === 0 ? (
              <tr>
                <td colSpan={4} className="md-tabela-vazia">
                  Nenhum alimento do dia cadastrado.
                </td>
              </tr>
            ) : (
              alimentos.map((alimento, indice) => (
                <tr
                  key={alimento.id}
                  className={alimento.disponivel ? "" : "md-linha-desativada"}
                >
                  <td>{indice + 1}</td>

                  <td>
                    {itemEditando === alimento.id && !somenteLeitura ? (
                      <div className="md-edicao-inline">
                        <input
                          type="text"
                          aria-label="Editar nome do alimento"
                          maxLength={100}
                          value={nomeEditado}
                          onChange={(evento) =>
                            setNomeEditado(evento.target.value)
                          }
                          onKeyDown={(evento) => {
                            if (evento.nativeEvent.isComposing) return;

                            if (evento.key === "Enter") {
                              evento.preventDefault();
                              salvarEdicao();
                            } else if (evento.key === "Escape") {
                              evento.preventDefault();
                              cancelarEdicao();
                            }
                          }}
                        />

                        <div className="md-edicao-acoes">
                          <button
                            type="button"
                            className="md-botao md-botao-primario"
                            disabled={!nomeEditado.trim()}
                            onClick={salvarEdicao}
                          >
                            Salvar
                          </button>

                          <button
                            type="button"
                            className="md-botao md-botao-secundario"
                            onClick={cancelarEdicao}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <strong>{alimento.nome}</strong>
                    )}
                  </td>

                  <td>
                    <div className="md-disponibilidade">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={alimento.disponivel}
                        aria-label={`Disponibilidade de ${alimento.nome}`}
                        className={`md-switch ${
                          alimento.disponivel ? "ativo" : ""
                        }`}
                        disabled={somenteLeitura}
                        onClick={() => alterarDisponibilidade(alimento.id)}
                      >
                        <span />
                      </button>

                      <span
                        className={`md-status-alimento ${
                          alimento.disponivel ? "disponivel" : "indisponivel"
                        }`}
                      >
                        {alimento.disponivel ? "Ativo" : "Desativado"}
                      </span>
                    </div>
                  </td>

                  <td>
                    {somenteLeitura ? (
                      <span className="md-texto-auxiliar">Somente leitura</span>
                    ) : (
                      <div className="md-tabela-acoes">
                        <button
                          type="button"
                          className="md-acao-icone editar"
                          title="Editar alimento"
                          aria-label={`Editar ${alimento.nome}`}
                          onClick={() => iniciarEdicao(alimento)}
                        >
                          <IconeEditar />
                        </button>

                        <button
                          type="button"
                          className="md-acao-icone excluir"
                          title="Excluir alimento"
                          aria-label={`Excluir ${alimento.nome}`}
                          onClick={() => remover(alimento)}
                        >
                          <IconeExcluir />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="md-tabela-rodape">
        {alimentos.length} alimento(s) do dia cadastrado(s).
      </div>
    </section>
  );
}
