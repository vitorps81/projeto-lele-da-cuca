import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

import Login from "../pages/Login/Login.jsx";
import Dashboard from "../pages/Dashboard/Dashboard.jsx";
import Pedidos from "../pages/Pedidos/Pedidos.jsx";
import Cardapio from "../pages/Cardapio/Cardapio.jsx";
import MarmitaDoDia from "../pages/MarmitaDoDia/MarmitaDoDia.jsx";
import Canais from "../pages/Canais/Canais.jsx";
import WebSiteApp from "../pages/Canais/WebSiteApp.jsx";
import IFood from "../pages/Canais/IFood.jsx";
import Food99 from "../pages/Canais/Food99.jsx";
import Clientes from "../pages/Clientes/Clientes.jsx";
import Horarios from "../pages/Horarios/Horarios.jsx";
import Historico from "../pages/Historico/Historico.jsx";
import Configuracoes from "../pages/Configuracoes/Configuracoes.jsx";
import Relatorios from "../pages/Relatorios/Relatorios.jsx";

import MainLayout from "../layouts/MainLayout.jsx";

const rotasInternas = [
  { caminho: "/dashboard", Pagina: Dashboard },
  { caminho: "/pedidos", Pagina: Pedidos },
  { caminho: "/cardapio", Pagina: Cardapio },
  { caminho: "/marmita", Pagina: MarmitaDoDia },
  { caminho: "/canais", Pagina: Canais },
  { caminho: "/canais/website", Pagina: WebSiteApp },
  { caminho: "/canais/ifood", Pagina: IFood },
  { caminho: "/canais/99food", Pagina: Food99 },
  { caminho: "/clientes", Pagina: Clientes },
  { caminho: "/horarios", Pagina: Horarios },
  { caminho: "/historico", Pagina: Historico },
  { caminho: "/configuracoes", Pagina: Configuracoes },
  { caminho: "/relatorios", Pagina: Relatorios },
];

export default function AppRoutes() {
  const { autenticado, carregando } = useAuth();

  if (carregando) {
    return <div role="status">Carregando sistema...</div>;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={autenticado ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={
          autenticado
            ? <Navigate to="/dashboard" replace />
            : <Login />
        }
      />

      {rotasInternas.map(({ caminho, Pagina }) => (
        <Route
          key={caminho}
          path={caminho}
          element={
            autenticado ? (
              <MainLayout>
                <Pagina />
              </MainLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
