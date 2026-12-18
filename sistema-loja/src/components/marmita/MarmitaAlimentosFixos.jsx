import {
  obterAlimentosFixos
} from "../../services/marmitasService";

export default function MarmitaAlimentosFixos({
  marmita,
  onDisponibilidade,
  somenteLeitura = false
}) {
  const alimentos = obterAlimentosFixos(marmita);

  return (
    <section className="md-card">
      <div className="md-card-cabecalho">
        <h2>Alimentos fixos</h2>
        <p>
          Alimentos presentes automaticamente nos novos
          cardápios.
        </p>
      </div>

      <div className="md-fixos-grid">
        {alimentos.map((alimento) => (
          <article
            key={alimento.id}
            className={`md-alimento-fixo ${
              !alimento.disponivel ? "desativado" : ""
            }`}
          >
            <div className="md-alimento-info">
              <strong>{alimento.nome}</strong>

              <span
                className={`md-status-alimento ${
                  alimento.disponivel
                    ? "disponivel"
                    : "indisponivel"
                }`}
              >
                {alimento.disponivel
                  ? "Ativo"
                  : "Desativado"}
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-label={`Disponibilidade de ${alimento.nome}`}
              aria-checked={alimento.disponivel}
              title={
                alimento.disponivel
                  ? "Desativar alimento"
                  : "Ativar alimento"
              }
              className={`md-switch ${
                alimento.disponivel ? "ativo" : ""
              }`}
              disabled={somenteLeitura}
              onClick={() =>
                onDisponibilidade(alimento.id)
              }
            >
              <span />
            </button>
          </article>
        ))}
      </div>

      <p className="md-texto-auxiliar">
        Os alimentos fixos podem ser ativados ou
        desativados, mas não podem ser excluídos.
      </p>
    </section>
  );
}
