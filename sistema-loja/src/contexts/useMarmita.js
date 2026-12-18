import { useContext } from "react";
import MarmitaContext from "./MarmitaContext.js";

export default function useMarmita() {
  const contexto = useContext(MarmitaContext);

  if (!contexto) {
    throw new Error(
      "useMarmita deve ser utilizado dentro de MarmitaProvider."
    );
  }

  return contexto;
}
