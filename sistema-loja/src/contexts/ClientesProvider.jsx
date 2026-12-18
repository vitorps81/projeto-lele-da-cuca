import { useCallback } from "react";
import ClientesContext from "./ClientesContext.js";
import { useAuth } from "./AuthContext.jsx";
import useConfiguracoes from "./useConfiguracoes.js";
import useRecursoApi from "../hooks/useRecursoApi.js";
import { carregarClientes, salvarClienteApi } from "../services/clientesApi.js";

const LISTA_VAZIA = [];

/** Clientes carregados da API, com o endereço principal de cada um. */
export default function ClientesProvider({ children }) {
  const { autenticado } = useAuth();
  const { configuracoes } = useConfiguracoes();
  const { dados, setDados, carregando, erro, recarregar } = useRecursoApi(
    carregarClientes,
    autenticado,
    LISTA_VAZIA,
  );

  const enderecoLoja = configuracoes.estabelecimento?.endereco ?? {};

  const salvarCliente = useCallback(
    async (dadosCliente, idCliente = null) => {
      const original = idCliente ? dados.find((c) => c.id === idCliente) : null;
      try {
        return await salvarClienteApi(dadosCliente, original, {
          cidade: enderecoLoja.cidade,
          estado: enderecoLoja.estado,
        });
      } finally {
        await recarregar().catch(() => {});
      }
    },
    [dados, enderecoLoja.cidade, enderecoLoja.estado, recarregar],
  );

  const contexto = {
    clientes: dados,
    setClientes: setDados,
    carregando,
    erro,
    recarregar,
    salvarCliente,
  };

  return (
    <ClientesContext.Provider value={contexto}>
      {children}
    </ClientesContext.Provider>
  );
}
