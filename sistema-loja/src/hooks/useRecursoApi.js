import { useCallback, useEffect, useState } from "react";

/**
 * Carrega um recurso da API enquanto "ativo" for verdadeiro (ex.: sessão autenticada).
 * - "carregar" deve ser estável (função de módulo ou useCallback).
 * - "recarregar" devolve uma Promise com os dados novos (use após salvar algo).
 * - "setDados" permite atualizações otimistas/locais.
 */
export default function useRecursoApi(carregar, ativo, valorInicial) {
  const [estado, setEstado] = useState({
    dados: valorInicial,
    erro: "",
    carregado: false,
  });

  const recarregar = useCallback(async () => {
    try {
      const dados = await carregar();
      setEstado({ dados, erro: "", carregado: true });
      return dados;
    } catch (falha) {
      setEstado((anterior) => ({
        ...anterior,
        erro: falha?.message || "Erro ao carregar os dados.",
        carregado: true,
      }));
      throw falha;
    }
  }, [carregar]);

  useEffect(() => {
    if (!ativo) return;
    recarregar().catch(() => {});
  }, [ativo, recarregar]);

  const setDados = useCallback((valor) => {
    setEstado((anterior) => ({
      ...anterior,
      dados: typeof valor === "function" ? valor(anterior.dados) : valor,
    }));
  }, []);

  return {
    dados: ativo ? estado.dados : valorInicial,
    setDados,
    carregando: Boolean(ativo) && !estado.carregado,
    erro: ativo ? estado.erro : "",
    recarregar,
  };
}
