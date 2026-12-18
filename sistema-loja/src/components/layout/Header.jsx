import { useState } from "react";
import { useTheme } from "../../hooks/useTheme.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "./Header.css";

function Header() {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const [saindo, setSaindo] = useState(false);

  const temaEscuro = theme === "dark";
  const descricaoTema = temaEscuro
    ? "Ativar tema claro"
    : "Ativar tema escuro";

  async function sair() {
    setSaindo(true);

    try {
      await logout();
    } catch (erro) {
      window.alert(erro.message || "Não foi possível sair.");
    } finally {
      setSaindo(false);
    }
  }

  return (
    <header className="main-header">
      <div className="header-identidade">
        <h2>Lelé Conecta</h2>
        <span>Sistema da Loja</span>
      </div>

      <div className="header-acoes">
        <span className="header-area">Área Administrativa</span>

        <button
          type="button"
          className="header-theme-button"
          onClick={toggleTheme}
          aria-label={descricaoTema}
          title={descricaoTema}
        >
          {temaEscuro ? "☀️" : "🌙"}
        </button>

        <button
          type="button"
          className="header-theme-button"
          onClick={sair}
          disabled={saindo}
          aria-label="Sair do sistema"
          title="Sair do sistema"
        >
          ⏻
        </button>
      </div>
    </header>
  );
}

export default Header;
