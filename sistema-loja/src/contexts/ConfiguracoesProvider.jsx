import { useCallback, useState } from "react";
import ConfiguracoesContext from "./ConfiguracoesContext.js";
import { useAuth } from "./AuthContext.jsx";
import useRecursoApi from "../hooks/useRecursoApi.js";
import { configuracoesIniciais } from "../data/configuracoes.js";
import {
  carregarConfiguracoes,
  salvarCategoriaConfiguracao,
  alterarRecebimentoWeb,
} from "../services/configuracoesApi.js";

/** Configurações da loja carregadas da API (estabelecimento, funcionamento e atendimento). */
function ConfiguracoesProvider({ children }) {
  const { autenticado } = useAuth();
  const { dados, carregando, erro, recarregar } = useRecursoApi(
    carregarConfiguracoes,
    autenticado,
    configuracoesIniciais,
  );

  // Campo sem correspondência na API (decisão pendente): mantido só durante a sessão.
  const [responsavel, setResponsavel] = useState("");

  const configuracoes = {
    ...dados,
    estabelecimento: { ...dados.estabelecimento, responsavel },
  };

  /** Salva uma categoria (estabelecimento, funcionamento ou atendimento) e recarrega da API. */
  const salvarCategoria = useCallback(
    async (categoria, valores) => {
      const salvar = salvarCategoriaConfiguracao[categoria];
      if (!salvar) throw new Error("Categoria de configuração inválida.");
      if (!dados._api) throw new Error("As configurações ainda não foram carregadas.");
      if (categoria === "estabelecimento") {
        setResponsavel(valores.responsavel ?? "");
      }
      try {
        await salvar(valores, dados._api);
      } finally {
        await recarregar().catch(() => {});
      }
    },
    [dados, recarregar],
  );

  /** Liga/desliga o recebimento de pedidos do Web Site App. */
  const alterarRecebimentoSite = useCallback(
    async (aceita) => {
      if (!dados._api) throw new Error("As configurações ainda não foram carregadas.");
      try {
        await alterarRecebimentoWeb(aceita, dados._api.canais);
      } finally {
        await recarregar().catch(() => {});
      }
    },
    [dados, recarregar],
  );

  const contexto = {
    configuracoes,
    carregando,
    erro,
    recarregar,
    salvarCategoria,
    alterarRecebimentoSite,
  };

  return (
    <ConfiguracoesContext.Provider value={contexto}>
      {children}
    </ConfiguracoesContext.Provider>
  );
}

export default ConfiguracoesProvider;
