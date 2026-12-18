import { useCallback, useEffect, useRef } from "react";
import MarmitaContext from "./MarmitaContext.js";
import { useAuth } from "./AuthContext.jsx";
import useRecursoApi from "../hooks/useRecursoApi.js";
import { obterDataAtual } from "../services/marmitasService.js";
import {
  carregarMarmitas,
  criarMarmita,
  salvarMarmita,
  publicarMarmita,
  encerrarMarmita,
} from "../services/marmitasApi.js";

const LISTA_VAZIA = [];
const ATRASO_SALVAMENTO = 800;

/**
 * Cardápios da Marmita do Dia vindos da API.
 * As edições ficam no estado local e são gravadas como rascunho automaticamente (PUT);
 * publicar e encerrar chamam os endpoints próprios.
 */
export default function MarmitaProvider({ children }) {
  const { autenticado } = useAuth();
  const { dados: marmitas, setDados: setMarmitasLocal, carregando, erro, recarregar } =
    useRecursoApi(carregarMarmitas, autenticado, LISTA_VAZIA);

  const pendentes = useRef(new Map());
  const temporizadores = useRef(new Map());
  const erroSalvamento = useRef("");

  const substituir = useCallback(
    (atualizada) => {
      setMarmitasLocal((anteriores) =>
        anteriores.map((m) => (m.id === atualizada.id ? atualizada : m)),
      );
    },
    [setMarmitasLocal],
  );

  /** Grava o rascunho imediatamente (usado antes de publicar). */
  const salvarAgora = useCallback(
    async (marmita) => {
      clearTimeout(temporizadores.current.get(marmita.id));
      temporizadores.current.delete(marmita.id);
      pendentes.current.delete(marmita.id);
      const salva = await salvarMarmita(marmita);
      return salva;
    },
    [],
  );

  /** Atualiza o estado local e agenda o salvamento do rascunho. */
  const atualizarMarmita = useCallback(
    (atualizada) => {
      substituir(atualizada);
      if (atualizada.status === "encerrado") return;
      pendentes.current.set(atualizada.id, atualizada);
      clearTimeout(temporizadores.current.get(atualizada.id));
      temporizadores.current.set(
        atualizada.id,
        setTimeout(() => {
          const ultima = pendentes.current.get(atualizada.id);
          pendentes.current.delete(atualizada.id);
          temporizadores.current.delete(atualizada.id);
          if (!ultima) return;
          salvarMarmita(ultima)
            .then(() => {
              erroSalvamento.current = "";
            })
            .catch((falha) => {
              erroSalvamento.current = falha.message;
              window.dispatchEvent(
                new CustomEvent("marmita:erro-salvamento", { detail: falha.message }),
              );
            });
        }, ATRASO_SALVAMENTO),
      );
    },
    [substituir, erroSalvamento],
  );

  // Grava rascunhos pendentes ao sair da página/aplicação.
  useEffect(() => {
    const mapaPendentes = pendentes.current;
    const mapaTemporizadores = temporizadores.current;
    return () => {
      mapaTemporizadores.forEach((t) => clearTimeout(t));
      mapaPendentes.forEach((m) => salvarMarmita(m).catch(() => {}));
      mapaPendentes.clear();
    };
  }, []);

  const criar = useCallback(
    async (data, copiarDeId) => {
      const nova = await criarMarmita(data, copiarDeId);
      setMarmitasLocal((anteriores) => [nova, ...anteriores]);
      return nova;
    },
    [setMarmitasLocal],
  );

  const publicar = useCallback(
    async (marmita) => {
      await salvarAgora(marmita);
      const publicada = await publicarMarmita(marmita.id);
      substituir(publicada);
      return publicada;
    },
    [salvarAgora, substituir],
  );

  const encerrar = useCallback(
    async (marmita) => {
      const encerrada = await encerrarMarmita(marmita.id);
      substituir(encerrada);
      return encerrada;
    },
    [substituir],
  );

  /* Cardápio do dia */
  const dataAtual = obterDataAtual();
  const marmitaDoDia = marmitas.find((marmita) => marmita.data === dataAtual) ?? null;
  const marmitaPublicada =
    marmitaDoDia?.status === "publicado" ? marmitaDoDia.publicacao ?? null : null;
  const marmitaDisponivel = Boolean(marmitaPublicada);

  const contexto = {
    marmitas,
    setMarmitas: setMarmitasLocal,
    marmitaDoDia,
    marmitaPublicada,
    marmitaDisponivel,
    carregando,
    erro,
    recarregar,
    atualizarMarmita,
    criar,
    publicar,
    encerrar,
  };

  return (
    <MarmitaContext.Provider value={contexto}>
      {children}
    </MarmitaContext.Provider>
  );
}
