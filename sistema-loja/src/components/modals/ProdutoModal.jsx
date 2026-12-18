import { useEffect, useRef, useState } from "react";
import ConfirmacaoModal from "./ConfirmacaoModal.jsx";
import "./ProdutoModal.css";

/* ==========================================================
   01. CONFIGURAÇÕES E FUNÇÕES AUXILIARES
========================================================== */

const TIPOS_IMAGEM_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024;

const obterDadosIniciais = (produto) => ({
  nome: produto?.nome ?? "",
  descricao: produto?.descricao ?? "",
  categoria: produto?.categoria ?? "",
  preco: produto ? String(produto.preco) : "",
  disponivel: produto?.disponivel ?? true,
  periodoVenda: produto?.periodoVenda ?? "AMBOS",
  participaPromocaoMarmita: produto?.participaPromocaoMarmita ?? false,
  imagemUrl:
    produto?.imagem && !String(produto.imagem).startsWith("data:")
      ? produto.imagem
      : "",
});

/* ==========================================================
   02. COMPONENTE PRINCIPAL
========================================================== */

function ProdutoModal({
  aberto,
  aoFechar,
  aoSalvar,
  produtoEdicao = null,
  categoriasProdutos = [],
}) {
  if (!aberto) {
    return null;
  }
  return (
    <FormularioProduto
      key={produtoEdicao?.id ?? "novo-produto"}
      aoFechar={aoFechar}
      aoSalvar={aoSalvar}
      produtoEdicao={produtoEdicao}
      categoriasProdutos={categoriasProdutos}
    />
  );
}

/* ==========================================================
   03. FORMULÁRIO DE PRODUTO
========================================================== */

