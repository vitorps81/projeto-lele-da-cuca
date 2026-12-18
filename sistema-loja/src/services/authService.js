import api from "./api";

export const authService = {
  login(email, senha) {
    return api("/api/auth/admin/login", {
      method: "POST",
      body: { email, senha },
    });
  },

  sessao() {
    return api("/api/auth/sessao");
  },

  logout() {
    return api("/api/auth/logout", {
      method: "POST",
    });
  },

  bloquear() {
    return api("/api/auth/sessao/bloquear", {
      method: "POST",
    });
  },

  desbloquear(pin) {
    return api("/api/auth/sessao/desbloquear", {
      method: "POST",
      body: { pin },
    });
  },

  solicitarRecuperacao(email) {
    return api("/api/auth/admin/recuperacao/solicitar", {
      method: "POST",
      body: { email },
    });
  },

  confirmarRecuperacao(email, codigo, novaSenha) {
    return api("/api/auth/admin/recuperacao/confirmar", {
      method: "POST",
      body: { email, codigo, novaSenha },
    });
  },
};

export default authService;
