import { NavLink } from "react-router-dom";
import "./Sidebar.css";

/* 01. Itens do menu */

const itensMenu = [
  {
    id: "dashboard",
    icone: "▦",
    nome: "Dashboard",
    rota: "/dashboard",
    disponivel: true,
  },
  {
    id: "pedidos",
    icone: "▤",
    nome: "Pedidos",
    rota: "/pedidos",
    disponivel: true,
  },
  {
    id: "cardapio",
    icone: "☷",
    nome: "Cardápio",
    rota: "/cardapio",
    disponivel: true,
  },
  {
    id: "marmita",
    icone: "▣",
    nome: "Marmita do Dia",
    rota: "/marmita",
    disponivel: true,
  },
  {
    id: "canais",
    icone: "◈",
    nome: "Canais de Venda",
    rota: "/canais",
    disponivel: true,
  },
  {
    id: "clientes",
    icone: "♙",
    nome: "Clientes",
    rota: "/clientes",
    disponivel: true,
  },
  {
    id: "horarios",
    icone: "◷",
    nome: "Horários",
    rota: "/horarios",
    disponivel: true,
  },
  {
    id: "historico",
    icone: "↺",
    nome: "Histórico",
    rota: "/historico",
    disponivel: true,
  },
  {
    id: "relatorios",
    icone: "▥",
    nome: "Relatórios",
    rota: "/relatorios",
    disponivel: true,
  },
  {
    id: "configuracoes",
    icone: "⚙",
    nome: "Configurações",
    rota: "/configuracoes",
    disponivel: true,
  },
];

/* 02. Componente principal */

function Sidebar() {
  return (
    <aside className="main-sidebar">
      <div className="sidebar-titulo">
        <h3>Menu Principal</h3>
      </div>

      <nav className="sidebar-nav" aria-label="Menu principal">
        {itensMenu.map((item) => {
          const conteudo = (
            <>
              <span className="sidebar-icone" aria-hidden="true">
                {item.icone}
              </span>

              <span className="sidebar-texto">
                {item.nome}
              </span>
            </>
          );

          if (!item.disponivel) {
            return (
              <div
                key={item.id}
                className="sidebar-item sidebar-item-indisponivel"
                aria-disabled="true"
                title="Página em desenvolvimento"
              >
                {conteudo}
              </div>
            );
          }

          return (
            <NavLink
              key={item.id}
              to={item.rota}
              end={item.id !== "canais"}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? "ativo" : ""}`
              }
            >
              {conteudo}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-rodape">
        <span>Lelé Conecta</span>
        <small>Sistema da Loja • 2026</small>
      </div>
    </aside>
  );
}

export default Sidebar;