function FormularioProduto({
  aoFechar,
  aoSalvar,
  produtoEdicao,
  categoriasProdutos,
}) {
  /* --------------------------------------------------------
     03.1. MODO DE OPERAÇÃO
  -------------------------------------------------------- */

  const modoEdicao = produtoEdicao !== null;

  /* --------------------------------------------------------
     03.2. REFERÊNCIAS
  -------------------------------------------------------- */

  const modalRef = useRef(null);
  const imagemInputRef = useRef(null);

  /* --------------------------------------------------------
     03.3. DADOS ORIGINAIS
  -------------------------------------------------------- */

  const [dadosOriginais] = useState(() => {
    const dados = obterDadosIniciais(produtoEdicao);
    return {
      ...dados,
      categoria: categoriasProdutos.some(
        (item) => item.id === String(dados.categoria),
      )
        ? String(dados.categoria)
        : "",
    };
  });

  /* --------------------------------------------------------
     03.4. ESTADOS DO FORMULÁRIO
  -------------------------------------------------------- */

  const [nome, setNome] = useState(dadosOriginais.nome);
  const [descricao, setDescricao] = useState(dadosOriginais.descricao);
  const [categoria, setCategoria] = useState(dadosOriginais.categoria);
  const [preco, setPreco] = useState(dadosOriginais.preco);
  const [disponivel, setDisponivel] = useState(dadosOriginais.disponivel);
  const [periodoVenda, setPeriodoVenda] = useState(dadosOriginais.periodoVenda);
  const [participaPromocaoMarmita, setParticipaPromocaoMarmita] = useState(
    dadosOriginais.participaPromocaoMarmita,
  );
  const [imagemUrl, setImagemUrl] = useState(dadosOriginais.imagemUrl);

  /* --------------------------------------------------------
     03.5. ESTADOS DA IMAGEM
  -------------------------------------------------------- */

  const [imagemArquivo, setImagemArquivo] = useState(null);
  const [imagemPreview, setImagemPreview] = useState(
    produtoEdicao?.imagem ?? null,
  );
  const [imagemRemovida, setImagemRemovida] = useState(false);

  /* --------------------------------------------------------
     03.6. VALIDAÇÃO E CONFIRMAÇÃO
  -------------------------------------------------------- */

  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);

  /* ==========================================================
     04. IDENTIFICAR ALTERAÇÕES NÃO SALVAS
  ========================================================== */

  const possuiAlteracoes =
    nome !== dadosOriginais.nome ||
    descricao !== dadosOriginais.descricao ||
    categoria !== dadosOriginais.categoria ||
    preco !== dadosOriginais.preco ||
    disponivel !== dadosOriginais.disponivel ||
    periodoVenda !== dadosOriginais.periodoVenda ||
    participaPromocaoMarmita !== dadosOriginais.participaPromocaoMarmita ||
    imagemUrl !== dadosOriginais.imagemUrl ||
    imagemArquivo !== null ||
    imagemRemovida;

  /* ==========================================================
     05. GERENCIAMENTO DA IMAGEM
  ========================================================== */

  const selecionarImagem = (event) => {
    const arquivo = event.target.files?.[0];
    if (!arquivo) {
      return;
    }

    /* --------------------------------------------------------
       05.1. VALIDAR FORMATO
    -------------------------------------------------------- */

    if (!TIPOS_IMAGEM_PERMITIDOS.includes(arquivo.type)) {
      setErro("Selecione uma imagem JPG, PNG ou WebP.");
      event.target.value = "";
      return;
    }

    /* --------------------------------------------------------
       05.2. VALIDAR TAMANHO
    -------------------------------------------------------- */

    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
      setErro("A imagem deve ter no máximo 5 MB.");
      event.target.value = "";
      return;
    }

    /* --------------------------------------------------------
       05.3. ARMAZENAR IMAGEM SELECIONADA
    -------------------------------------------------------- */

    const novaPreview = URL.createObjectURL(arquivo);
    setImagemArquivo(arquivo);
    setImagemPreview(novaPreview);
    setImagemRemovida(false);
    setErro("");
  };

  /* --------------------------------------------------------
     05.4. ABRIR SELETOR DE ARQUIVOS
  -------------------------------------------------------- */

  const abrirSeletorImagem = () => {
    if (confirmacaoAberta || salvando) {
      return;
    }
    imagemInputRef.current?.click();
  };

  /* --------------------------------------------------------
     05.5. REMOVER IMAGEM SELECIONADA
  -------------------------------------------------------- */

  const removerImagem = () => {
    if (confirmacaoAberta || salvando) {
      return;
    }
    setImagemArquivo(null);
    setImagemPreview(null);
    setImagemRemovida(Boolean(produtoEdicao?.imagem));
    setErro("");
    if (imagemInputRef.current) {
      imagemInputRef.current.value = "";
    }
  };

  /* --------------------------------------------------------
     05.6. LIBERAR ENDEREÇOS TEMPORÁRIOS
  -------------------------------------------------------- */

  useEffect(() => {
    if (
      !imagemArquivo ||
      !imagemPreview ||
      !imagemPreview.startsWith("blob:")
    ) {
      return;
    }
    const enderecoTemporario = imagemPreview;
    return () => {
      URL.revokeObjectURL(enderecoTemporario);
    };
  }, [imagemArquivo, imagemPreview]);

  /* ==========================================================
     06. FECHAMENTO DO MODAL
  ========================================================== */

  const solicitarFechamento = () => {
    if (confirmacaoAberta || salvando) {
      return;
    }
    if (possuiAlteracoes) {
      setConfirmacaoAberta(true);
      return;
    }
    aoFechar();
  };
  const cancelarDescarte = () => {
    setConfirmacaoAberta(false);
  };
  const confirmarDescarte = () => {
    setConfirmacaoAberta(false);
    aoFechar();
  };

  /* ==========================================================
     07. CONTROLE DA TECLA ESC
  ========================================================== */

  useEffect(() => {
    if (confirmacaoAberta || salvando) {
      return;
    }

    const fecharComEsc = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) {
        return;
      }

      event.preventDefault();

      if (possuiAlteracoes) {
        setConfirmacaoAberta(true);
        return;
      }

      aoFechar();
    };

    document.addEventListener("keydown", fecharComEsc);

    return () => {
      document.removeEventListener("keydown", fecharComEsc);
    };
  }, [confirmacaoAberta, possuiAlteracoes, aoFechar, salvando]);

  /* ==========================================================
     08. MANTER FOCO DENTRO DO MODAL
  ========================================================== */

  useEffect(() => {
    const elementoAnterior = document.activeElement;
    const overflowAnterior = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    modalRef.current
      ?.querySelector("#produto-nome")
      ?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = overflowAnterior;

      if (elementoAnterior?.isConnected) {
        elementoAnterior.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    if (confirmacaoAberta) {
      return;
    }

    const controlarTab = (event) => {
      if (event.key !== "Tab" || event.defaultPrevented) {
        return;
      }

      const modal = modalRef.current;

      if (!modal) {
        return;
      }

      const elementos = Array.from(
        modal.querySelectorAll(
          'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]',
        ),
      ).filter(
        (elemento) =>
          !elemento.matches(":disabled") &&
          elemento.tabIndex >= 0 &&
          elemento.getClientRects().length > 0 &&
          getComputedStyle(elemento).visibility === "visible" &&
          !elemento.closest("[inert]"),
      );

      if (elementos.length === 0) {
        event.preventDefault();
        modal.focus({ preventScroll: true });
        return;
      }

      const primeiro = elementos[0];
      const ultimo = elementos[elementos.length - 1];
      const atual = document.activeElement;

      if (event.shiftKey) {
        if (atual === primeiro || !elementos.includes(atual)) {
          event.preventDefault();
          ultimo.focus();
        }
      } else if (atual === ultimo || !elementos.includes(atual)) {
        event.preventDefault();
        primeiro.focus();
      }
    };

    document.addEventListener("keydown", controlarTab);

    return () => {
      document.removeEventListener("keydown", controlarTab);
    };
  }, [confirmacaoAberta]);

  /* ==========================================================
     09. SALVAR PRODUTO
  ========================================================== */

  const salvarProduto = async (event) => {
    event.preventDefault();
    if (salvando) return;
    setErro("");
    const precoNumerico = Number(preco);
    if (!nome.trim()) {
      setErro("Informe o nome do produto.");
      return;
    }
    if (!categoriasProdutos.some((item) => item.id === categoria)) {
      setErro("Selecione uma categoria válida.");
      return;
    }
    if (
      preco.trim() === "" ||
      !Number.isFinite(precoNumerico) ||
      precoNumerico <= 0
    ) {
      setErro("Informe um preço válido.");
      return;
    }
    try {
      /*
        A API guarda apenas o endereço (URL) da imagem, com até 500 caracteres.
        O envio de arquivos depende da decisão sobre armazenamento (pendente no plano).
      */
      if (imagemArquivo) {
        setErro(
          "O envio de arquivos de imagem ainda não está disponível. Informe o endereço (URL) da imagem.",
        );
        return;
      }
      const urlLimpa = imagemUrl.trim();
      if (urlLimpa.length > 500) {
        setErro("O endereço da imagem deve ter no máximo 500 caracteres.");
        return;
      }
      const imagemFinal = imagemRemovida && !urlLimpa ? null : urlLimpa || null;
      setSalvando(true);
      const produtoAtualizado = {
        id: modoEdicao ? produtoEdicao.id : crypto.randomUUID(),
        nome: nome.trim(),
        descricao: descricao.trim(),
        categoria,
        preco: precoNumerico,
        imagem: imagemFinal,
        disponivel,
        ativo: produtoEdicao?.ativo ?? true,
        periodoVenda,
        participaPromocaoMarmita,
        imagemUrl: imagemFinal,
      };
      /* Cardapio.jsx já salva o objeto inteiro no estado produtos. */
      const resultado = await aoSalvar(produtoAtualizado);
      if (resultado?.erro) {
        setErro(resultado.erro);
      }
    } catch (erro) {
      console.error("Erro ao salvar produto:", erro);
      setErro("Não foi possível salvar o produto. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  /* ==========================================================
     10. INTERFACE DO MODAL
  ========================================================== */

  return (
    <>
      <div
        className="produto-modal-overlay"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            solicitarFechamento();
          }
        }}
      >
        <div
          ref={modalRef}
          className="produto-modal"
          role="dialog"
          aria-modal={!confirmacaoAberta}
          aria-labelledby="produto-modal-titulo"
          tabIndex={-1}
        >
          {/* ==================================================
              10.1. CABEÇALHO
          ================================================== */}
          <header className="produto-modal-cabecalho">
            <h2 id="produto-modal-titulo">
              {modoEdicao ? "Editar Produto" : "Cadastrar Produto"}
            </h2>
            <button
              type="button"
              onClick={solicitarFechamento}
              aria-label="Fechar modal"
              disabled={confirmacaoAberta || salvando}
            >
              ×
            </button>
          </header>
          {/* ==================================================
              10.2. FORMULÁRIO
          ================================================== */}
          <form onSubmit={salvarProduto}>
            {/* ----------------------------------------------
                NOME
            ---------------------------------------------- */}
            <div className="produto-modal-campo">
              <label htmlFor="produto-nome">Nome do produto</label>
              <input
                id="produto-nome"
                type="text"
                value={nome}
                onChange={(event) => {
                  setNome(event.target.value);
                  setErro("");
                }}
                placeholder="Digite o nome do produto"
                required
                disabled={confirmacaoAberta || salvando}
              />
            </div>
            {/* ----------------------------------------------
                DESCRIÇÃO
            ---------------------------------------------- */}
            <div className="produto-modal-campo">
              <label htmlFor="produto-descricao">Descrição</label>
              <textarea
                id="produto-descricao"
                value={descricao}
                onChange={(event) => {
                  setDescricao(event.target.value);
                  setErro("");
                }}
                placeholder="Descreva o produto"
                rows={3}
                disabled={confirmacaoAberta || salvando}
              />
            </div>
            {/* ==================================================
                10.3. IMAGEM DO PRODUTO
            ================================================== */}
            <section
              className="produto-modal-imagem"
              aria-labelledby="produto-imagem-titulo"
            >
              <div className="produto-modal-imagem-cabecalho">
                <h3 id="produto-imagem-titulo">Adicionar uma foto</h3>
                <p>
                  Adicione uma imagem para identificar o produto e apresentá-lo
                  aos clientes.
                </p>
              </div>
              <div className="produto-modal-imagem-conteudo">
                {/* ------------------------------------------
                    CAIXA DA IMAGEM
                ------------------------------------------ */}
                <button
                  type="button"
                  className={
                    imagemPreview
                      ? "produto-modal-imagem-caixa tem-imagem"
                      : "produto-modal-imagem-caixa"
                  }
                  onClick={abrirSeletorImagem}
                  disabled={confirmacaoAberta || salvando}
                  aria-label={
                    imagemPreview
                      ? "Trocar imagem do produto"
                      : "Adicionar imagem do produto"
                  }
                >
                  {imagemPreview ? (
                    <img
                      src={imagemPreview}
                      alt={`Pré-visualização de ${nome || "produto"}`}
                    />
                  ) : (
                    <span className="produto-modal-imagem-vazia">
                      <svg
                        width="38"
                        height="38"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                      <span>Adicionar imagem</span>
                    </span>
                  )}
                </button>
                {/* ------------------------------------------
                    INFORMAÇÕES E BOTÕES
                ------------------------------------------ */}
                <div className="produto-modal-imagem-detalhes">
                  <p className="produto-modal-imagem-requisitos">
                    Requisitos: JPG, JPEG, PNG ou WebP. Tamanho máximo de 5 MB.
                  </p>
                  {imagemArquivo && (
                    <p className="produto-modal-imagem-arquivo">
                      {imagemArquivo.name}
                    </p>
                  )}
                  <div className="produto-modal-imagem-acoes">
                    <button
                      type="button"
                      className="produto-modal-imagem-enviar"
                      onClick={abrirSeletorImagem}
                      disabled={confirmacaoAberta || salvando}
                    >
                      {imagemPreview ? "Trocar imagem" : "Enviar imagem"}
                    </button>
                    <button
                      type="button"
                      className="produto-modal-imagem-remover"
                      onClick={removerImagem}
                      disabled={!imagemPreview || confirmacaoAberta || salvando}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
              {/* --------------------------------------------
                  INPUT OCULTO
              -------------------------------------------- */}
              <input
                ref={imagemInputRef}
                id="produto-imagem"
                className="produto-modal-imagem-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={selecionarImagem}
                disabled={confirmacaoAberta || salvando}
                tabIndex={-1}
                aria-label="Selecionar arquivo de imagem"
              />
            </section>
            {/* ----------------------------------------------
                CATEGORIA
            ---------------------------------------------- */}
            <div className="produto-modal-campo">
              <label htmlFor="produto-categoria">Categoria</label>
              <select
                id="produto-categoria"
                value={categoria}
                onChange={(event) => {
                  setCategoria(event.target.value);
                  setErro("");
                }}
                required
                disabled={confirmacaoAberta || salvando}
              >
                <option value="">Selecione uma categoria</option>
                {categoriasProdutos.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </div>
            {/* ----------------------------------------------
                PREÇO
            ---------------------------------------------- */}
            <div className="produto-modal-campo">
              <label htmlFor="produto-preco">Preço (R$)</label>
              <input
                id="produto-preco"
                type="number"
                min="0"
                step="0.01"
                value={preco}
                onChange={(event) => {
                  setPreco(event.target.value);
                  setErro("");
                }}
                placeholder="0,00"
                required
                disabled={confirmacaoAberta || salvando}
              />
            </div>
            {/* ----------------------------------------------
                PERÍODO DE VENDA E PROMOÇÃO
            ---------------------------------------------- */}
            <div className="produto-modal-campo">
              <label htmlFor="produto-periodo">Período de venda</label>
              <select
                id="produto-periodo"
                value={periodoVenda}
                onChange={(event) => {
                  setPeriodoVenda(event.target.value);
                  setErro("");
                }}
                disabled={confirmacaoAberta || salvando}
              >
                <option value="ALMOCO">Almoço</option>
                <option value="JANTAR">Jantar</option>
                <option value="AMBOS">Almoço e jantar</option>
              </select>
            </div>
            <div className="produto-modal-campo">
              <label htmlFor="produto-imagem-url">Endereço da imagem (URL)</label>
              <input
                id="produto-imagem-url"
                type="url"
                maxLength={500}
                value={imagemUrl}
                onChange={(event) => {
                  setImagemUrl(event.target.value);
                  setImagemPreview(event.target.value.trim() || null);
                  setImagemArquivo(null);
                  setErro("");
                }}
                placeholder="https://..."
                disabled={confirmacaoAberta || salvando}
              />
            </div>
            <label className="produto-modal-disponibilidade">
              <input
                type="checkbox"
                checked={participaPromocaoMarmita}
                onChange={(event) => {
                  setParticipaPromocaoMarmita(event.target.checked);
                  setErro("");
                }}
                disabled={confirmacaoAberta || salvando}
              />
              Participa da promoção da Marmita do Dia
            </label>
            {/* ----------------------------------------------
                DISPONIBILIDADE
            ---------------------------------------------- */}
            <label className="produto-modal-disponibilidade">
              <input
                type="checkbox"
                checked={disponivel}
                onChange={(event) => {
                  setDisponivel(event.target.checked);
                  setErro("");
                }}
                disabled={confirmacaoAberta || salvando}
              />
              Produto disponível para venda
            </label>
            {/* ----------------------------------------------
                ERROS
            ---------------------------------------------- */}
            {erro && (
              <p className="produto-modal-erro" role="alert">
                {erro}
              </p>
            )}
            {/* ----------------------------------------------
                AÇÕES DO FORMULÁRIO
            ---------------------------------------------- */}
            <footer className="produto-modal-acoes">
              <button
                type="button"
                onClick={solicitarFechamento}
                disabled={confirmacaoAberta || salvando}
              >
                Cancelar
              </button>
              <button type="submit" disabled={confirmacaoAberta || salvando}>
                {salvando
                  ? "Salvando..."
                  : modoEdicao
                    ? "Salvar Alterações"
                    : "Cadastrar Produto"}
              </button>
            </footer>
          </form>
        </div>
      </div>
      {/* ======================================================
          11. CONFIRMAÇÃO DE DESCARTE
      ====================================================== */}
      <ConfirmacaoModal
        aberto={confirmacaoAberta}
        titulo="Descartar alterações?"
        mensagem="Você realizou alterações no formulário que ainda não foram salvas. Deseja descartá-las?"
        textoCancelar="Continuar editando"
        textoConfirmar="Descartar alterações"
        aoCancelar={cancelarDescarte}
        aoConfirmar={confirmarDescarte}
      />
    </>
  );
}
export default ProdutoModal;
