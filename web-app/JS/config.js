"use strict";

/**
 * Endereço da API do Lelé Conecta usado pelo Web Site App.
 *
 * Em desenvolvimento a API roda em http://localhost:8080.
 * Em produção, defina window.LELE_API_URL antes de carregar os scripts
 * (ex.: <script>window.LELE_API_URL = "https://api.leledacuca.com.br";</script>)
 * ou adicione <meta name="lele-api-url" content="..."> no <head>.
 */
const metaApi = document.querySelector('meta[name="lele-api-url"]');

export const API_URL = String(
    window.LELE_API_URL || metaApi?.content || "http://localhost:8080"
).replace(/\/+$/, "");
