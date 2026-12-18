import { useContext } from "react";
import CategoriasContext from "./CategoriasContext.js";

function useCategorias() {
  const contexto = useContext(CategoriasContext);

  if (!contexto) {
    throw new Error(
      "useCategorias deve ser utilizado dentro de CategoriasProvider."
    );
  }

  return contexto;
}

export default useCategorias;
