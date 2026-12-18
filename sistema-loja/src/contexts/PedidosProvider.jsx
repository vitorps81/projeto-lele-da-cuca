import { useCallback, useEffect, useRef } from "react";
import PedidosContext from "./PedidosContext.js";
import { useAuth } from "./AuthContext.jsx";
import useHorarios from "./useHorarios.js";
import useConfiguracoes from "./useConfiguracoes.js";
import useRecursoApi from "../hooks/useRecursoApi.js";
import { API_URL } from "../services/api.js";
import {
  carregarPedidos,
  criarPedidoLoja,
  editarPedido,
  alterarStatusPedido,
} from "../services/pedidosApi.js";

const PEDIDOS_VAZIOS = { loja: [], website: [], ifood: [], "99food": [] };

/**
 * Pedidos dos últimos 90 dias vindos da API, agrupados por canal.
 * Atualiza em tempo real pelo SSE (/api/admin/pedidos/eventos), com recarga a cada 60 s como garantia.
 */
export default function PedidosProvider({ children }) {
  const { autenticado } = useAuth();
  const { horarios, recarregar: recarregarHorarios } = useHorarios();
  const { configuracoes } = useConfiguracoes();
  const { dados, setDados, carregando, erro, recarregar } = useRecursoApi(
    carregarPedidos,
    autenticado,
    PEDIDOS_VAZIOS,
  );

  const recarregarTudo = useCallback(async () => {
    await Promise.all([
      recarregar().catch(() => {}),
      recarregarHorarios?.().catch(() => {}),
    ]);
  }, [recarregar, recarregarHorarios]);

  // Tempo real: qualquer evento de pedido dispara uma recarga (agrupada em 400 ms).
  const temporizador = useRef(null);
  useEffect(() => {
    if (!autenticado || typeof EventSource === "undefined") return undefined;

    const fonte = new EventSource(`${API_URL}/api/admin/pedidos/eventos`, {
      withCredentials: true,
    });
    const agendar = () => {
      clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => {
        recarregarTudo();
        window.dispatchEvent(new Event("pedidos:atualizados"));
      }, 400);
    };
    fonte.addEventListener("pedido", agendar);

    const intervalo = setInterval(recarregarTudo, 60000);

    return () => {
      fonte.close();
      clearInterval(intervalo);
      clearTimeout(temporizador.current);
    };
  }, [autenticado, recarregarTudo]);

  const contextoOperacao = {
    horarios,
    enderecoLoja: configuracoes.estabelecimento?.endereco ?? {},
  };

  const cadastrarPedido = async (dadosPedido) => {
    try {
      return await criarPedidoLoja(dadosPedido, contextoOperacao);
    } finally {
      await recarregarTudo();
    }
  };

  const salvarPedido = async (original, dadosPedido) => {
    try {
      await editarPedido(original, dadosPedido, contextoOperacao);
    } finally {
      await recarregarTudo();
    }
  };

  const alterarStatus = async (pedido, status, motivo) => {
    try {
      await alterarStatusPedido(pedido, status, motivo);
    } finally {
      await recarregarTudo();
    }
  };

  const contexto = {
    pedidos: dados,
    setPedidos: setDados,
    carregando,
    erro,
    recarregar: recarregarTudo,
    cadastrarPedido,
    salvarPedido,
    alterarStatus,
  };

  return (
    <PedidosContext.Provider value={contexto}>
      {children}
    </PedidosContext.Provider>
  );
}
