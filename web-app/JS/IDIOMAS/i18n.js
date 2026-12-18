"use strict";

import pt from "./pt.js";
import en from "./en.js";
import es from "./es.js";

// 01. CONFIGURAÇÕES

const traducoes = { pt, en, es };

const IDIOMA_PADRAO = "pt";
const CHAVE_IDIOMA = "idioma";

let idiomaAtual = obterIdiomaSalvo();
let eventosConfigurados = false;

// 02. RECUPERAR IDIOMA SALVO

function obterIdiomaSalvo() {
  try {
    const idioma = localStorage.getItem(CHAVE_IDIOMA);

    return Object.hasOwn(traducoes, idioma) ? idioma : IDIOMA_PADRAO;
  } catch {
    return IDIOMA_PADRAO;
  }
}

// 03. TRADUZIR CHAVES

export function traduzir(chave) {
  return traducoes[idiomaAtual]?.[chave] ?? traducoes.pt[chave] ?? chave;
}

// 04. APLICAR TRADUÇÕES

export function aplicarTraducoes() {
  document.documentElement.lang = idiomaAtual === "pt" ? "pt-BR" : idiomaAtual;

  // Tradução dos textos

  document.querySelectorAll("[data-i18n]").forEach((elemento) => {
    const chave = elemento.dataset.i18n;
    const texto = traduzir(chave);

    if (elemento.children.length === 0) {
      elemento.textContent = texto;
    } else {
      // Preserva ícones e elementos internos.

      const nosTexto = [...elemento.childNodes].filter(
        (no) => no.nodeType === Node.TEXT_NODE,
      );

      if (nosTexto.length === 1) {
        nosTexto[0].textContent = texto;
      }
    }
  });

  // Tradução dos atributos

  const atributos = {
    "data-i18n-placeholder": "placeholder",
    "data-i18n-title": "title",
    "data-i18n-aria-label": "aria-label",
    "data-i18n-label": "label",
  };

  Object.entries(atributos).forEach(([atributo, destino]) => {
    document.querySelectorAll(`[${atributo}]`).forEach((elemento) => {
      elemento.setAttribute(destino, traduzir(elemento.getAttribute(atributo)));
    });
  });

  atualizarSeletorIdioma();
}

// 05. ATUALIZAR SELETOR DE IDIOMAS

function atualizarSeletorIdioma() {
  const idiomaAtualElemento = document.getElementById("idiomaAtual");

  const nomes = {
    pt: "PT",
    en: "EN",
    es: "ES",
  };

  if (idiomaAtualElemento) {
    idiomaAtualElemento.textContent = nomes[idiomaAtual];
  }

  document.querySelectorAll(".idioma[data-idioma]").forEach((botao) => {
    const selecionado = botao.dataset.idioma === idiomaAtual;

    botao.classList.toggle("active", selecionado);

    botao.setAttribute("aria-pressed", String(selecionado));
  });
}

// 06. ALTERAR IDIOMA

export function alterarIdioma(novoIdioma) {
  if (!Object.hasOwn(traducoes, novoIdioma)) {
    return;
  }

  idiomaAtual = novoIdioma;

  try {
    localStorage.setItem(CHAVE_IDIOMA, novoIdioma);
  } catch {
    console.warn("Não foi possível salvar o idioma.");
  }

  aplicarTraducoes();

  document.dispatchEvent(
    new CustomEvent("idiomaAlterado", {
      detail: {
        idioma: idiomaAtual,
      },
    }),
  );
}

// 07. OBTER IDIOMA ATUAL

export function obterIdiomaAtual() {
  return idiomaAtual;
}

// 08. CONFIGURAR BOTÕES DE IDIOMA

function configurarBotoesIdioma() {
  if (eventosConfigurados) {
    return;
  }

  eventosConfigurados = true;

  document.addEventListener("click", (evento) => {
    const alvo = evento.target;

    if (!(alvo instanceof Element)) {
      return;
    }

    const botao = alvo.closest(".idioma[data-idioma]");

    if (!botao) {
      return;
    }

    evento.preventDefault();

    const novoIdioma = botao.dataset.idioma;

    alterarIdioma(novoIdioma);
  });
}

// 09. INICIALIZAR SISTEMA

export function inicializarIdiomas() {
  configurarBotoesIdioma();

  aplicarTraducoes();

  console.log("Sistema de idiomas iniciado:", idiomaAtual);
}
