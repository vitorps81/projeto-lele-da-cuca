import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";

import AuthProvider from "./contexts/AuthContext.jsx";
import CategoriasProvider from "./contexts/CategoriasProvider.jsx";
import ProdutosProvider from "./contexts/ProdutosProvider.jsx";
import MarmitaProvider from "./contexts/MarmitaProvider.jsx";
import PedidosProvider from "./contexts/PedidosProvider.jsx";
import ClientesProvider from "./contexts/ClientesProvider.jsx";
import HorariosProvider from "./contexts/HorariosProvider.jsx";
import ConfiguracoesProvider from "./contexts/ConfiguracoesProvider.jsx";

function App() {
  return (
    <AuthProvider>
      <CategoriasProvider>
      <ProdutosProvider>
        <ConfiguracoesProvider>
          <MarmitaProvider>
            <HorariosProvider>
              <PedidosProvider>
                <ClientesProvider>
                  <BrowserRouter>
                    <AppRoutes />
                  </BrowserRouter>
                </ClientesProvider>
              </PedidosProvider>
            </HorariosProvider>
          </MarmitaProvider>
        </ConfiguracoesProvider>
      </ProdutosProvider>
      </CategoriasProvider>
    </AuthProvider>
  );
}

export default App;
