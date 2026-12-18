import api from "./api.js";

/*
  Clientes da API (/api/admin/clientes) no formato do Sistema da Loja.
  O endereço exibido é o principal do cliente (/api/admin/clientes/{id}/enderecos).
  "observacoes" ainda não existe na API (decisão pendente) e não é gravado.
*/

const ENDERECO_VAZIO = {
  cep: "", rua: "", numero: "", bairro: "", complemento: "", referencia: "",
};

const somenteDigitos = (valor) => String(valor ?? "").replace(/\D/g, "");

export function clienteDaApi(cliente, enderecos = []) {
  const principal = enderecos.find((e) => e.principal) ?? enderecos[0] ?? null;
  return {
    id: cliente.id,
    nome: cliente.nome,
    telefone: somenteDigitos(cliente.telefone),
    email: cliente.email ?? "",
    possuiConta: cliente.possuiConta,
    emailVerificado: cliente.emailVerificado,
    ativo: cliente.ativo,
    endereco: principal
      ? {
          idApi: principal.id,
          cep: somenteDigitos(principal.cep),
          rua: principal.logradouro ?? "",
          numero: principal.numero ?? "",
          bairro: principal.bairro ?? "",
          complemento: principal.complemento ?? "",
          referencia: principal.referencia ?? "",
          cidade: principal.cidade ?? "",
          estado: principal.estado ?? "",
        }
      : { ...ENDERECO_VAZIO },
    enderecos,
    observacoes: "",
    dataCadastro: cliente.criadoEm,
  };
}

export async function carregarClientes() {
  const pagina = await api("/api/admin/clientes?size=200&sort=nome,asc");
  const clientes = pagina.conteudo ?? pagina.content ?? [];
  const enderecos = await Promise.all(
    clientes.map((cliente) =>
      api(`/api/admin/clientes/${cliente.id}/enderecos`).catch(() => []),
    ),
  );
  return clientes.map((cliente, indice) => clienteDaApi(cliente, enderecos[indice]));
}

function possuiEndereco(endereco) {
  return Boolean(endereco?.rua && endereco?.numero && endereco?.bairro);
}

/** Cria ou atualiza o cliente e o endereço principal. cidade/estado padrão vêm das configurações da loja. */
export async function salvarClienteApi(dados, original, padraoEndereco) {
  const corpoCliente = {
    nome: dados.nome,
    telefone: dados.telefone || null,
    email: dados.email || null,
  };

  const salvo = original
    ? await api(`/api/admin/clientes/${original.id}`, { method: "PUT", body: corpoCliente })
    : await api("/api/admin/clientes", { method: "POST", body: corpoCliente });

  if (possuiEndereco(dados.endereco)) {
    const cidade = dados.endereco.cidade || original?.endereco?.cidade || padraoEndereco.cidade;
    const estado = dados.endereco.estado || original?.endereco?.estado || padraoEndereco.estado;
    if (!cidade || !estado) {
      throw new Error(
        "Cliente salvo, mas o endereço não: cadastre a cidade e a UF da loja em Configurações > Estabelecimento.",
      );
    }
    const corpoEndereco = {
      identificacao: "Principal",
      cep: dados.endereco.cep || null,
      logradouro: dados.endereco.rua,
      numero: dados.endereco.numero,
      complemento: dados.endereco.complemento || null,
      bairro: dados.endereco.bairro,
      cidade,
      estado: String(estado).toUpperCase(),
      referencia: dados.endereco.referencia || null,
      principal: true,
    };
    const idEndereco = original?.endereco?.idApi;
    await (idEndereco
      ? api(`/api/admin/clientes/${salvo.id}/enderecos/${idEndereco}`, { method: "PUT", body: corpoEndereco })
      : api(`/api/admin/clientes/${salvo.id}/enderecos`, { method: "POST", body: corpoEndereco }));
  }

  return salvo;
}
