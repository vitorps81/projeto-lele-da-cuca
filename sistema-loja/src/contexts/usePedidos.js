import { useContext } from "react";
import PedidosContext from "./PedidosContext.js";

export default function usePedidos() {
  const contexto = useContext(PedidosContext);

  if (!contexto) {
    throw new Error(
      "usePedidos deve ser utilizado dentro de PedidosProvider."
    );
  }

  return contexto;
}