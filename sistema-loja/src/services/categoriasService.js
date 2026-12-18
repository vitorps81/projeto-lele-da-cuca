import api from "./api";

export const categoriasService = {
  listar(somenteAtivas = false) {
    return api(
      `/api/admin/categorias?somenteAtivas=${somenteAtivas}`
    );
  },

  obter(id) {
    return api(`/api/admin/categorias/${id}`);
  },

  criar(dados) {
    return api("/api/admin/categorias", {
      method: "POST",
      body: dados,
    });
  },

  atualizar(id, dados) {
    return api(`/api/admin/categorias/${id}`, {
      method: "PUT",
      body: dados,
    });
  },

  alterarAtivo(id, ativo) {
    return api(
      `/api/admin/categorias/${id}/ativo?ativo=${ativo}`,
      {
        method: "PATCH",
      }
    );
  },

  reordenar(ids) {
    return api("/api/admin/categorias/ordem", {
      method: "PUT",
      body: { ids },
    });
  },
};

export default categoriasService;
