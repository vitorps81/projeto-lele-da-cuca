import { inicializarTema } from "./tema.js";

const botaoTema = document.getElementById("botaoTema");
const temaSalvo = localStorage.getItem("tema");
const botoesIdioma = document.querySelectorAll(".idioma");
const idiomaAtual = document.getElementById("idiomaAtual");
const heroPrato = document.getElementById("heroPrato");
const indicadores = document.querySelectorAll(".indicador");
const botaoVoltarTopo = document.getElementById("voltarTopo");
const footerLogoTopo = document.getElementById("footerLogoTopo");

/* ==========================================================
   LELÉ DA CUCA — JAVASCRIPT DA HOME
   Tema, idiomas, carrosséis, animações e navegação
========================================================== */

import {
    alterarIdioma,
    obterIdiomaAtual,
    inicializarIdiomas
} from "./IDIOMAS/i18n.js";

/* ==========================================================
   2. SELETOR DE IDIOMAS
========================================================== */

function atualizarNomeIdioma(idioma) {
    const nomes = {
        pt: "Português",
        en: "English",
        es: "Español"
    };

    if (idiomaAtual) {
        idiomaAtual.textContent = nomes[idioma] || "Português";
    }
}

inicializarIdiomas();
atualizarNomeIdioma(obterIdiomaAtual());

botoesIdioma.forEach((botao) => {
    botao.addEventListener("click", () => {
        const idioma = botao.dataset.idioma;

        alterarIdioma(idioma);
        atualizarNomeIdioma(obterIdiomaAtual());
    });
});

/* ==========================================================
   3. CARROSSEL DE PRATOS DO HERO
========================================================== */

const pratosHero = [
    "./IMG/Carne_Acebolado_Trans.png",
    "./IMG/Frango_Acebolado_Trans.png",
    "./IMG/Parmegiana_Carne_Trans.png",
    "./IMG/Vegetariano_Acebolado_Trans.png"
];

let pratoAtual = 0;
let intervaloHero;
let tempoTrocaHero;

function trocarPrato(indice) {
    if (!heroPrato || !pratosHero[indice]) return;

    clearTimeout(tempoTrocaHero);

    heroPrato.style.opacity = "0";
    heroPrato.style.transform = "translateY(10px) scale(0.95)";

    tempoTrocaHero = setTimeout(() => {
        heroPrato.src = pratosHero[indice];
        heroPrato.style.opacity = "1";
        heroPrato.style.transform = "translateY(0) scale(1)";
    }, 300);

    indicadores.forEach((indicador) => {
        indicador.classList.remove("ativo");
    });

    if (indicadores[indice]) {
        indicadores[indice].classList.add("ativo");
    }

    pratoAtual = indice;
}

function iniciarCarrosselHero() {
    clearInterval(intervaloHero);

    if (!heroPrato) return;

    intervaloHero = setInterval(() => {
        const proximoPrato = (pratoAtual + 1) % pratosHero.length;
        trocarPrato(proximoPrato);
    }, 5000);
}

indicadores.forEach((indicador, indice) => {
    indicador.addEventListener("click", () => {
        trocarPrato(indice);
        iniciarCarrosselHero();
    });
});

iniciarCarrosselHero();

/* ==========================================================
   4. CARROSSÉIS INFINITOS — ALMOÇO E NOITE
========================================================== */

function criarCarrosselInfinito(idCarrossel, direcao) {
    const track = document.getElementById(idCarrossel);

    if (!track || track.dataset.iniciado === "true") return;

    const itensOriginais = Array.from(track.children);
    if (itensOriginais.length === 0) return;

    track.dataset.iniciado = "true";

    itensOriginais.forEach((item) => {
        const clone = item.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
    });

    let posicao = 0;
    const velocidade = 0.45;

    // Inclui o espaçamento entre o último card e o primeiro clone.
    function obterLarguraGrupo() {
        const estilos = window.getComputedStyle(track);
        const gap = parseFloat(estilos.columnGap) || 0;
        return (track.scrollWidth + gap) / 2;
    }

    function iniciarAnimacao() {
        const metade = obterLarguraGrupo();
        posicao = direcao === "direita" ? -metade : 0;

        function animar() {
            const larguraGrupo = obterLarguraGrupo();

            if (direcao === "direita") {
                posicao += velocidade;
                if (posicao >= 0) posicao = -larguraGrupo;
            } else {
                posicao -= velocidade;
                if (posicao <= -larguraGrupo) posicao = 0;
            }

            track.style.transform = `translate3d(${posicao}px, 0, 0)`;
            requestAnimationFrame(animar);
        }

        animar();
    }

    if (document.readyState === "complete") {
        iniciarAnimacao();
    } else {
        window.addEventListener("load", iniciarAnimacao, { once: true });
    }
}

criarCarrosselInfinito("carrosselAlmoco", "direita");
criarCarrosselInfinito("carrosselNoite", "esquerda");

/* ==========================================================
   5. ANIMAÇÕES DAS SEÇÕES AO ROLAR A PÁGINA
========================================================== */

function observarAnimacao(seletor, threshold = 0.15) {
    const elementos = document.querySelectorAll(seletor);
    if (elementos.length === 0) return;

    // Caso o navegador não ofereça suporte, exibe os elementos.
    if (!("IntersectionObserver" in window)) {
        elementos.forEach((elemento) => elemento.classList.add("aparecer"));
        return;
    }

    const observador = new IntersectionObserver(
        (entradas) => {
            entradas.forEach((entrada) => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("aparecer");
                    observador.unobserve(entrada.target);
                }
            });
        },
        { threshold }
    );

    elementos.forEach((elemento) => observador.observe(elemento));
}

// Sobre a Lelé da Cuca.
observarAnimacao(".animar-esquerda, .animar-direita", 0.18);

// Marmita do Dia.
observarAnimacao(".animar-marmita", 0.15);

// Acompanhamento de Pedidos.
observarAnimacao(".animar-acompanhamento", 0.15);

// Estamos Contratando.
observarAnimacao(
    ".animar-contratando-esquerda, .animar-contratando-direita",
    0.18
);

/* ==========================================================
   6. VOLTAR AO TOPO
========================================================== */

function voltarAoTopo() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

if (botaoVoltarTopo) {
    function atualizarVisibilidadeVoltarTopo() {
        botaoVoltarTopo.classList.toggle("aparecer", window.scrollY > 600);
    }

    window.addEventListener("scroll", atualizarVisibilidadeVoltarTopo);
    atualizarVisibilidadeVoltarTopo();

    botaoVoltarTopo.addEventListener("click", voltarAoTopo);
}

if (footerLogoTopo) {
    footerLogoTopo.addEventListener("click", (event) => {
        event.preventDefault();
        voltarAoTopo();
    });
}

inicializarTema();