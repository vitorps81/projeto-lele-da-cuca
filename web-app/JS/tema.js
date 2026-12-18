/**
 * =========================================================
 * LELÉ DA CUCA - SISTEMA DE TEMA
 * MODO CLARO E ESCURO
 * =========================================================
 */

"use strict";

const CHAVE_TEMA = "tema";

function obterTemaSalvo() {
    try {
        const tema = localStorage.getItem(CHAVE_TEMA);

        return tema === "dark" ? "dark" : "light";
    } catch {
        return "light";
    }
}

function aplicarTema(tema) {
    document.documentElement.setAttribute(
        "data-theme",
        tema
    );

    try {
        localStorage.setItem(CHAVE_TEMA, tema);
    } catch {
        console.warn("Não foi possível salvar o tema.");
    }
}

function alternarTema() {
    const temaAtual =
        document.documentElement.getAttribute("data-theme");

    const novoTema =
        temaAtual === "dark" ? "light" : "dark";

    aplicarTema(novoTema);
}

export function inicializarTema() {
    aplicarTema(obterTemaSalvo());

    const botaoTema = document.getElementById("botaoTema");

    if (botaoTema && !botaoTema.dataset.temaInicializado) {
        botaoTema.dataset.temaInicializado = "true";

        botaoTema.addEventListener("click", alternarTema);
    }
}
