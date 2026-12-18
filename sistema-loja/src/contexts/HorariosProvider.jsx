import HorariosContext from "./HorariosContext.js";
import { useAuth } from "./AuthContext.jsx";
import useRecursoApi from "../hooks/useRecursoApi.js";
import { carregarHorariosEntrega } from "../services/horariosApi.js";

const LISTA_VAZIA = [];

/** Faixas de entrega carregadas da API, com a ocupação de hoje. */
export default function HorariosProvider({ children }) {
  const { autenticado } = useAuth();
  const { dados, setDados, carregando, erro, recarregar } = useRecursoApi(
    carregarHorariosEntrega,
    autenticado,
    LISTA_VAZIA,
  );

  const contexto = {
    horarios: dados,
    setHorarios: setDados,
    carregando,
    erro,
    recarregar,
  };

  return (
    <HorariosContext.Provider value={contexto}>
      {children}
    </HorariosContext.Provider>
  );
}
