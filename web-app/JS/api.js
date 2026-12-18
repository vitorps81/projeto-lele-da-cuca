"use strict";

/**
 * Comunicação com a API do Lelé Conecta.
 * - Sessão por cookie HttpOnly (credentials: "include"); nenhum token fica no JavaScript.
 * - Requisições que alteram dados enviam o token CSRF obtido em /api/auth/csrf.
 */
import { API_URL } from "./config.js";

export class ErroApi extends Error {
    constructor(mensagem, status, dados) {
        super(mensagem);
        this.name = "ErroApi";
        this.status = status;
        this.dados = dados;
    }
}

async function requisicao(rota, opcoes = {}) {
    let resposta;

    try {
        resposta = await fetch(`${API_URL}${rota}`, {
            ...opcoes,
            credentials: "include",
            headers: { Accept: "application/json", ...opcoes.headers }
        });
    } catch {
        throw new ErroApi(
            "Não foi possível conectar ao restaurante. Verifique sua internet e tente novamente.",
            0,
            null
        );
    }

    if (resposta.status === 204) {
        return null;
    }

    const texto = await resposta.text();
    let dados = null;

    if (texto) {
        try {
            dados = JSON.parse(texto);
        } catch {
            dados = texto;
        }
    }

    if (!resposta.ok) {
        const campos = dados?.campos
            ? Object.values(dados.campos).join(" ")
            : "";
        throw new ErroApi(
            [dados?.mensagem, campos].filter(Boolean).join(" ") ||
                `Erro na requisição (${resposta.status}).`,
            resposta.status,
            dados
        );
    }

    return dados;
}

export async function api(rota, opcoes = {}) {
    const metodo = (opcoes.method || "GET").toUpperCase();
    const headers = { ...opcoes.headers };

    if (!["GET", "HEAD", "OPTIONS"].includes(metodo)) {
        const csrf = await requisicao("/api/auth/csrf");
        headers[csrf.headerName || "X-XSRF-TOKEN"] = csrf.token;
    }

    let body = opcoes.body;

    if (body != null && typeof body !== "string") {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }

    return requisicao(rota, { ...opcoes, method: metodo, headers, body });
}

export function gerarChaveIdempotencia() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Navegadores antigos: UUID v4 com crypto.getRandomValues
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/* ---------------------------------------------------------------
   Pedidos feitos neste navegador (para acompanhamento).
   Guarda apenas o código e o token de acompanhamento do pedido.
---------------------------------------------------------------- */

const CHAVE_PEDIDOS = "lele_pedidos_acompanhamento_v1";

export function listarPedidosSalvos() {
    try {
        const lista = JSON.parse(localStorage.getItem(CHAVE_PEDIDOS) || "[]");
        return Array.isArray(lista) ? lista : [];
    } catch {
        return [];
    }
}

export function salvarPedidoParaAcompanhar(codigo, token) {
    if (!codigo || !token) return;
    const lista = listarPedidosSalvos().filter((p) => p.codigo !== codigo);
    lista.unshift({ codigo, token, criadoEm: new Date().toISOString() });
    try {
        localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(lista.slice(0, 10)));
    } catch {
        /* armazenamento indisponível: o cliente ainda recebe o código na tela */
    }
}
