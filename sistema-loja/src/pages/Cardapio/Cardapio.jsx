import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useCategorias from "../../contexts/useCategorias.js";
import useProdutos from "../../contexts/useProdutos.js";
import ProdutoModal from "../../components/modals/ProdutoModal.jsx";
import "./Cardapio.css";

function Cardapio() {
  // Categorias da API
  const {
    categorias,
    carregando: categoriasCarregando,
    erro: erroCategorias,
    recarregarCategorias,
  } = useCategorias();

  const categoriasProdutos = useMemo(
    () =>
      categorias.map((item) => ({
        ...item,
        id: String(item.id),
        chaveLegada: item.nome
          .trim()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/\s+/g, "-"),
      })),
    [categorias],
  );

  const categoriasAtivas = useMemo(
    () => categoriasProdutos.filter((item) => item.ativo),
    [categoriasProdutos],
  );

  const resolverCategoria = useCallback(
    (referencia) => {
      const valor = String(referencia ?? "");

      return categoriasProdutos.find(
        (item) => item.id === valor || item.chaveLegada === valor,
      );
    },
    [categoriasProdutos],
  );

  const nomeCategoria = useCallback(
    (referencia) =>
      resolverCategoria(referencia)?.nome ||
      String(referencia || "Sem categoria"),
    [resolverCategoria],
  );

  // Estados da página
  const [visualizacao, setVisualizacao] = useState("tabela");
  const [pesquisa, setPesquisa] = useState("");
  const [categoria, setCategoria] = useState("todas");
  const [ordenacao, setOrdenacao] = useState("padrao");
  const [filtroDisponibilidade, setFiltroDisponibilidade] = useState("todos");
  const [filtroDestaque, setFiltroDestaque] = useState("todos");
  // Produtos da API (fonte única de verdade)
  const {
    produtos,
    setProdutos,
    carregando: produtosCarregando,
    erro: erroProdutos,
    recarregar: recarregarProdutos,
    salvarProduto: salvarProdutoApi,
    aplicarAcao,
    reordenar,
  } = useProdutos();

  const avisarErro = (falha, padrao) => {
    window.alert(falha?.message || padrao);
  };
  const [visualizarArquivados, setVisualizarArquivados] = useState(false);

  // Organização manual
  const [modoOrganizacao, setModoOrganizacao] = useState(false);
  const [produtoArrastadoId, setProdutoArrastadoId] = useState(null);
  const [produtoDestinoId, setProdutoDestinoId] = useState(null);
  const [produtosPorPagina, setProdutosPorPagina] = useState(10);
  const [paginaAtual, setPaginaAtual] = useState(1);

  // Seleção em massa
  const [produtosSelecionados, setProdutosSelecionados] = useState([]);
  const [acaoEmMassa, setAcaoEmMassa] = useState("");

  // Modais e referências
  const [modalAberto, setModalAberto] = useState(false);
  const [produtoEdicao, setProdutoEdicao] = useState(null);
  const [imagemAmpliada, setImagemAmpliada] = useState(null);
  const elementoAnteriorRef = useRef(null);
  const elementoImagemAnteriorRef = useRef(null);
  const botaoFecharImagemRef = useRef(null);

  // Pesquisa e filtros
  const filtrosAtivos =
    pesquisa.trim() !== "" ||
    categoria !== "todas" ||
    filtroDisponibilidade !== "todos" ||
    filtroDestaque !== "todos" ||
    ordenacao !== "padrao";
  const limparFiltros = () => {
    setPesquisa("");
    setCategoria("todas");
    setFiltroDisponibilidade("todos");
    setFiltroDestaque("todos");
    setOrdenacao("padrao");
    setPaginaAtual(1);
  };
  const alternarArquivados = () => {
    if (modoOrganizacao) return;
    setVisualizarArquivados((anterior) => !anterior);
    setPaginaAtual(1);
    setFiltroDisponibilidade("todos");
  };

  // Cadastro e edição
  const abrirModalCadastro = () => {
    if (modoOrganizacao || !categoriasAtivas.length) return;
    elementoAnteriorRef.current = document.activeElement;
    setProdutoEdicao(null);
    setModalAberto(true);
  };
  const abrirModalEdicao = (produto) => {
    if (modoOrganizacao || !produto.ativo || produto.arquivado === true) return;
    elementoAnteriorRef.current = document.activeElement;
    setProdutoEdicao(produto);
    setModalAberto(true);
  };
  const fecharModalProduto = () => {
    setModalAberto(false);
    setProdutoEdicao(null);
    requestAnimationFrame(() => {
      const elementoAnterior = elementoAnteriorRef.current;
      if (elementoAnterior?.isConnected) elementoAnterior.focus();
      elementoAnteriorRef.current = null;
    });
  };
  const salvarProduto = async (produtoAtualizado) => {
    if (modoOrganizacao) {
      return { erro: "Conclua a organização antes de alterar produtos." };
    }
    const normalizarNome = (nome) =>
      nome
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const produtoExistente = produtos.some(
      (produto) =>
        produto.id !== produtoEdicao?.id &&
        normalizarNome(produto.nome) ===
          normalizarNome(produtoAtualizado.nome) &&
        resolverCategoria(produto.categoria)?.id ===
          produtoAtualizado.categoria,
    );
    if (produtoExistente) {
      return { erro: "Já existe um produto com esse nome nesta categoria." };
    }
    if (produtoEdicao && produtoEdicao.arquivado === true) {
      return { erro: "Este produto não pode ser editado." };
    }
    try {
      await salvarProdutoApi(produtoAtualizado, produtoEdicao);
    } catch (falha) {
      return { erro: falha.message || "Não foi possível salvar o produto." };
    }
    fecharModalProduto();
    return { sucesso: true };
  };

  // Produtos em destaque
  const alternarDestaque = (id) => {
    if (modoOrganizacao || visualizarArquivados) return;
    const produto = produtos.find((item) => item.id === id);
    if (!produto || produto.arquivado === true || !produto.ativo) return;
    aplicarAcao([id], produto.destaque ? "REMOVER_DESTAQUE" : "DESTACAR").catch(
      (falha) => avisarErro(falha, "Não foi possível alterar o destaque."),
    );
  };

  // Disponibilidade
  const estaDisponivel = (produto) =>
    produto.arquivado !== true && produto.ativo && produto.disponivel;
  const alterarDisponibilidade = (id) => {
    if (modoOrganizacao) return;
    const produto = produtos.find((item) => item.id === id);
    if (!produto || !produto.ativo || produto.arquivado === true) return;
    aplicarAcao([id], produto.disponivel ? "INDISPONIBILIZAR" : "DISPONIBILIZAR").catch(
      (falha) => avisarErro(falha, "Não foi possível alterar a disponibilidade."),
    );
  };

  // Arquivamento e exclusão
  const arquivarProduto = (produtoSelecionado) => {
    if (modoOrganizacao || produtoSelecionado.arquivado === true) return;
    const confirmado = window.confirm(
      `Deseja arquivar o produto "${produtoSelecionado.nome}"?`,
    );
    if (!confirmado) return;
    // Arquivar = desativar na API (o produto some do cardápio, mas os pedidos antigos continuam válidos).
    aplicarAcao([produtoSelecionado.id], "DESATIVAR").catch((falha) =>
      avisarErro(falha, "Não foi possível arquivar o produto."),
    );
  };
  const restaurarProduto = (id) => {
    if (modoOrganizacao) return;
    aplicarAcao([id], "ATIVAR").catch((falha) =>
      avisarErro(falha, "Não foi possível restaurar o produto."),
    );
  };
  const excluirProdutoDefinitivamente = (produtoSelecionado) => {
    if (modoOrganizacao || produtoSelecionado.arquivado !== true) return;
    // Decisão pendente no plano: a API não exclui produtos (itens de pedidos antigos dependem deles).
    window.alert(
      `A exclusão definitiva ainda não está disponível.\n\n` +
        `"${produtoSelecionado.nome}" continua arquivado (desativado) e não aparece para os clientes.`,
    );
  };

  // Indicadores
  const resumo = useMemo(() => {
    const produtosNaoArquivados = produtos.filter(
      (produto) => produto.arquivado !== true,
    );
    const total = produtosNaoArquivados.length;
    const disponiveis = produtosNaoArquivados.filter(
      (produto) => produto.ativo && produto.disponivel,
    ).length;
    return {
      total,
      disponiveis,
      indisponiveis: total - disponiveis,
    };
  }, [produtos]);

  // Filtragem e ordenação
  const produtosFiltrados = useMemo(() => {
    return produtos.filter((produto) => {
      const correspondeArquivamento = visualizarArquivados
        ? produto.arquivado === true
        : produto.arquivado !== true;
      const correspondePesquisa = produto.nome
        .toLowerCase()
        .includes(pesquisa.trim().toLowerCase());
      const correspondeCategoria =
        categoria === "todas" ||
        resolverCategoria(produto.categoria)?.id === categoria;
      const disponivel =
        produto.arquivado !== true && produto.ativo && produto.disponivel;
      const correspondeDisponibilidade =
        visualizarArquivados ||
        filtroDisponibilidade === "todos" ||
        (filtroDisponibilidade === "disponiveis" && disponivel) ||
        (filtroDisponibilidade === "indisponiveis" && !disponivel);
      const correspondeDestaque =
        filtroDestaque === "todos" ||
        (filtroDestaque === "destaques" && produto.destaque === true) ||
        (filtroDestaque === "comuns" && produto.destaque !== true);
      return (
        correspondeArquivamento &&
        correspondePesquisa &&
        correspondeCategoria &&
        correspondeDisponibilidade &&
        correspondeDestaque
      );
    });
  }, [
    produtos,
    visualizarArquivados,
    pesquisa,
    categoria,
    filtroDisponibilidade,
    filtroDestaque,
    resolverCategoria,
  ]);
  const produtosOrdenados = useMemo(() => {
    const lista = [...produtosFiltrados];
    const compararTexto = (a, b) => a.localeCompare(b, "pt-BR");
    switch (ordenacao) {
      case "nome-asc":
        return lista.sort((a, b) => compararTexto(a.nome, b.nome));
      case "nome-desc":
        return lista.sort((a, b) => compararTexto(b.nome, a.nome));
      case "preco-asc":
        return lista.sort((a, b) => a.preco - b.preco);
      case "preco-desc":
        return lista.sort((a, b) => b.preco - a.preco);
      case "categoria":
        return lista.sort((a, b) =>
          compararTexto(
            nomeCategoria(a.categoria),
            nomeCategoria(b.categoria),
          ),
        );
      default:
        return lista;
    }
  }, [produtosFiltrados, ordenacao, nomeCategoria]);

  // Modo de organização
  const iniciarOrganizacao = () => {
    if (modalAberto || imagemAmpliada) return;
    limparFiltros();
    setVisualizarArquivados(false);
    setPaginaAtual(1);
    setProdutoArrastadoId(null);
    setProdutoDestinoId(null);
    setProdutosSelecionados([]);
    setModoOrganizacao(true);
  };
  const concluirOrganizacao = () => {
    setProdutoArrastadoId(null);
    setProdutoDestinoId(null);
    setPaginaAtual(1);
    setModoOrganizacao(false);
  };
  const podeReordenar =
    modoOrganizacao &&
    ordenacao === "padrao" &&
    !visualizarArquivados &&
    !filtrosAtivos;
  const iniciarArraste = (event, produto) => {
    if (!podeReordenar || produto.arquivado === true) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(produto.id));
    setProdutoArrastadoId(produto.id);
    setProdutoDestinoId(null);
  };
  const permitirSoltar = (event, produto) => {
    if (
      !podeReordenar ||
      produtoArrastadoId === null ||
      produto.id === produtoArrastadoId ||
      produto.arquivado === true
    ) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (produtoDestinoId !== produto.id) {
      setProdutoDestinoId(produto.id);
    }
  };
  const soltarProduto = (event, produtoDestino) => {
    event.preventDefault();
    if (
      !podeReordenar ||
      produtoArrastadoId === null ||
      produtoArrastadoId === produtoDestino.id
    ) {
      setProdutoArrastadoId(null);
      setProdutoDestinoId(null);
      return;
    }
    const origemProduto = produtos.find((p) => p.id === produtoArrastadoId);
    if (
      !origemProduto ||
      origemProduto.arquivado === true ||
      produtoDestino.arquivado === true
    ) {
      setProdutoArrastadoId(null);
      setProdutoDestinoId(null);
      return;
    }
    if (origemProduto.categoria !== produtoDestino.categoria) {
      window.alert("A ordem é organizada dentro de cada categoria. Solte o produto sobre outro da mesma categoria.");
      setProdutoArrastadoId(null);
      setProdutoDestinoId(null);
      return;
    }
    const lista = [...produtos];
    const origem = lista.findIndex((produto) => produto.id === produtoArrastadoId);
    const [produtoMovido] = lista.splice(origem, 1);
    const novaPosicao = lista.findIndex((produto) => produto.id === produtoDestino.id);
    lista.splice(novaPosicao, 0, produtoMovido);
    setProdutos(lista);
    const idsCategoria = lista
      .filter((produto) => produto.categoria === origemProduto.categoria && produto.arquivado !== true)
      .map((produto) => produto.id);
    reordenar(Number(origemProduto.categoria), idsCategoria).catch((falha) =>
      avisarErro(falha, "Não foi possível salvar a nova ordem."),
    );
    setProdutoArrastadoId(null);
    setProdutoDestinoId(null);
  };
  const finalizarArraste = () => {
    setProdutoArrastadoId(null);
    setProdutoDestinoId(null);
  };
  const propriedadesArraste = (produto) => ({
    draggable: podeReordenar,
    onDragStart: (event) => iniciarArraste(event, produto),
    onDragOver: (event) => permitirSoltar(event, produto),
    onDrop: (event) => soltarProduto(event, produto),
    onDragEnd: finalizarArraste,
  });
  const classeArraste = (produto) =>
    [
      podeReordenar ? "cardapio-arrastavel" : "",
      produtoArrastadoId === produto.id ? "cardapio-arrastando" : "",
      produtoDestinoId === produto.id ? "cardapio-destino" : "",
    ]
      .filter(Boolean)
      .join(" ");

  // Paginação
  const totalPaginas = Math.max(
    1,
    Math.ceil(produtosOrdenados.length / produtosPorPagina),
  );
  const paginaExibida = Math.min(paginaAtual, totalPaginas);
  const indiceInicial = (paginaExibida - 1) * produtosPorPagina;
  const produtosPaginados = modoOrganizacao
    ? produtosOrdenados
    : produtosOrdenados.slice(indiceInicial, indiceInicial + produtosPorPagina);
  const primeiroProduto =
    produtosOrdenados.length === 0 ? 0 : indiceInicial + 1;
  const ultimoProduto = Math.min(
    indiceInicial + produtosPorPagina,
    produtosOrdenados.length,
  );

  // Seleção em massa
  const idsProdutosVisiveis = produtosPaginados.map((produto) => produto.id);
  const todosVisiveisSelecionados =
    idsProdutosVisiveis.length > 0 &&
    idsProdutosVisiveis.every((id) => produtosSelecionados.includes(id));
  const algunsVisiveisSelecionados = idsProdutosVisiveis.some((id) =>
    produtosSelecionados.includes(id),
  );
  const alternarSelecaoProduto = (id) => {
    if (modoOrganizacao) return;
    setProdutosSelecionados((anteriores) =>
      anteriores.includes(id)
        ? anteriores.filter((produtoId) => produtoId !== id)
        : [...anteriores, id],
    );
  };
  const alternarSelecaoTodos = () => {
    if (modoOrganizacao || idsProdutosVisiveis.length === 0) return;
    setProdutosSelecionados((anteriores) => {
      const todosSelecionados = idsProdutosVisiveis.every((id) =>
        anteriores.includes(id),
      );
      if (todosSelecionados) {
        return anteriores.filter((id) => !idsProdutosVisiveis.includes(id));
      }
      return [...new Set([...anteriores, ...idsProdutosVisiveis])];
    });
  };
  const limparSelecao = () => {
    setProdutosSelecionados([]);
    setAcaoEmMassa("");
  };

  // Preparação das ações em massa
  const prepararAcaoEmMassa = () => {
    if (modoOrganizacao || !acaoEmMassa || produtosSelecionados.length === 0) {
      return null;
    }
    const idsSelecionados = new Set(produtosSelecionados);
    let alterados = 0;
    let ignorados = 0;
    const produtosAtualizados = produtos.map((produto) => {
      if (!idsSelecionados.has(produto.id)) return produto;
      if (produto.arquivado === true) {
        ignorados++;
        return produto;
      }
      let alteracoes = null;
      switch (acaoEmMassa) {
        case "disponibilizar":
          if (produto.ativo && !produto.disponivel) {
            alteracoes = { disponivel: true };
          }
          break;
        case "indisponibilizar":
          if (produto.ativo && produto.disponivel) {
            alteracoes = { disponivel: false };
          }
          break;
        case "ativar":
          if (!produto.ativo) {
            alteracoes = { ativo: true };
          }
          break;
        case "desativar":
          if (produto.ativo) {
            alteracoes = { ativo: false, destaque: false };
          }
          break;
        case "destacar":
          if (produto.ativo && produto.destaque !== true) {
            alteracoes = { destaque: true };
          }
          break;
        case "remover-destaque":
          if (produto.destaque === true) {
            alteracoes = { destaque: false };
          }
          break;
        case "arquivar":
          alteracoes = { arquivado: true, destaque: false };
          break;
        default:
          break;
      }
      if (!alteracoes) {
        ignorados++;
        return produto;
      }
      alterados++;
      return { ...produto, ...alteracoes };
    });
    return { produtosAtualizados, alterados, ignorados };
  };

  // Aplicação das ações em massa
  const aplicarAcaoEmMassa = () => {
    const resultado = prepararAcaoEmMassa();
    if (!resultado) return;
    const { produtosAtualizados, alterados, ignorados } = resultado;
    if (alterados === 0) {
      window.alert(
        `Nenhum produto foi alterado.\nProdutos ignorados: ${ignorados}`,
      );
      return;
    }
    const mensagensConfirmacao = {
      disponibilizar: "marcar como disponíveis",
      indisponibilizar: "marcar como indisponíveis",
      ativar: "ativar",
      desativar: "desativar",
      destacar: "marcar como destaque",
      "remover-destaque": "remover dos destaques",
      arquivar: "arquivar",
    };
    const descricao = mensagensConfirmacao[acaoEmMassa];
    if (!descricao) return;
    const mensagem =
      `Deseja ${descricao} ${alterados} produto(s)?` +
      (ignorados > 0
        ? `\n\n${ignorados} produto(s) serão ignorados por já estarem no estado desejado ou serem incompatíveis.`
        : "");
    if (!window.confirm(mensagem)) return;
    const acoesApi = {
      disponibilizar: ["DISPONIBILIZAR"],
      indisponibilizar: ["INDISPONIBILIZAR"],
      ativar: ["ATIVAR"],
      desativar: ["REMOVER_DESTAQUE", "DESATIVAR"],
      destacar: ["DESTACAR"],
      "remover-destaque": ["REMOVER_DESTAQUE"],
      arquivar: ["REMOVER_DESTAQUE", "DESATIVAR"],
    };
    const anteriores = new Map(produtos.map((produto) => [produto.id, produto]));
    const ids = produtosAtualizados
      .filter((produto) => anteriores.get(produto.id) !== produto)
      .map((produto) => produto.id);
    (async () => {
      try {
        for (const acao of acoesApi[acaoEmMassa] ?? []) {
          await aplicarAcao(ids, acao);
        }
        limparSelecao();
        window.alert(
          `Ação concluída!\n\nProdutos alterados: ${alterados}\nProdutos ignorados: ${ignorados}`,
        );
      } catch (falha) {
        avisarErro(falha, "Não foi possível aplicar a ação. Nenhum produto foi alterado.");
      }
    })();
  };

  // Formatação e componentes reutilizados
  const formatarPreco = (preco) =>
    preco.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  const renderizarSelecaoProduto = (produto) => (
    <input
      type="checkbox"
      className="cardapio-checkbox"
      checked={produtosSelecionados.includes(produto.id)}
      onChange={() => alternarSelecaoProduto(produto.id)}
      disabled={modoOrganizacao}
      aria-label={`Selecionar ${produto.nome}`}
      title={`Selecionar ${produto.nome}`}
    />
  );
  const renderizarDestaque = (produto) => {
    const destacado = produto.destaque === true;
    const bloqueado =
      modoOrganizacao ||
      visualizarArquivados ||
      produto.arquivado === true ||
      !produto.ativo;
    return (
      <button
        type="button"
        className={`cardapio-botao-destaque ${destacado ? "ativo" : ""}`}
        onClick={() => alternarDestaque(produto.id)}
        disabled={bloqueado}
        aria-pressed={destacado}
        aria-label={
          destacado
            ? `Remover ${produto.nome} dos destaques`
            : `Destacar ${produto.nome}`
        }
        title={destacado ? "Remover destaque" : "Marcar como destaque"}
      >
        <span aria-hidden="true">{destacado ? "★" : "☆"}</span>
      </button>
    );
  };
  const renderizarDisponibilidade = (produto) => {
    const arquivado = produto.arquivado === true;
    const disponivel = estaDisponivel(produto);
    const status = arquivado
      ? "Arquivado"
      : disponivel
        ? "Disponível"
        : "Indisponível";
    const classeStatus = arquivado
      ? "status-arquivado"
      : disponivel
        ? "status-disponivel"
        : "status-indisponivel";
    return (
      <div className="cardapio-controle-disponibilidade">
        <span className={classeStatus}>{status}</span>
        <button
          type="button"
          className="cardapio-botao-disponibilidade"
          onClick={() => alterarDisponibilidade(produto.id)}
          disabled={modoOrganizacao || !produto.ativo || arquivado}
          aria-label={
            arquivado
              ? `${produto.nome} está arquivado`
              : `${produto.disponivel ? "Desativar" : "Ativar"} ${produto.nome}`
          }
          title={
            modoOrganizacao
              ? "Conclua a organização para alterar a disponibilidade"
              : arquivado
                ? "Produto arquivado"
                : !produto.ativo
                  ? "Produto inativo"
                  : "Alterar disponibilidade"
          }
        >
          {produto.disponivel ? "Desativar" : "Ativar"}
        </button>
      </div>
    );
  };
  const renderizarAcoes = (produto) => {
    const arquivado = produto.arquivado === true;
    return (
      <div className="cardapio-acoes">
        <button
          type="button"
          className="cardapio-botao-editar"
          title={`Editar ${produto.nome}`}
          onClick={() => abrirModalEdicao(produto)}
          disabled={modoOrganizacao || !produto.ativo || arquivado}
        >
          Editar
        </button>
        {arquivado ? (
          <>
            <button
              type="button"
              className="cardapio-botao-arquivar"
              onClick={() => restaurarProduto(produto.id)}
              title={`Restaurar ${produto.nome}`}
              disabled={modoOrganizacao}
            >
              Restaurar
            </button>
            <button
              type="button"
              className="cardapio-botao-excluir"
              onClick={() => excluirProdutoDefinitivamente(produto)}
              title={`Excluir definitivamente ${produto.nome}`}
              aria-label={`Excluir definitivamente ${produto.nome}`}
              disabled={modoOrganizacao}
            >
              Excluir
            </button>
          </>
        ) : (
          <button
            type="button"
            className="cardapio-botao-arquivar"
            onClick={() => arquivarProduto(produto)}
            title={`Arquivar ${produto.nome}`}
            disabled={modoOrganizacao}
          >
            Arquivar
          </button>
        )}
      </div>
    );
  };

  // Visualizador de fotografias
  const abrirImagemAmpliada = (produto) => {
    if (!produto.imagem || modoOrganizacao) return;
    elementoImagemAnteriorRef.current = document.activeElement;
    setImagemAmpliada({
      nome: produto.nome,
      imagem: produto.imagem,
    });
  };
  const fecharImagemAmpliada = () => {
    setImagemAmpliada(null);
  };
  useEffect(() => {
    if (!imagemAmpliada) return undefined;
    botaoFecharImagemRef.current?.focus();
    const aoPressionarTecla = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        fecharImagemAmpliada();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        botaoFecharImagemRef.current?.focus();
      }
    };
    document.addEventListener("keydown", aoPressionarTecla);
    return () => {
      document.removeEventListener("keydown", aoPressionarTecla);
      requestAnimationFrame(() => {
        if (elementoImagemAnteriorRef.current?.isConnected) {
          elementoImagemAnteriorRef.current.focus();
        }
        elementoImagemAnteriorRef.current = null;
      });
    };
  }, [imagemAmpliada]);

  // Carregamento e falhas das categorias
  if (erroProdutos && !produtos.length) {
    return (
      <div className="cardapio-pagina">
        <p role="alert">Não foi possível carregar os produtos: {erroProdutos}</p>
        <button type="button" onClick={recarregarProdutos}>Tentar novamente</button>
      </div>
    );
  }

  if (categoriasCarregando || (produtosCarregando && !produtos.length)) {
    return (
      <section className="cardapio-page">
        <p role="status">Carregando categorias...</p>
      </section>
    );
  }

  if (erroCategorias) {
    return (
      <section className="cardapio-page">
        <p role="alert">{erroCategorias}</p>
        <button
          type="button"
          className="cardapio-novo"
          onClick={recarregarCategorias}
        >
          Tentar novamente
        </button>
      </section>
    );
  }

  // Renderização da página
  return (
    <section className="cardapio-page">
      <header className="cardapio-cabecalho">
        <div>
          <h1>Cardápio</h1>
          <p>Gerencie os produtos do restaurante.</p>
        </div>
        <button
          type="button"
          className="cardapio-novo"
          onClick={abrirModalCadastro}
          disabled={modoOrganizacao || !categoriasAtivas.length}
        >
          + Novo Produto
        </button>
      </header>
      {/* Indicadores */}
      <div className="cardapio-resumo">
        <article>
          <span>Total de Produtos</span>
          <strong>{resumo.total}</strong>
        </article>
        <article>
          <span>Disponíveis</span>
          <strong>{resumo.disponiveis}</strong>
        </article>
        <article>
          <span>Indisponíveis</span>
          <strong>{resumo.indisponiveis}</strong>
        </article>
      </div>
      {/* Pesquisa e filtros */}
      <div className="cardapio-ferramentas">
        <div className="cardapio-pesquisa">
          <input
            type="search"
            placeholder="Pesquisar produtos..."
            value={pesquisa}
            disabled={modoOrganizacao}
            onChange={(event) => {
              setPesquisa(event.target.value);
              setPaginaAtual(1);
            }}
            aria-label="Pesquisar produtos"
          />
        </div>
        <div className="cardapio-filtros">
          <select
            value={categoria}
            disabled={modoOrganizacao}
            onChange={(event) => {
              setCategoria(event.target.value);
              setPaginaAtual(1);
            }}
            aria-label="Filtrar por categoria"
          >
            <option value="todas">Todas as categorias</option>
            {categoriasProdutos.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome}
              </option>
            ))}
          </select>
          <select
            value={filtroDisponibilidade}
            disabled={modoOrganizacao || visualizarArquivados}
            onChange={(event) => {
              setFiltroDisponibilidade(event.target.value);
              setPaginaAtual(1);
            }}
            aria-label="Filtrar por disponibilidade"
          >
            <option value="todos">Todos os produtos</option>
            <option value="disponiveis">Disponíveis</option>
            <option value="indisponiveis">Indisponíveis</option>
          </select>
          <select
            value={filtroDestaque}
            disabled={modoOrganizacao}
            onChange={(event) => {
              setFiltroDestaque(event.target.value);
              setPaginaAtual(1);
            }}
            aria-label="Filtrar produtos por destaque"
          >
            <option value="todos">Todos os destaques</option>
            <option value="destaques">Em destaque</option>
            <option value="comuns">Sem destaque</option>
          </select>
          <select
            value={ordenacao}
            disabled={modoOrganizacao}
            onChange={(event) => {
              setOrdenacao(event.target.value);
              setPaginaAtual(1);
            }}
            aria-label="Ordenar produtos por"
          >
            <option value="padrao">Ordem personalizada</option>
            <option value="nome-asc">Nome (A–Z)</option>
            <option value="nome-desc">Nome (Z–A)</option>
            <option value="preco-asc">Menor preço</option>
            <option value="preco-desc">Maior preço</option>
            <option value="categoria">Categoria (A–Z)</option>
          </select>
          <button
            type="button"
            className="cardapio-botao-editar"
            onClick={limparFiltros}
            disabled={modoOrganizacao || !filtrosAtivos}
            aria-label="Limpar filtros de pesquisa, categoria, disponibilidade e ordenação"
          >
            Limpar filtros
          </button>
        </div>
      </div>
      {/* Ações em massa */}
      {produtosSelecionados.length > 0 && !modoOrganizacao && (
        <div className="cardapio-acoes-massa">
          <div className="cardapio-acoes-massa-info">
            <strong>
              {produtosSelecionados.length}{" "}
              {produtosSelecionados.length === 1
                ? "produto selecionado"
                : "produtos selecionados"}
            </strong>
            <button
              type="button"
              className="cardapio-acoes-massa-limpar"
              onClick={limparSelecao}
            >
              Limpar seleção
            </button>
          </div>
          <div className="cardapio-acoes-massa-controles">
            <select
              value={acaoEmMassa}
              onChange={(event) => setAcaoEmMassa(event.target.value)}
              aria-label="Escolher ação em massa"
            >
              <option value="">Selecione uma ação</option>
              <option value="disponibilizar">Marcar como disponível</option>
              <option value="indisponibilizar">Marcar como indisponível</option>
              <option value="ativar">Ativar produtos</option>
              <option value="desativar">Desativar produtos</option>
              <option value="destacar">Marcar como destaque</option>
              <option value="remover-destaque">Remover destaque</option>
              <option value="arquivar">Arquivar produtos</option>
            </select>
            <button
              type="button"
              className="cardapio-acoes-massa-aplicar"
              onClick={aplicarAcaoEmMassa}
              disabled={
                modoOrganizacao ||
                !acaoEmMassa ||
                produtosSelecionados.length === 0
              }
            >
              Aplicar ação
            </button>
          </div>
        </div>
      )}
      {/* Visualização em tabela */}
      <div className="cardapio-listagem-topo">
        <div className="cardapio-listagem-titulo">
          <h2>
            {visualizarArquivados ? "Arquivados" : "Produtos"} (
            {produtosFiltrados.length})
          </h2>
          <button
            type="button"
            className="cardapio-botao-arquivados"
            onClick={alternarArquivados}
            aria-pressed={visualizarArquivados}
            disabled={modoOrganizacao}
          >
            {visualizarArquivados ? "Voltar aos produtos" : "Ver arquivados"}
          </button>
          <button
            type="button"
            className={`cardapio-botao-organizar ${modoOrganizacao ? "ativo" : ""}`}
            onClick={modoOrganizacao ? concluirOrganizacao : iniciarOrganizacao}
            aria-pressed={modoOrganizacao}
          >
            {modoOrganizacao ? "Concluir organização" : "Organizar produtos"}
          </button>
        </div>
        <div className="cardapio-visualizacao">
          <button
            type="button"
            className={visualizacao === "tabela" ? "selecionado" : ""}
            onClick={() => {
              finalizarArraste();
              setVisualizacao("tabela");
            }}
            aria-pressed={visualizacao === "tabela"}
          >
            Tabela
          </button>
          <button
            type="button"
            className={visualizacao === "cards" ? "selecionado" : ""}
            onClick={() => {
              finalizarArraste();
              setVisualizacao("cards");
            }}
            aria-pressed={visualizacao === "cards"}
          >
            Cards
          </button>
        </div>
      </div>
      {modoOrganizacao && (
        <div className="cardapio-organizacao-aviso" role="status">
          <strong>Modo de organização ativado</strong>
          <span>
            Arraste os produtos para reorganizar a lista. Todos os produtos não
            arquivados estão visíveis e as ações de edição estão bloqueadas.
          </span>
        </div>
      )}
      {/* Listagem dos produtos */}
      {produtosFiltrados.length === 0 ? (
        <p className="cardapio-vazio">
          {visualizarArquivados
            ? "Nenhum produto arquivado encontrado."
            : "Nenhum produto encontrado."}
        </p>
      ) : visualizacao === "tabela" ? (
        <div className="cardapio-tabela-container">
          <table className="cardapio-tabela">
            <thead>
              <tr>
                <th className="cardapio-coluna-selecao">
                  <input
                    type="checkbox"
                    className="cardapio-checkbox"
                    checked={todosVisiveisSelecionados}
                    ref={(elemento) => {
                      if (elemento) {
                        elemento.indeterminate =
                          algunsVisiveisSelecionados &&
                          !todosVisiveisSelecionados;
                      }
                    }}
                    onChange={alternarSelecaoTodos}
                    disabled={
                      modoOrganizacao || idsProdutosVisiveis.length === 0
                    }
                    aria-label="Selecionar todos os produtos desta página"
                    title="Selecionar todos desta página"
                  />
                </th>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Disponibilidade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtosPaginados.map((produto) => (
                <tr
                  key={produto.id}
                  {...propriedadesArraste(produto)}
                  className={`${classeArraste(produto)} ${
                    produtosSelecionados.includes(produto.id)
                      ? "cardapio-selecionado"
                      : ""
                  }`}
                >
                  <td className="cardapio-coluna-selecao">
                    {renderizarSelecaoProduto(produto)}
                  </td>
                  <td>
                    <div className="cardapio-produto-identificacao">
                      {modoOrganizacao && (
                        <span
                          className="cardapio-arraste-icone"
                          aria-hidden="true"
                          title="Arraste para reorganizar"
                        >
                          ⠿
                        </span>
                      )}
                      {produto.imagem ? (
                        <button
                          type="button"
                          className="cardapio-produto-miniatura cardapio-imagem-clicavel"
                          onClick={() => abrirImagemAmpliada(produto)}
                          disabled={modoOrganizacao}
                          aria-label={`Ampliar fotografia de ${produto.nome}`}
                          title={`Ampliar fotografia de ${produto.nome}`}
                        >
                          <img src={produto.imagem} alt="" loading="lazy" />
                        </button>
                      ) : (
                        <div className="cardapio-produto-miniatura">
                          <span aria-hidden="true">🍽️</span>
                        </div>
                      )}
                      <span className="cardapio-produto-nome">
                        {produto.nome}
                      </span>
                      {renderizarDestaque(produto)}
                    </div>
                  </td>
                  <td>{nomeCategoria(produto.categoria)}</td>
                  <td>{formatarPreco(produto.preco)}</td>
                  <td>{renderizarDisponibilidade(produto)}</td>
                  <td>{renderizarAcoes(produto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="cardapio-grid">
          {produtosPaginados.map((produto) => (
            <article
              key={produto.id}
              {...propriedadesArraste(produto)}
              className={[
                "cardapio-produto-card",
                classeArraste(produto),
                produtosSelecionados.includes(produto.id)
                  ? "cardapio-selecionado"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {modoOrganizacao && (
                <span className="cardapio-arraste-icone" aria-hidden="true">
                  ⠿ Arraste para organizar
                </span>
              )}
              {produto.imagem ? (
                <button
                  type="button"
                  className="cardapio-produto-imagem cardapio-imagem-clicavel"
                  onClick={() => abrirImagemAmpliada(produto)}
                  disabled={modoOrganizacao}
                  aria-label={`Ampliar fotografia de ${produto.nome}`}
                  title={`Ampliar fotografia de ${produto.nome}`}
                >
                  <img src={produto.imagem} alt="" loading="lazy" />
                </button>
              ) : (
                <div className="cardapio-produto-imagem">
                  <span role="img" aria-label="Produto sem imagem">
                    🍽️
                  </span>
                </div>
              )}
              <div className="cardapio-produto-conteudo">
                <div className="cardapio-card-selecao">
                  {renderizarSelecaoProduto(produto)}
                  <span>Selecionar produto</span>
                </div>
                <small>{nomeCategoria(produto.categoria)}</small>
                <div className="cardapio-produto-titulo">
                  <h3>{produto.nome}</h3>
                  {renderizarDestaque(produto)}
                </div>
                <p>{produto.descricao}</p>
                <strong>{formatarPreco(produto.preco)}</strong>
                {renderizarDisponibilidade(produto)}
                {renderizarAcoes(produto)}
              </div>
            </article>
          ))}
        </div>
      )}
      {/* Paginação */}
      {!modoOrganizacao && produtosOrdenados.length > 0 && (
        <nav className="cardapio-paginacao" aria-label="Paginação dos produtos">
          <label className="cardapio-paginacao-quantidade">
            Produtos por página
            <select
              value={produtosPorPagina}
              onChange={(event) => {
                setProdutosPorPagina(Number(event.target.value));
                setPaginaAtual(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </label>
          <span className="cardapio-paginacao-resumo">
            {primeiroProduto}–{ultimoProduto} de {produtosOrdenados.length}{" "}
            produtos
          </span>
          <div className="cardapio-paginacao-navegacao">
            <button
              type="button"
              disabled={paginaExibida === 1}
              onClick={() => setPaginaAtual(paginaExibida - 1)}
            >
              Anterior
            </button>
            <span aria-live="polite">
              Página {paginaExibida} de {totalPaginas}
            </span>
            <button
              type="button"
              disabled={paginaExibida === totalPaginas}
              onClick={() => setPaginaAtual(paginaExibida + 1)}
            >
              Próxima
            </button>
          </div>
        </nav>
      )}
      {/* Modal de cadastro e edição */}
      <ProdutoModal
        aberto={modalAberto}
        aoFechar={fecharModalProduto}
        aoSalvar={salvarProduto}
        categoriasProdutos={categoriasAtivas}
        produtoEdicao={
          produtoEdicao
            ? {
                ...produtoEdicao,
                categoria:
                  resolverCategoria(produtoEdicao.categoria)?.id || "",
              }
            : null
        }
      />
      {/* Visualizador de fotografias */}
      {imagemAmpliada && (
        <div
          className="cardapio-imagem-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              fecharImagemAmpliada();
            }
          }}
        >
          <div
            className="cardapio-imagem-dialogo"
            role="dialog"
            aria-modal="true"
            aria-label={`Fotografia ampliada de ${imagemAmpliada.nome}`}
          >
            <button
              ref={botaoFecharImagemRef}
              type="button"
              className="cardapio-imagem-fechar"
              onClick={fecharImagemAmpliada}
              aria-label="Fechar fotografia ampliada"
              title="Fechar"
            >
              ×
            </button>
            <img src={imagemAmpliada.imagem} alt={imagemAmpliada.nome} />
            <p className="cardapio-imagem-legenda">{imagemAmpliada.nome}</p>
          </div>
        </div>
      )}
    </section>
  );
}
export default Cardapio;
