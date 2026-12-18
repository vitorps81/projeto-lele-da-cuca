function Pagination({
  paginaAtual = 1,
  totalPaginas = 1,
  onPageChange,
}) {
  if (
    !Number.isInteger(totalPaginas) ||
    totalPaginas <= 1 ||
    typeof onPageChange !== "function"
  ) {
    return null;
  }

  const paginaValida = Number.isInteger(paginaAtual)
    ? Math.min(totalPaginas, Math.max(1, paginaAtual))
    : 1;

  const paginas = Array.from(
    { length: totalPaginas },
    (_, index) => index + 1
  );

  return (
    <nav className="pagination" aria-label="Paginação">
      <button
        type="button"
        className="pagination-botao"
        disabled={paginaValida <= 1}
        onClick={() => onPageChange(paginaValida - 1)}
        aria-label="Página anterior"
      >
        ← Anterior
      </button>

      <div className="pagination-numeros">
        {paginas.map((pagina) => (
          <button
            key={pagina}
            type="button"
            className={`pagination-numero ${
              paginaValida === pagina ? "ativo" : ""
            }`}
            onClick={() => onPageChange(pagina)}
            aria-label={`Página ${pagina}`}
            aria-current={
              paginaValida === pagina ? "page" : undefined
            }
          >
            {pagina}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="pagination-botao"
        disabled={paginaValida >= totalPaginas}
        onClick={() => onPageChange(paginaValida + 1)}
        aria-label="Próxima página"
      >
        Próximo →
      </button>
    </nav>
  );
}

export default Pagination;
