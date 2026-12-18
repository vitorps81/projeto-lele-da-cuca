import {
  formatarMoeda,
  obterIndicadoresMarmita,
} from "../../services/marmitasService";

export default function MarmitaIndicadores({ marmita }) {
  const dados = obterIndicadoresMarmita(marmita);

  const indicadores = [
    {
      id: "valor",
      titulo: "Valor normal",
      valor: formatarMoeda(dados.valorNormal),
      icone: "R$",
    },
    {
      id: "total",
      titulo: "Alimentos cadastrados",
      valor: dados.total,
      icone: "▤",
    },
    {
      id: "disponiveis",
      titulo: "Alimentos ativos",
      valor: dados.disponiveis,
      icone: "✓",
    },
    {
      id: "indisponiveis",
      titulo: "Alimentos desativados",
      valor: dados.indisponiveis,
      icone: "!",
    },
  ];

  return (
    <div className="md-indicadores">
      {indicadores.map((indicador) => (
        <article
          key={indicador.id}
          className={`md-indicador md-indicador-${indicador.id}`}
        >
          <span className="md-indicador-icone" aria-hidden="true">
            {indicador.icone}
          </span>

          <div className="md-indicador-conteudo">
            <span>{indicador.titulo}</span>
            <strong>{indicador.valor}</strong>
          </div>
        </article>
      ))}
    </div>
  );
}
