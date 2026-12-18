import { useContext } from "react";
import ConfiguracoesContext from "./ConfiguracoesContext.js";

function useConfiguracoes() {
  const contexto = useContext(ConfiguracoesContext);

  if (!contexto) {
    throw new Error(
      "useConfiguracoes deve ser utilizado dentro de ConfiguracoesProvider.",
    );
  }

  return contexto;
}

export default useConfiguracoes;
