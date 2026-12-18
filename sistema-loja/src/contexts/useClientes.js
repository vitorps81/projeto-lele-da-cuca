import { useContext } from "react";
import ClientesContext from "./ClientesContext.js";

export default function useClientes() {
  const contexto = useContext(ClientesContext);

  if (!contexto) {
    throw new Error(
      "useClientes deve ser utilizado dentro de ClientesProvider.",
    );
  }

  return contexto;
}
