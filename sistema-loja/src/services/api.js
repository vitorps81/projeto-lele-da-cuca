export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(mensagem, status, dados) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.dados = dados;
  }
}

async function requisicao(rota, opcoes = {}) {
  const resposta = await fetch(`${API_URL}${rota}`, {
    ...opcoes,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...opcoes.headers,
    },
  });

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
    if (resposta.status === 401) {
      window.dispatchEvent(new Event("auth:expirada"));
    }

    throw new ApiError(
      dados?.mensagem ||
        dados?.message ||
        dados?.detail ||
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

  if (body != null && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  return requisicao(rota, {
    ...opcoes,
    method: metodo,
    headers,
    body,
  });
}

export default api;
