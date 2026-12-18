import { useContext } from "react";
import HorariosContext from "./HorariosContext.js";

export default function useHorarios() {
  const contexto = useContext(HorariosContext);

  if (!contexto) {
    throw new Error(
      "useHorarios deve ser utilizado dentro de HorariosProvider.",
    );
  }

  return contexto;
}
