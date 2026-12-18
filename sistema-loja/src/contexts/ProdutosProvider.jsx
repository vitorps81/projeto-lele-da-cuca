import { useCallback } from "react";
import ProdutosContext from "./ProdutosContext.js";
import { useAuth } from "./AuthContext.jsx";
import useRecursoApi from "../hooks/useRecursoApi.js";
import produtosService, {
  produtoParaApi,
} from "../services/produtosService.js";

const LISTA_VAZIA = [];
const carregarProdutos = () => produtosService.listarTodos();

/**
 * Catálogo de produtos vindo da API (fonte única para o Cardápio e o cadastro de pedidos).
 * As ações chamam a API e recarregam a lista; erros são lançados para a tela exibir.
 */
function ProdutosProvider({ children }) {
  const { autenticado } = useAuth();
  const {
    dados: produtos,
    setDados: setProdutos,
    carregando,
    erro,
    recarregar,
  } = useRecursoApi(carregarProdutos, autenticado, LISTA_VAZIA);

  /** Cria ou atualiza (quando "original" existe). Devolve o produto salvo. */
  const salvarProduto = useCallback(
    async (produto, original = null) => {
      const corpo = produtoParaApi({ ...original, ...produto });
      const salvo = original
        ? await produtosService.atualizar(original.id, corpo)
        : await produtosService.criar(corpo);
      await recarregar();
      return salvo;
    },
    [recarregar],
  );

  /** acao: ATIVAR, DESATIVAR, DISPONIBILIZAR, INDISPONIBILIZAR, DESTACAR, REMOVER_DESTAQUE... */
  const aplicarAcao = useCallback(
    async (ids, acao, categoriaId = null) => {
      if (!ids.length) return { quantidade: 0 };
      const resultado = await produtosService.acaoEmMassa(ids, acao, categoriaId);
      await recarregar();
      return resultado;
    },
    [recarregar],
  );

  const reordenar = useCallback(
    async (categoriaId, ids) => {
      try {
        await produtosService.reordenar(categoriaId, ids);
      } finally {
        await recarregar().catch(() => {});
      }
    },
    [recarregar],
  );

  const contexto = {
    produtos,
    setProdutos,
    carregando,
    erro,
    recarregar,
    salvarProduto,
    aplicarAcao,
    reordenar,
  };

  return (
    <ProdutosContext.Provider value={contexto}>
      {children}
    </ProdutosContext.Provider>
  );
}

export default ProdutosProvider;
