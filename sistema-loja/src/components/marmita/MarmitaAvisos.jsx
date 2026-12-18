export default function MarmitaAvisos({
  marmita,
  onAlterar,
  somenteLeitura = false
}) {
  const observacoes = marmita?.observacoes ?? "";

  return (
    <section className="md-card">
      <div className="md-card-cabecalho">
        <h2>Avisos aos clientes</h2>
        <p>
          Adicione informações importantes sobre o cardápio.
        </p>
      </div>

      <div className="md-campo">
        <label htmlFor="marmita-aviso">
          Aviso ou anúncio (opcional)
        </label>

        <textarea
          id="marmita-aviso"
          rows={4}
          maxLength={500}
          placeholder="Escreva um aviso para os clientes..."
          value={observacoes}
          disabled={somenteLeitura}
          onChange={(evento) =>
            onAlterar({
              observacoes: evento.target.value
            })
          }
        />
      </div>

      <div className="md-aviso-rodape">
        <span>
          O aviso será exibido junto ao cardápio publicado.
        </span>

        <span>{observacoes.length}/500</span>
      </div>
    </section>
  );
}
