import Header from "../components/layout/Header.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";

import "./MainLayout.css";

function MainLayout({ children }) {
  return (
    <div className="main-layout">

      {/* CABEÇALHO */}
      <Header />

      {/* CONTAINER PRINCIPAL */}
      <div className="main-container">

        {/* MENU LATERAL */}
        <Sidebar />

        {/* CONTEÚDO */}
        <div className="main-content">
          {children}
        </div>

      </div>
    </div>
  );
}

export default MainLayout;
