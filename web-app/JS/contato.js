/* ==========================================================
   01. IMPORTAÇÕES
========================================================== */

import { inicializarTema } from "./tema.js";
import { inicializarIdiomas } from "./IDIOMAS/i18n.js";


/* ==========================================================
   02. INICIALIZAÇÃO DA PÁGINA
========================================================== */

function iniciarPaginaContato() {
    console.log("Página Contato carregada com sucesso!");

    // Inicializa o modo claro e escuro
    inicializarTema();

    // Inicializa os idiomas PT, EN e ES
    inicializarIdiomas();
}


/* ==========================================================
   03. CARREGAMENTO
========================================================== */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarPaginaContato);
} else {
    iniciarPaginaContato();
}
