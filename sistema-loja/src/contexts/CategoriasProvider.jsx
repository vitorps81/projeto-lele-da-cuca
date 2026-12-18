import { useEffect, useState } from "react";
import CategoriasContext from "./CategoriasContext.js";
import { useAuth } from "./AuthContext.jsx";
import categoriasService from "../services/categoriasService.js";

function CategoriasProvider({ children }) {
  const { autenticado, usuario } = useAuth();

  const [resultado, setResultado] = useState(null);
  const [revisao, setRevisao] = useState(0);

  const resultadoAtual =
    autenticado &&
    resultado?.usuario === usuario &&
    resultado?.revisao === revisao;

  const categorias = resultadoAtual
    ? resultado.categorias
    : [];

  const carregando = autenticado && !resultadoAtual;
  const erro = resultadoAtual ? resultado.erro : "";

  /* Carregamento das categorias */
  useEffect(() => {
    if (!autenticado) return;

    let ativo = true;

    async function carregarCategorias() {
      try {
        const dados = await categoriasService.listar();

        if (!Array.isArray(dados)) {
          throw new Error("Resposta de categorias inválida.");
        }

        if (ativo) {
          setResultado({
            usuario,
            revisao,
            categorias: dados,
            erro: "",
          });
        }
      } catch (erro) {
        if (ativo) {
          setResultado({
            usuario,
            revisao,
            categorias: [],
            erro: erro.message || "Erro ao carregar categorias.",
          });
        }
      }
    }

    carregarCategorias();

    return () => {
      ativo = false;
    };
  }, [autenticado, usuario, revisao]);

  /* Atualização dos dados */
  function recarregarCategorias() {
    setRevisao((anterior) => anterior + 1);
  }

  const contexto = {
    categorias,
    carregando,
    erro,
    recarregarCategorias,
  };

  return (
    <CategoriasContext.Provider value={contexto}>
      {children}
    </CategoriasContext.Provider>
  );
}

export default CategoriasProvider;
