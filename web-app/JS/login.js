"use strict";

/**
 * Conta do cliente no Web Site App.
 * Login, cadastro, verificação de e-mail, recuperação de senha, perfil e últimos pedidos.
 * A sessão é um cookie HttpOnly emitido pela API: nenhuma senha ou token fica no navegador.
 */
import { inicializarTema } from "./tema.js";
import { inicializarIdiomas, traduzir } from "./IDIOMAS/i18n.js";
import { api } from "./api.js";

const $ = (id) => document.getElementById(id);

const paineis = {
  entrar: $("painelEntrar"),
  cadastro: $("painelCadastro"),
  codigo: $("painelCodigo"),
  conta: $("painelConta"),
};

// "verificacao" (após o cadastro) ou "recuperacao" (esqueci a senha)
let modoCodigo = "verificacao";

const formatarMoeda = (valor) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);

function mensagem(texto, tipo = "aberta") {
  const caixa = $("contaMensagem");
  caixa.hidden = !texto;
  caixa.className = `pedido-situacao-loja pedido-situacao-${tipo}`;
  caixa.textContent = texto || "";
}

function mostrar(...visiveis) {
  Object.entries(paineis).forEach(([nome, painel]) => {
    painel.hidden = !visiveis.includes(nome);
  });
}

async function executar(botao, acao) {
  botao.disabled = true;
  try {
    await acao();
  } catch (erro) {
    mensagem(erro.message, "erro");
  } finally {
    botao.disabled = false;
  }
}

function abrirCodigo(modo, email) {
  modoCodigo = modo;
  $("codigoEmail").value = email || "";
  $("codigoValor").value = "";
  $("campoNovaSenha").hidden = modo !== "recuperacao";
  $("codigoNovaSenha").required = modo === "recuperacao";
  mostrar("codigo", "entrar");
}

async function carregarConta() {
  const sessao = await api("/api/auth/sessao").catch(() => null);

  if (!sessao?.autenticado || sessao.tipo !== "CLIENTE") {
    mostrar("entrar", "cadastro");
    return;
  }

  const perfil = await api("/api/cliente/perfil");
  $("contaNome").textContent = perfil.nome;
  $("perfilNome").value = perfil.nome;
  $("perfilTelefone").value = perfil.telefone || "";

  const pedidos = await api("/api/cliente/pedidos?size=5").catch(() => null);
  const lista = $("contaPedidos");
  const conteudo = pedidos?.conteudo ?? [];
  lista.replaceChildren(
    ...(conteudo.length
      ? conteudo.map((p) => {
          const item = document.createElement("p");
          item.className = "acompanhamento-detalhes";
          const data = new Date(p.criadoEm).toLocaleDateString("pt-BR");
          item.textContent = `${p.codigo} · ${data} · ${p.status} · ${formatarMoeda(Number(p.valorTotal))}`;
          return item;
        })
      : [Object.assign(document.createElement("p"), { textContent: traduzir("contaSemPedidos") })]),
  );

  mostrar("conta");
}

function configurarEventos() {
  $("formEntrar").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!evento.target.reportValidity()) return;
    executar(evento.submitter, async () => {
      try {
        await api("/api/auth/cliente/login", {
          method: "POST",
          body: { email: $("loginEmail").value.trim(), senha: $("loginSenha").value },
        });
      } finally {
        $("loginSenha").value = "";
      }
      mensagem(traduzir("contaBemVindo"));
      await carregarConta();
    });
  });

  $("formCadastro").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!evento.target.reportValidity()) return;
    executar(evento.submitter, async () => {
      const email = $("cadastroEmail").value.trim();
      try {
        const resposta = await api("/api/auth/cliente/cadastro", {
          method: "POST",
          body: {
            nome: $("cadastroNome").value.trim(),
            email,
            senha: $("cadastroSenha").value,
            telefone: $("cadastroTelefone").value.replace(/\D/g, "") || null,
          },
        });
        mensagem(resposta?.mensagem || traduzir("contaCodigoEnviado"));
      } finally {
        $("cadastroSenha").value = "";
      }
      abrirCodigo("verificacao", email);
    });
  });

  $("abrirRecuperacao").addEventListener("click", (evento) => {
    const email = $("loginEmail").value.trim();
    if (!email) {
      mensagem(traduzir("contaInformeEmail"), "erro");
      $("loginEmail").focus();
      return;
    }
    executar(evento.currentTarget, async () => {
      const resposta = await api("/api/auth/cliente/recuperacao/solicitar", {
        method: "POST",
        body: { email },
      });
      mensagem(resposta?.mensagem || traduzir("contaCodigoEnviado"));
      abrirCodigo("recuperacao", email);
    });
  });

  $("reenviarCodigo").addEventListener("click", (evento) => {
    const email = $("codigoEmail").value.trim();
    if (!email) return;
    executar(evento.currentTarget, async () => {
      const rota =
        modoCodigo === "recuperacao"
          ? "/api/auth/cliente/recuperacao/solicitar"
          : "/api/auth/cliente/reenviar-verificacao";
      const resposta = await api(rota, { method: "POST", body: { email } });
      mensagem(resposta?.mensagem || traduzir("contaCodigoEnviado"));
    });
  });

  $("formCodigo").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!evento.target.reportValidity()) return;
    executar(evento.submitter, async () => {
      const email = $("codigoEmail").value.trim();
      const codigo = $("codigoValor").value.trim();
      let resposta;
      try {
        resposta =
          modoCodigo === "recuperacao"
            ? await api("/api/auth/cliente/recuperacao/confirmar", {
                method: "POST",
                body: { email, codigo, novaSenha: $("codigoNovaSenha").value },
              })
            : await api("/api/auth/cliente/verificar-email", {
                method: "POST",
                body: { email, codigo },
              });
      } finally {
        $("codigoNovaSenha").value = "";
      }
      mensagem(resposta?.mensagem || traduzir("contaCodigoConfirmado"));
      $("loginEmail").value = email;
      mostrar("entrar", "cadastro");
    });
  });

  $("formPerfil").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!evento.target.reportValidity()) return;
    executar(evento.submitter, async () => {
      const perfil = await api("/api/cliente/perfil", {
        method: "PUT",
        body: {
          nome: $("perfilNome").value.trim(),
          telefone: $("perfilTelefone").value.replace(/\D/g, "") || null,
        },
      });
      $("contaNome").textContent = perfil.nome;
      mensagem(traduzir("contaDadosSalvos"));
    });
  });

  $("sairConta").addEventListener("click", (evento) => {
    executar(evento.currentTarget, async () => {
      await api("/api/auth/logout", { method: "POST" });
      mensagem(traduzir("contaSaiu"));
      mostrar("entrar", "cadastro");
    });
  });
}

function iniciar() {
  inicializarTema();
  inicializarIdiomas();
  configurarEventos();
  carregarConta().catch((erro) => {
    mensagem(erro.message, "erro");
    mostrar("entrar", "cadastro");
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciar, { once: true });
} else {
  iniciar();
}
