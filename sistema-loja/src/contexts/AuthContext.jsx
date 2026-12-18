import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const autenticado =
    usuario?.autenticado === true &&
    usuario?.tipo === "ADMIN" &&
    !usuario?.bloqueada;

  useEffect(() => {
    let ativo = true;

    function limparSessao() {
      setUsuario(null);
    }

    window.addEventListener("auth:expirada", limparSessao);

    async function verificarSessao() {
      try {
        const sessao = await authService.sessao();

        if (ativo) {
          setUsuario(sessao?.autenticado ? sessao : null);
        }
      } catch {
        if (ativo) setUsuario(null);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    verificarSessao();

    return () => {
      ativo = false;
      window.removeEventListener("auth:expirada", limparSessao);
    };
  }, []);

  async function login(email, senha) {
    const sessao = await authService.login(email, senha);

    if (
      !sessao?.autenticado ||
      sessao.tipo !== "ADMIN" ||
      sessao.bloqueada
    ) {
      throw new Error("Sessão administrativa indisponível.");
    }

    setUsuario(sessao);
    return sessao;
  }

  async function logout() {
    await authService.logout();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado,
        carregando,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("useAuth deve ser utilizado dentro do AuthProvider.");
  }

  return contexto;
}

export default AuthProvider;
