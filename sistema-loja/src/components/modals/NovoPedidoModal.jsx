import { useEffect, useRef, useState } from "react";
import Modal from "./Modal.jsx";
import useMarmita from "../../contexts/useMarmita.js";
import useClientes from "../../contexts/useClientes.js";
import useConfiguracoes from "../../contexts/useConfiguracoes.js";

import useProdutos from "../../contexts/useProdutos.js";
import useCategorias from "../../contexts/useCategorias.js";
import {
  verificarModalidadeAtiva,
  verificarPagamentoAtivo,
} from "../../services/configuracoesService.js";
import { calcularTaxaEntrega } from "../../services/pedidosApi.js";
import { pesquisarClientes } from "../../services/clientesService.js";
import { calcularValorMarmitas } from "../../services/marmitasService.js";

import {
  filtrarProdutos,
  formatarPreco,
} from "../../services/produtosService.js";

import {
  listarHorariosEntrega,
  verificarDisponibilidadeHorario,
  calcularCapacidadeHorarios,
} from "../../services/pedidosService.js";

/** Código do produto vendido como "Marmita do Dia" na API. */
const CODIGO_PRODUTO_MARMITA = "MARMITA-DIA";

/* 01. COMPONENTE PRINCIPAL */
function NovoPedidoModal({
  aberto,
  onClose,
  pedidoEmEdicao = null,
  onSalvarEdicao,
  onCadastrarPedido,
  pedidos,
  horarios,
}) {
  /* Informações da Marmita do Dia */
  const { marmitaPublicada, marmitaDisponivel } = useMarmita();

  /* Configurações operacionais */
  const { configuracoes } = useConfiguracoes();
  const enderecoLoja = configuracoes.estabelecimento?.endereco ?? {};

  /* Produtos e categorias da API */
  const { produtos } = useProdutos();
  const { categorias: categoriasApi } = useCategorias();
  const ID_PRODUTO_MARMITA =
    produtos.find((produto) => produto.codigo === CODIGO_PRODUTO_MARMITA)?.id ?? null;

  /* 02. ESTADOS DOS DADOS DO CLIENTE */
  const { clientes } = useClientes();

  const [clienteId, setClienteId] = useState(pedidoEmEdicao?.clienteId ?? null);

  const [pesquisaCliente, setPesquisaCliente] = useState("");

  const clienteVinculado = clientes.find((cliente) => cliente.id === clienteId);

  const clientesEncontrados = pesquisaCliente.trim()
    ? pesquisarClientes(clientes, pesquisaCliente).slice(0, 5)
    : [];

  const [nomeCliente, setNomeCliente] = useState(pedidoEmEdicao?.cliente ?? "");
  const [telefoneCliente, setTelefoneCliente] = useState(
    pedidoEmEdicao?.telefone ?? "",
  );

  /* 03. ESTADOS DOS PRODUTOS */
  const [pesquisaProduto, setPesquisaProduto] = useState("");
  const [categoriaProduto, setCategoriaProduto] = useState("todos");
  const [itensPedido, setItensPedido] = useState(() =>
    structuredClone(pedidoEmEdicao?.itens ?? []),
  );

  /* TIPO DE ATENDIMENTO */
  const [tipoAtendimento, setTipoAtendimento] = useState(
    pedidoEmEdicao ? (pedidoEmEdicao.tipoAtendimento ?? "entrega") : "",
  );

  /* HORÁRIOS DE ATENDIMENTO */
  const [horarioEntrega, setHorarioEntrega] = useState(
    pedidoEmEdicao?.horarioEntrega ?? "",
  );
  const [horarioRetirada, setHorarioRetirada] = useState(
    pedidoEmEdicao?.horarioRetirada ?? "",
  );

  /* TAXA DE ENTREGA (calculada pela API a partir da distância) */
  const [valorTaxaEntrega, setValorTaxaEntrega] = useState(() =>
    pedidoEmEdicao?.tipoAtendimento === "entrega"
      ? Number(pedidoEmEdicao.taxaEntrega ?? 0).toFixed(2).replace(".", ",")
      : "",
  );
  const [distanciaKm, setDistanciaKm] = useState(() =>
    pedidoEmEdicao?.enderecoEntrega?.distanciaKm != null
      ? String(pedidoEmEdicao.enderecoEntrega.distanciaKm).replace(".", ",")
      : "",
  );
  const [situacaoTaxa, setSituacaoTaxa] = useState({ carregando: false, erro: "" });
  const [salvandoPedido, setSalvandoPedido] = useState(false);

  /* ENDEREÇO DE ENTREGA */
  const [enderecoEntrega, setEnderecoEntrega] = useState(() => ({
    cep: pedidoEmEdicao?.enderecoEntrega?.cep ?? "",
    rua: pedidoEmEdicao?.enderecoEntrega?.rua ?? "",
    numero: pedidoEmEdicao?.enderecoEntrega?.numero ?? "",
    bairro: pedidoEmEdicao?.enderecoEntrega?.bairro ?? "",
    complemento: pedidoEmEdicao?.enderecoEntrega?.complemento ?? "",
    referencia: pedidoEmEdicao?.enderecoEntrega?.referencia ?? "",
    cidade: pedidoEmEdicao?.enderecoEntrega?.cidade || enderecoLoja.cidade || "",
    estado: pedidoEmEdicao?.enderecoEntrega?.estado || enderecoLoja.estado || "",
  }));

  /* FORMA DE PAGAMENTO */
  const [formaPagamento, setFormaPagamento] = useState(
    pedidoEmEdicao?.formaPagamento ?? "",
  );

  /* PAGAMENTO EM DINHEIRO */
  const [precisaTroco, setPrecisaTroco] = useState(
    ["sim", "nao"].includes(pedidoEmEdicao?.precisaTroco)
      ? pedidoEmEdicao.precisaTroco
      : "",
  );
  const [valorRecebido, setValorRecebido] = useState(
    String(pedidoEmEdicao?.valorRecebido ?? ""),
  );

  /* PAGAMENTO VIA PIX */
  const [identificadorPix, setIdentificadorPix] = useState(
    pedidoEmEdicao?.identificadorPix ?? "",
  );

  /* PAGAMENTO POR CARTÃO */
  const [tipoCartaoDebito, setTipoCartaoDebito] = useState(
    pedidoEmEdicao?.tipoCartaoDebito ?? "",
  );

  /* SITUAÇÃO FINANCEIRA */
  const [valorPagoConfirmado, setValorPagoConfirmado] = useState(
    () =>
      pedidoEmEdicao?.valorPagoConfirmado ??
      (pedidoEmEdicao?.situacaoPagamento === "pago"
        ? Number(pedidoEmEdicao.valor ?? 0)
        : 0),
  );

  /* STATUS DO PEDIDO */
  const [statusPedido, setStatusPedido] = useState(
    pedidoEmEdicao?.status ?? "Pendente",
  );

  /* OBSERVAÇÕES DO PEDIDO */
  const [observacoesPedido, setObservacoesPedido] = useState(
    pedidoEmEdicao?.observacoes ?? "",
  );

  /* VALIDAÇÃO DO FORMULÁRIO */
  const [errosValidacao, setErrosValidacao] = useState({});
  const formularioRef = useRef(null);

  /* CONTROLE DE ALTERAÇÕES NÃO SALVAS */
  const estadoAtualFormulario = JSON.stringify({
    clienteId,
    nomeCliente,
    telefoneCliente,
    itensPedido,
    tipoAtendimento,
    horarioEntrega,
    horarioRetirada,
    valorTaxaEntrega,
    enderecoEntrega,
    formaPagamento,
    precisaTroco,
    valorRecebido,
    identificadorPix,
    tipoCartaoDebito,
    valorPagoConfirmado,
    statusPedido,
    observacoesPedido,
  });

  const [estadoInicialFormulario] = useState(() => estadoAtualFormulario);

  const possuiAlteracoesNaoSalvas =
    estadoAtualFormulario !== estadoInicialFormulario;

  /* TIPOS DE ATENDIMENTO */
  const tiposAtendimento = [
    {
      id: "entrega",
      nome: "Entrega",
      descricao: "Entregar no endereço do cliente.",
      icone: "🛵",
    },
    {
      id: "retirada",
      nome: "Retirada",
      descricao: "Buscar o pedido no restaurante.",
      icone: "🛍️",
    },
    {
      id: "local",
      nome: "Consumo no local",
      descricao: "Consumir no estabelecimento.",
      icone: "🍽️",
    },
  ].filter(
    (atendimento) =>
      verificarModalidadeAtiva(configuracoes, atendimento.id) ||
      pedidoEmEdicao?.tipoAtendimento === atendimento.id,
  );

  /* FORMAS DE PAGAMENTO */
  const formasPagamento = [
    {
      id: "pix",
      nome: "PIX",
      descricao: "Pagamento por transferência instantânea.",
      icone: "📱",
    },
    {
      id: "dinheiro",
      nome: "Dinheiro",
      descricao: "Pagamento em espécie.",
      icone: "💵",
    },
    {
      id: "credito",
      nome: "Cartão de crédito",
      descricao: "Pagamento na função crédito.",
      icone: "💳",
    },
    {
      id: "debito",
      nome: "Cartão de débito",
      descricao: "Pagamento na função débito.",
      icone: "💳",
    },
  ].filter(
    (pagamento) =>
      verificarPagamentoAtivo(configuracoes, pagamento.id) ||
      pedidoEmEdicao?.formaPagamento === pagamento.id,
  );

  /* TIPOS DE CARTÃO DE DÉBITO */
  const tiposCartaoDebito = [
    {
      id: "convencional",
      nome: "Débito convencional",
      descricao: "Cartão de débito bancário convencional.",
    },
    {
      id: "voucher",
      nome: "Voucher",
      descricao: "Pagamento utilizando cartão voucher.",
    },
    {
      id: "vale-alimentacao",
      nome: "Vale Alimentação",
      descricao: "Pagamento utilizando benefício de alimentação.",
    },
    {
      id: "vale-refeicao",
      nome: "Vale Refeição",
      descricao: "Pagamento utilizando benefício de refeição.",
    },
    {
      id: "banrisul",
      nome: "Banrisul / BanriCompras",
      descricao: "Pagamento utilizando a modalidade BanriCompras.",
    },
  ];

  /* Status operacionais */
  const statusDisponiveis = [
    {
      id: "Pendente",
      nome: "Pendente",
      descricao: "Pedido aguardando preparação.",
      icone: "🕒",
      classe: "pendente",
    },
    {
      id: "Em preparo",
      nome: "Em preparo",
      descricao: "Pedido sendo preparado pela cozinha.",
      icone: "🍳",
      classe: "em-preparo",
    },
    {
      id: "Pronto",
      nome: "Pronto",
      descricao: "Pedido preparado e disponível.",
      icone: "📦",
      classe: "pronto",
    },
    {
      id: "Em entrega",
      nome: "Em entrega",
      descricao: "Pedido a caminho do cliente.",
      icone: "🛵",
      classe: "em-entrega",
    },
    {
      id: "Entregue",
      nome: "Entregue",
      descricao: "Pedido entregue ao cliente.",
      icone: "📍",
      classe: "entregue",
    },
    {
      id: "Cancelado",
      nome: "Cancelado",
      descricao: "Pedido cancelado.",
      icone: "✕",
      classe: "cancelado",
    },
    {
      id: "Finalizado",
      nome: "Finalizado",
      descricao: "Atendimento do pedido concluído.",
      icone: "✓",
      classe: "finalizado",
    },
  ];

  /* Situações do pagamento */
  const situacoesPagamento = [
    {
      id: "pendente",
      nome: "Aguardando pagamento",
      descricao: "O pagamento ainda não foi confirmado.",
      icone: "🕒",
    },
    {
      id: "pago",
      nome: "Pagamento realizado",
      descricao: "O recebimento foi conferido pelo funcionário.",
      icone: "✓",
    },
  ];

  /* CONSULTA DOS HORÁRIOS DE ENTREGA */
  const horariosDisponiveisEntrega = listarHorariosEntrega(pedidos, horarios);

  const capacidadeHorarios = calcularCapacidadeHorarios(pedidos, horarios);

  /* 04. CONSULTA DOS PRODUTOS E CATEGORIAS (API) */
  const categorias = categoriasApi
    .filter((categoria) => categoria.ativo !== false)
    .map((categoria) => ({ ...categoria, id: String(categoria.id) }));

  const produtosFiltrados = filtrarProdutos({
    pesquisa: pesquisaProduto,
    categoria: categoriaProduto,
    somenteAtivos: true,
    somenteDisponiveis: true,
  }, produtos)
    .filter((produto) => produto.id !== ID_PRODUTO_MARMITA || marmitaDisponivel)
    .map((produto) => {
      if (produto.id !== ID_PRODUTO_MARMITA) {
        return produto;
      }

      return {
        ...produto,
        preco: Number(marmitaPublicada.valorNormal),
        descricao: "Marmita conforme o cardápio publicado do dia.",
      };
    });

  /* 05. FORMATAÇÃO DO TELEFONE */
  const formatarTelefone = (valor) => {
    const numeros = valor.replace(/\D/g, "").slice(0, 11);

    if (numeros.length <= 2) {
      return numeros;
    }

    if (numeros.length <= 6) {
      return numeros.replace(/^(\d{2})(\d+)/, "($1) $2");
    }

    if (numeros.length <= 10) {
      return numeros.replace(/^(\d{2})(\d{4})(\d+)/, "($1) $2-$3");
    }

    return numeros.replace(/^(\d{2})(\d{5})(\d+)/, "($1) $2-$3");
  };

  /* Cálculo dos valores da marmita */
  const atualizarValoresMarmita = (item) => {
    if (item.produtoId !== ID_PRODUTO_MARMITA || !item.configuracaoMarmita) {
      return item;
    }

    const calculo = calcularValorMarmitas(
      item.quantidade,
      item.configuracaoMarmita,
    );

    return {
      ...item,
      precoUnitario: calculo.valorUnitario,
      precoNormal: calculo.valorNormal,
      descontoMarmita: calculo.desconto,
      promocaoAplicada: calculo.promocaoAplicada,
    };
  };

  /* 06. ADICIONAR PRODUTO AO PEDIDO */
  const adicionarProduto = (produto) => {
    if (!produto.ativo || !produto.disponivel) {
      return;
    }

    const ehMarmita = produto.id === ID_PRODUTO_MARMITA;

    if (ehMarmita && !marmitaDisponivel) {
      return;
    }

    setItensPedido((itensAnteriores) => {
      const produtoExistente = itensAnteriores.find(
        (item) => item.produtoId === produto.id,
      );

      if (produtoExistente) {
        return itensAnteriores.map((item) =>
          item.produtoId === produto.id
            ? atualizarValoresMarmita({
                ...item,
                quantidade: item.quantidade + 1,
              })
            : item,
        );
      }

      const novoItem = {
        produtoId: produto.id,
        nome: produto.nome,
        precoUnitario: produto.preco,
        quantidade: 1,
      };

      if (ehMarmita) {
        novoItem.configuracaoMarmita = {
          data: marmitaPublicada.data,
          publicadoEm: marmitaPublicada.publicadoEm,
          valorNormal: marmitaPublicada.valorNormal,
          promocaoAtiva: marmitaPublicada.promocaoAtiva,
          quantidadeMinimaPromocao: marmitaPublicada.quantidadeMinimaPromocao,
          valorPromocional: marmitaPublicada.valorPromocional,
        };
      }

      return [...itensAnteriores, atualizarValoresMarmita(novoItem)];
    });
  };

  /* FORMATAÇÃO DO CEP */
  const formatarCep = (valor) => {
    const numeros = valor.replace(/\D/g, "").slice(0, 8);

    return numeros.replace(/^(\d{5})(\d)/, "$1-$2");
  };

  /* SELEÇÃO DE CLIENTE CADASTRADO */

  const selecionarCliente = (cliente) => {
    setClienteId(cliente.id);
    setNomeCliente(cliente.nome);
    setTelefoneCliente(formatarTelefone(cliente.telefone ?? ""));

    setEnderecoEntrega({
      cep: formatarCep(cliente.endereco?.cep ?? ""),
      rua: cliente.endereco?.rua ?? "",
      numero: cliente.endereco?.numero ?? "",
      bairro: cliente.endereco?.bairro ?? "",
      complemento: cliente.endereco?.complemento ?? "",
      referencia: cliente.endereco?.referencia ?? "",
      cidade: cliente.endereco?.cidade || enderecoLoja.cidade || "",
      estado: cliente.endereco?.estado || enderecoLoja.estado || "",
    });

    setPesquisaCliente("");
    setErrosValidacao({});
  };

  const removerVinculoCliente = () => {
    setClienteId(null);
    setPesquisaCliente("");
  };

  /* ATUALIZAR ENDEREÇO DE ENTREGA */
  const atualizarEnderecoEntrega = (campo, valor) => {
    const valorFormatado = campo === "cep" ? formatarCep(valor) : valor;

    setEnderecoEntrega((enderecoAnterior) => ({
      ...enderecoAnterior,
      [campo]: valorFormatado,
    }));
  };

  /* 07. AUMENTAR QUANTIDADE */
  const aumentarQuantidade = (produtoId) => {
    if (produtoId === ID_PRODUTO_MARMITA && !marmitaDisponivel) {
      return;
    }

    setItensPedido((itensAnteriores) =>
      itensAnteriores.map((item) =>
        item.produtoId === produtoId
          ? atualizarValoresMarmita({
              ...item,
              quantidade: item.quantidade + 1,
            })
          : item,
      ),
    );
  };

  /* 08. DIMINUIR QUANTIDADE */
  const diminuirQuantidade = (produtoId) => {
    setItensPedido((itensAnteriores) =>
      itensAnteriores
        .map((item) =>
          item.produtoId === produtoId
            ? atualizarValoresMarmita({
                ...item,
                quantidade: item.quantidade - 1,
              })
            : item,
        )
        .filter((item) => item.quantidade > 0),
    );
  };

  /* 09. REMOVER PRODUTO */
  const removerProduto = (produtoId) => {
    setItensPedido((itensAnteriores) =>
      itensAnteriores.filter((item) => item.produtoId !== produtoId),
    );
  };

  /* 10. CÁLCULOS DO PEDIDO */
  const quantidadeTotal = itensPedido.reduce(
    (total, item) => total + item.quantidade,
    0,
  );

  const subtotalCentavos = itensPedido.reduce(
    (total, item) =>
      total + Math.round(item.precoUnitario * 100) * item.quantidade,
    0,
  );

  const subtotal = subtotalCentavos / 100;

  const descontoTotalMarmitas =
    itensPedido.reduce(
      (total, item) =>
        total + Math.round(Number(item.descontoMarmita ?? 0) * 100),
      0,
    ) / 100;

  const taxaEntrega =
    tipoAtendimento === "entrega"
      ? Math.max(0, Number(valorTaxaEntrega.replace(",", ".")) || 0)
      : 0;

  const valorTotal = (subtotalCentavos + Math.round(taxaEntrega * 100)) / 100;

  /* VALORES DA SITUAÇÃO FINANCEIRA */
  const totalFinanceiroCentavos = Math.round(valorTotal * 100);
  const pagoFinanceiroCentavos = Number.isFinite(Number(valorPagoConfirmado))
    ? Math.max(0, Math.round(Number(valorPagoConfirmado) * 100))
    : 0;
  const pendenteFinanceiroCentavos = Math.max(
    0,
    totalFinanceiroCentavos - pagoFinanceiroCentavos,
  );
  const devolverFinanceiroCentavos = Math.max(
    0,
    pagoFinanceiroCentavos - totalFinanceiroCentavos,
  );
  const valorPago = pagoFinanceiroCentavos / 100;
  const valorPendente = pendenteFinanceiroCentavos / 100;
  const valorADevolver = devolverFinanceiroCentavos / 100;
  const situacaoFinanceira =
    devolverFinanceiroCentavos > 0
      ? "devolver"
      : pagoFinanceiroCentavos === 0
        ? "pendente"
        : pendenteFinanceiroCentavos > 0
          ? "parcial"
          : "pago";
  const nomesSituacaoFinanceira = {
    pendente: "Aguardando pagamento",
    pago: "Pagamento realizado",
    parcial: "Pagamento parcial",
    devolver: "Valor a devolver",
  };

  /* CÁLCULOS DO PAGAMENTO EM DINHEIRO */
  const pagamentoEmDinheiro = formaPagamento === "dinheiro";

  const valorRecebidoCentavos =
    pagamentoEmDinheiro && precisaTroco === "sim" && valorRecebido !== ""
      ? Math.round(Number(valorRecebido.replace(",", ".")) * 100)
      : 0;

  const valorRecebidoValido =
    pagamentoEmDinheiro &&
    valorPendente > 0 &&
    precisaTroco === "sim" &&
    valorRecebido !== "" &&
    Number.isFinite(valorRecebidoCentavos) &&
    valorRecebidoCentavos >= pendenteFinanceiroCentavos;

  const valorInsuficiente =
    pagamentoEmDinheiro &&
    valorPendente > 0 &&
    precisaTroco === "sim" &&
    valorRecebido !== "" &&
    valorRecebidoCentavos < pendenteFinanceiroCentavos;

  const trocoCentavos = valorRecebidoValido
    ? valorRecebidoCentavos - pendenteFinanceiroCentavos
    : 0;

  const valorTroco = trocoCentavos / 100;

  const valorFaltante = valorInsuficiente
    ? (pendenteFinanceiroCentavos - valorRecebidoCentavos) / 100
    : 0;

  /* SELECIONAR TIPO DE ATENDIMENTO */
  const selecionarTipoAtendimento = (tipo) => {
    const tipoValido = tiposAtendimento.some(
      (atendimento) => atendimento.id === tipo,
    );

    if (!tipoValido) {
      return;
    }

    setTipoAtendimento(tipo);
  };

  /* VERIFICAR HORÁRIO ORIGINAL DO PEDIDO */
  const horarioOriginalPedido =
    pedidoEmEdicao?.tipoAtendimento === "entrega" &&
    pedidoEmEdicao.status !== "Cancelado"
      ? (pedidoEmEdicao.horarioEntrega ?? "")
      : "";

  const antecedenciaMinutos =
    Number(configuracoes.atendimento?.antecedenciaMinutos) || 0;

  const atendeAntecedencia = (horario) => {
    const agora = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Sao_Paulo",
    }).format(new Date());
    const minutos = (texto) => {
      const [h, m] = texto.split(":").map(Number);
      return h * 60 + m;
    };
    return minutos(horario) - minutos(agora) >= antecedenciaMinutos;
  };

  const horarioPermitidoParaPedido = (horario) => {
    const horarioConfigurado = horariosDisponiveisEntrega.find(
      (item) => item.horario === horario,
    );

    if (!horarioConfigurado) {
      return false;
    }

    if (!pedidoEmEdicao && !atendeAntecedencia(horario)) {
      return false;
    }

    const mantendoHorarioOriginal =
      Boolean(pedidoEmEdicao) && horario === horarioOriginalPedido;

    const mantendoHorarioCancelado =
      Boolean(pedidoEmEdicao) &&
      statusPedido === "Cancelado" &&
      horario === pedidoEmEdicao.horarioEntrega;

    if (mantendoHorarioOriginal || mantendoHorarioCancelado) {
      return true;
    }

    return verificarDisponibilidadeHorario(horario, pedidos, horarios);
  };

  /* SELECIONAR HORÁRIO DE ENTREGA */
  const selecionarHorarioEntrega = (horario) => {
    if (tipoAtendimento !== "entrega") {
      return;
    }

    const disponivel = horarioPermitidoParaPedido(horario);

    if (!disponivel) {
      return;
    }

    setHorarioEntrega(horario);
  };

  /* CALCULAR A TAXA PELA DISTÂNCIA (API: faixas cadastradas e limite máximo) */
  const distanciaNumerica = Number(String(distanciaKm).replace(",", "."));
  const distanciaValida =
    String(distanciaKm).trim() !== "" &&
    Number.isFinite(distanciaNumerica) &&
    distanciaNumerica >= 0;

  useEffect(() => {
    if (tipoAtendimento !== "entrega" || !distanciaValida) {
      return undefined;
    }

    let cancelado = false;
    const temporizador = setTimeout(async () => {
      setSituacaoTaxa({ carregando: true, erro: "" });
      try {
        const calculo = await calcularTaxaEntrega(distanciaNumerica);
        if (cancelado) return;
        setValorTaxaEntrega(Number(calculo.valorTaxa).toFixed(2).replace(".", ","));
        setSituacaoTaxa({ carregando: false, erro: "" });
      } catch (falha) {
        if (cancelado) return;
        setValorTaxaEntrega("");
        setSituacaoTaxa({ carregando: false, erro: falha.message });
      }
    }, 350);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [tipoAtendimento, distanciaValida, distanciaNumerica]);

  const atualizarDistancia = (valor) => {
    const normalizado = valor.replace(".", ",");
    if (normalizado === "" || /^\d{0,2}(,\d{0,3})?$/.test(normalizado)) {
      setDistanciaKm(normalizado);
      if (normalizado === "") {
        setValorTaxaEntrega("");
        setSituacaoTaxa({ carregando: false, erro: "" });
      }
    }
  };

  /* SELECIONAR FORMA DE PAGAMENTO */
  const selecionarFormaPagamento = (forma) => {
    const formaValida = formasPagamento.some(
      (pagamento) => pagamento.id === forma,
    );

    if (!formaValida) {
      return;
    }

    if (formaPagamento !== forma) {
      setTipoCartaoDebito("");
      setPrecisaTroco("");
      setValorRecebido("");
    }

    setFormaPagamento(forma);
  };

  /* DEFINIR NECESSIDADE DE TROCO */
  const selecionarNecessidadeTroco = (opcao) => {
    if (!["sim", "nao"].includes(opcao)) {
      return;
    }

    setPrecisaTroco(opcao);

    if (opcao === "nao") {
      setValorRecebido("");
    }
  };

  /* ATUALIZAR VALOR EM DINHEIRO */
  const atualizarValorRecebido = (valor) => {
    const valorNormalizado = valor.replace(".", ",");

    const valorValido = /^\d{1,7}(,\d{0,2})?$/.test(valorNormalizado);

    if (valorNormalizado === "" || valorValido) {
      setValorRecebido(valorNormalizado);
    }
  };

  /* FORMATAR VALOR EM DINHEIRO */
  const formatarValorRecebido = () => {
    if (valorRecebido === "") {
      return;
    }

    const valorNumerico = Number(valorRecebido.replace(",", "."));

    if (!Number.isFinite(valorNumerico) || valorNumerico < 0) {
      setValorRecebido("");

      return;
    }

    setValorRecebido(valorNumerico.toFixed(2).replace(".", ","));
  };

  /* DEFINIR VALOR RÁPIDO PARA TROCO */
  const definirValorRapidoTroco = (valor) => {
    if (!Number.isFinite(valor) || valor < 0) {
      return;
    }

    setValorRecebido(valor.toFixed(2).replace(".", ","));
  };

  /* ATUALIZAR IDENTIFICADOR DA TRANSAÇÃO PIX */
  const atualizarIdentificadorPix = (valor) => {
    setIdentificadorPix(valor.slice(0, 100));
  };

  /* FORMATAR IDENTIFICADOR DA TRANSAÇÃO PIX */
  const formatarIdentificadorPix = () => {
    setIdentificadorPix(identificadorPix.trim());
  };

  /* LIMPAR IDENTIFICADOR DA TRANSAÇÃO PIX */
  const limparIdentificadorPix = () => {
    setIdentificadorPix("");
  };

  /* SELECIONAR TIPO DE CARTÃO DE DÉBITO */
  const selecionarTipoCartaoDebito = (tipo) => {
    if (formaPagamento !== "debito") {
      return;
    }

    const tipoValido = tiposCartaoDebito.some((cartao) => cartao.id === tipo);

    if (!tipoValido) {
      return;
    }

    setTipoCartaoDebito(tipo);
  };

  /* LIMPAR TIPO DE CARTÃO DE DÉBITO */
  const limparTipoCartaoDebito = () => {
    setTipoCartaoDebito("");
  };

  /* SELECIONAR SITUAÇÃO DO PAGAMENTO */
  const podeConfirmarPagamento =
    Boolean(formaPagamento) &&
    valorPendente > 0 &&
    itensPedido.length > 0 &&
    (formaPagamento !== "debito" || Boolean(tipoCartaoDebito)) &&
    (formaPagamento !== "dinheiro" ||
      precisaTroco === "nao" ||
      (precisaTroco === "sim" && valorRecebidoValido));

  const selecionarSituacaoPagamento = (situacao) => {
    if (situacao !== "pago" || !podeConfirmarPagamento) return;
    if (
      !window.confirm(
        `Confirma que recebeu ${formatarPreco(valorPendente)}? O pagamento será registrado como confirmado.`,
      )
    )
      return;
    setValorPagoConfirmado(totalFinanceiroCentavos / 100);
    setValorRecebido("");
    setPrecisaTroco("");
  };

  const confirmarDevolucao = () => {
    if (valorADevolver <= 0) return;
    if (
      !window.confirm(
        `Confirma que devolveu ${formatarPreco(valorADevolver)} ao cliente?`,
      )
    )
      return;
    setValorPagoConfirmado(totalFinanceiroCentavos / 100);
    setValorRecebido("");
    setPrecisaTroco("");
  };

  /* Controle do status */
  const selecionarStatusPedido = (status) => {
    if (
      !pedidoEmEdicao ||
      !statusDisponiveis.some((item) => item.id === status)
    ) {
      return;
    }
    setStatusPedido(status);
  };

  /* Observações do pedido */
  const atualizarObservacoesPedido = (valor) => {
    setObservacoesPedido(valor.slice(0, 500));
  };

  const limparObservacoesPedido = () => {
    setObservacoesPedido("");
  };

  /* 11. LIMPEZA DOS FILTROS */
  const limparFiltrosProdutos = () => {
    setPesquisaProduto("");
    setCategoriaProduto("todos");
  };

  /* Preparar dados do pedido */
  const prepararDadosPedido = () => {
    const atendimentoEntrega = tipoAtendimento === "entrega";
    const atendimentoRetirada = tipoAtendimento === "retirada";
    const pagamentoDinheiro = formaPagamento === "dinheiro";
    const pagamentoPix = formaPagamento === "pix";
    const pagamentoDebito = formaPagamento === "debito";

    const horarioAtual = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Sao_Paulo",
    }).format(new Date());

    const horarioPedido = atendimentoEntrega
      ? horarioEntrega
      : atendimentoRetirada
        ? horarioRetirada
        : pedidoEmEdicao?.horario || horarioAtual;

    return {
      // Dados do cliente
      clienteId: clienteId ?? null,
      cliente: nomeCliente.trim(),
      telefone: telefoneCliente.trim(),

      // Produtos
      itens: structuredClone(itensPedido),

      // Atendimento
      tipoAtendimento,
      horario: horarioPedido,
      horarioEntrega: atendimentoEntrega ? horarioEntrega : "",
      horarioRetirada: atendimentoRetirada ? horarioRetirada : "",

      enderecoEntrega: atendimentoEntrega
        ? {
            cep: enderecoEntrega.cep.trim(),
            rua: enderecoEntrega.rua.trim(),
            numero: enderecoEntrega.numero.trim(),
            bairro: enderecoEntrega.bairro.trim(),
            complemento: enderecoEntrega.complemento.trim(),
            referencia: enderecoEntrega.referencia.trim(),
            cidade: enderecoEntrega.cidade.trim(),
            estado: enderecoEntrega.estado.trim().toUpperCase(),
            distanciaKm: distanciaValida ? distanciaNumerica : null,
          }
        : null,

      taxaEntrega: atendimentoEntrega ? taxaEntrega : 0,

      // Pagamento
      formaPagamento,
      situacaoPagamento: situacaoFinanceira,
      valorPagoConfirmado: valorPago,
      valorPendente,
      valorADevolver,

      precisaTroco: pagamentoDinheiro ? precisaTroco : "",
      valorRecebido: pagamentoDinheiro ? valorRecebido : "",
      valorTroco: pagamentoDinheiro ? valorTroco : 0,
      identificadorPix: pagamentoPix ? identificadorPix.trim() : "",
      tipoCartaoDebito: pagamentoDebito ? tipoCartaoDebito : "",

      // Valores do pedido
      quantidadeTotal,
      subtotal,
      descontoTotalMarmitas,
      valor: valorTotal,

      // Observações e status
      observacoes: observacoesPedido.trim(),
      status: pedidoEmEdicao ? statusPedido : "Pendente",
    };
  };

  /* Validação e salvamento da edição */
  const mensagensErros = Object.values(errosValidacao);

  const avisoErro = (campo) =>
    errosValidacao[campo] ? (
      <p className="novo-pedido-validacao-erro" role="alert">
        ⚠ {errosValidacao[campo]}
      </p>
    ) : null;

  const validarCadastro = async (event) => {
    event.preventDefault();

    if (salvandoPedido) return;

    const erros = {};

    const telefoneNumeros = telefoneCliente.replace(/\D/g, "");

    const valorTaxa = Number(valorTaxaEntrega.replace(",", "."));

    // 01. DADOS DO CLIENTE

    if (!nomeCliente.trim()) {
      erros.nome = "Informe o nome do cliente.";
    }

    if (tipoAtendimento === "entrega") {
      if (!telefoneNumeros) {
        erros.telefone = "Informe o telefone do cliente para entrega.";
      } else if (![10, 11].includes(telefoneNumeros.length)) {
        erros.telefone = "Informe um telefone com DDD e 10 ou 11 dígitos.";
      }
    } else if (telefoneNumeros && ![10, 11].includes(telefoneNumeros.length)) {
      erros.telefone = "Complete o telefone com DDD ou deixe-o vazio.";
    }

    // 02. PRODUTOS
    if (!itensPedido.some((item) => item.quantidade > 0)) {
      erros.produtos = "Adicione pelo menos um produto ao pedido.";
    }

    const quantidadeMarmitas = (itens) =>
      (itens ?? []).reduce(
        (total, item) =>
          item.produtoId === ID_PRODUTO_MARMITA
            ? total + item.quantidade
            : total,
        0,
      );

    const quantidadeMarmitasAtual = quantidadeMarmitas(itensPedido);

    const quantidadeMarmitasOriginal = quantidadeMarmitas(
      pedidoEmEdicao?.itens,
    );

    if (
      !marmitaDisponivel &&
      quantidadeMarmitasAtual > quantidadeMarmitasOriginal
    ) {
      erros.produtos =
        "A Marmita do Dia não está disponível para novos pedidos.";
    }

    // 03. TIPO DE ATENDIMENTO

    if (!tipoAtendimento) {
      erros.atendimento = "Selecione Entrega, Retirada ou Consumo no local.";
    }

    // 04. ENTREGA

    if (tipoAtendimento === "entrega") {
      if (enderecoEntrega.cep && !/^\d{5}-\d{3}$/.test(enderecoEntrega.cep)) {
        erros.cep = "Complete o CEP com 8 dígitos ou deixe-o vazio.";
      }

      if (!enderecoEntrega.rua.trim()) {
        erros.rua = "Informe a rua ou avenida.";
      }

      if (!enderecoEntrega.numero.trim()) {
        erros.numero = "Informe o número ou S/N.";
      }

      if (!enderecoEntrega.bairro.trim()) {
        erros.bairro = "Informe o bairro.";
      }

      if (!horarioEntrega) {
        erros.horarioEntrega = "Selecione um horário de entrega disponível.";
      } else if (!horarioPermitidoParaPedido(horarioEntrega)) {
        erros.horarioEntrega =
          "O horário selecionado não está mais disponível.";
      }

      if (!enderecoEntrega.cidade.trim() || !/^[A-Za-z]{2}$/.test(enderecoEntrega.estado.trim())) {
        erros.cidade = "Informe a cidade e a UF (2 letras) do endereço.";
      }

      if (!distanciaValida) {
        erros.taxa = "Informe a distância da entrega em km.";
      } else if (situacaoTaxa.erro) {
        erros.taxa = situacaoTaxa.erro;
      } else if (
        situacaoTaxa.carregando ||
        !valorTaxaEntrega.trim() ||
        !Number.isFinite(valorTaxa) ||
        valorTaxa < 0
      ) {
        erros.taxa = "Aguarde o cálculo da taxa de entrega.";
      }
    }

    // 05. RETIRADA

    if (tipoAtendimento === "retirada" && !horarioRetirada) {
      erros.horarioRetirada = "Informe o horário previsto para retirada.";
    }

    // 06. FORMA DE PAGAMENTO

    if (!formaPagamento) {
      erros.pagamento = "Selecione uma forma de pagamento.";
    }

    if (formaPagamento === "debito" && valorPendente > 0 && !tipoCartaoDebito) {
      erros.debito = "Selecione o tipo de cartão de débito.";
    }

    // 07. PAGAMENTO EM DINHEIRO

    if (formaPagamento === "dinheiro" && valorPendente > 0) {
      if (!["sim", "nao"].includes(precisaTroco)) {
        erros.troco = "Informe se o cliente precisa de troco.";
      } else if (precisaTroco === "sim" && !valorRecebidoValido) {
        erros.valorRecebido =
          "Informe um valor válido, igual ou superior ao saldo pendente.";
      }
    }

    // 08. RESULTADO DA VALIDAÇÃO
    setErrosValidacao(erros);

    const formularioValido = Object.keys(erros).length === 0;

    if (formularioValido) {
      const editando = Boolean(pedidoEmEdicao);
      let sucesso = false;
      let resultadoSalvamento = null;

      try {
        const dadosPedido = prepararDadosPedido();

        setSalvandoPedido(true);
        resultadoSalvamento = editando
          ? await onSalvarEdicao?.(pedidoEmEdicao.id, dadosPedido)
          : await onCadastrarPedido?.(dadosPedido);
        sucesso = resultadoSalvamento === true;
      } catch (erro) {
        console.error(
          editando
            ? "Erro ao preparar ou salvar pedido:"
            : "Erro ao cadastrar pedido:",
          erro,
        );
      }

      if (sucesso) {
        fecharModal();
        return;
      }

      setSalvandoPedido(false);

      setErrosValidacao({
        salvamento:
          typeof resultadoSalvamento === "string"
            ? resultadoSalvamento
            : editando
              ? "Não foi possível salvar as alterações. Tente novamente."
              : "Não foi possível cadastrar o pedido. Tente novamente.",
      });

      requestAnimationFrame(() => {
        formularioRef.current
          ?.querySelector(".novo-pedido-validacao-resumo")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
      });

      return;
    }

    // 09. LOCALIZAR O PRIMEIRO CAMPO COM ERRO

    if (Object.keys(erros).length > 0) {
      const primeiroCampo = Object.keys(erros)[0];

      const alvos = {
        nome: "#novo-pedido-nome",
        telefone: "#novo-pedido-telefone",
        produtos: "[data-validacao='produtos']",
        atendimento: ".novo-pedido-atendimentos",
        cep: "#novo-pedido-cep",
        rua: "#novo-pedido-rua",
        numero: "#novo-pedido-numero",
        bairro: "#novo-pedido-bairro",
        horarioEntrega: ".novo-pedido-horarios-grid",
        taxa: "#novo-pedido-taxa",
        horarioRetirada: "#novo-pedido-horario-retirada",
        pagamento: ".novo-pedido-pagamentos",
        debito: ".novo-pedido-debito-opcoes",
        troco: ".novo-pedido-troco-opcoes",
        valorRecebido: "#novo-pedido-valor-recebido",
      };

      requestAnimationFrame(() => {
        const alvo =
          formularioRef.current?.querySelector(
            alvos[primeiroCampo] || ".novo-pedido-validacao-resumo",
          ) ||
          formularioRef.current?.querySelector(".novo-pedido-validacao-resumo");

        alvo?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        if (alvo?.matches("input, textarea, select")) {
          alvo.focus({ preventScroll: true });
        }
      });
    }
  };

  /* PROTEÇÃO CONTRA ALTERAÇÕES NÃO SALVAS */
  const solicitarFechamento = () => {
    if (possuiAlteracoesNaoSalvas) {
      const confirmarSaida = window.confirm(
        "Você possui alterações não salvas. Deseja sair do formulário e descartar essas informações?",
      );

      if (!confirmarSaida) {
        return;
      }
    }

    fecharModal();
  };

  /* 12. LIMPEZA E FECHAMENTO DO FORMULÁRIO */
  const fecharModal = () => {
    /* DADOS DO CLIENTE */
    setClienteId(null);
    setPesquisaCliente("");
    setNomeCliente("");
    setTelefoneCliente("");

    /* PRODUTOS DO PEDIDO */
    setPesquisaProduto("");
    setCategoriaProduto("todos");
    setItensPedido([]);

    /* TIPO DE ATENDIMENTO */
    setTipoAtendimento("");

    /* ENDEREÇO DE ENTREGA */
    setEnderecoEntrega({
      cep: "",
      rua: "",
      numero: "",
      bairro: "",
      complemento: "",
      referencia: "",
      cidade: enderecoLoja.cidade || "",
      estado: enderecoLoja.estado || "",
    });

    /* HORÁRIO DE ENTREGA */
    setHorarioEntrega("");

    /* HORÁRIO DE RETIRADA */
    setHorarioRetirada("");

    /* TAXA DE ENTREGA */
    setValorTaxaEntrega("");
    setDistanciaKm("");
    setSituacaoTaxa({ carregando: false, erro: "" });

    /* FORMA DE PAGAMENTO */
    setFormaPagamento("");

    /* PAGAMENTO EM DINHEIRO */
    setPrecisaTroco("");
    setValorRecebido("");

    /* PAGAMENTO VIA PIX */
    setIdentificadorPix("");

    /* PAGAMENTO POR CARTÃO */
    setTipoCartaoDebito("");

    /* SITUAÇÃO DO PAGAMENTO */
    setValorPagoConfirmado(0);
    setStatusPedido("Pendente");

    /* OBSERVAÇÕES DO PEDIDO */
    setObservacoesPedido("");

    setErrosValidacao({});

    /* FECHAR MODAL */
    onClose();
  };

  /* 13. INTERFACE DO FORMULÁRIO */
  return (
    <Modal
      aberto={aberto}
      titulo={
        pedidoEmEdicao
          ? `Editar Pedido - ${pedidoEmEdicao.id}`
          : "Cadastrar Novo Pedido"
      }
      tamanho="grande"
      onClose={solicitarFechamento}
    >
      <form
        className="novo-pedido-form"
        ref={formularioRef}
        noValidate
        onSubmit={validarCadastro}
      >
        {/* 01. DADOS DO CLIENTE */}

        <section className="novo-pedido-secao">
          <h3>01. Dados do Cliente</h3>

          <p>Informe os dados do cliente.</p>

          <div className="novo-pedido-cliente-vinculo">
            {clienteId ? (
              <div className="novo-pedido-cliente-selecionado">
                <div className="novo-pedido-cliente-avatar">✓</div>

                <div className="novo-pedido-cliente-info">
                  <strong>{clienteVinculado?.nome ?? nomeCliente}</strong>

                  <span>{clienteId} · Cliente vinculado</span>
                </div>

                <button
                  type="button"
                  className="novo-pedido-cliente-remover"
                  onClick={removerVinculoCliente}
                >
                  Remover vínculo
                </button>
              </div>
            ) : (
              <>
                <div className="novo-pedido-campo">
                  <label htmlFor="novo-pedido-pesquisa-cliente">
                    Buscar cliente cadastrado{" "}
                    <span className="novo-pedido-opcional">(Opcional)</span>
                  </label>

                  <input
                    id="novo-pedido-pesquisa-cliente"
                    type="search"
                    placeholder="Digite o nome, código ou telefone..."
                    value={pesquisaCliente}
                    onChange={(event) => setPesquisaCliente(event.target.value)}
                    autoComplete="off"
                  />
                </div>

                {pesquisaCliente.trim() && (
                  <div className="novo-pedido-clientes-resultados">
                    {clientesEncontrados.map((cliente) => (
                      <button
                        type="button"
                        key={cliente.id}
                        className="novo-pedido-cliente-resultado"
                        onClick={() => selecionarCliente(cliente)}
                      >
                        <div className="novo-pedido-cliente-avatar">
                          {cliente.nome
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((palavra) => palavra.charAt(0).toUpperCase())
                            .join("")}
                        </div>

                        <div className="novo-pedido-cliente-info">
                          <strong>{cliente.nome}</strong>

                          <span>
                            {cliente.id} ·{" "}
                            {formatarTelefone(cliente.telefone ?? "")}
                          </span>
                        </div>

                        <span className="novo-pedido-cliente-adicionar">+</span>
                      </button>
                    ))}

                    {clientesEncontrados.length === 0 && (
                      <p className="novo-pedido-cliente-sem-resultados">
                        Nenhum cliente encontrado. Preencha os dados manualmente
                        para continuar.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            <p className="novo-pedido-cliente-aviso">
              {clienteId
                ? "Este pedido será vinculado ao histórico do cliente."
                : "Você também pode realizar um pedido sem cadastrar o cliente."}
            </p>
          </div>

          <div className="novo-pedido-campos">
            {/* NOME DO CLIENTE */}

            <div className="novo-pedido-campo">
              <label htmlFor="novo-pedido-nome">
                Nome do cliente
                <span className="novo-pedido-obrigatorio"> *</span>
              </label>

              <input
                id="novo-pedido-nome"
                name="nomeCliente"
                type="text"
                placeholder="Digite o nome do cliente"
                value={nomeCliente}
                readOnly={Boolean(clienteId)}
                onChange={(event) => setNomeCliente(event.target.value)}
                autoComplete="off"
                maxLength={100}
                required
              />
              {avisoErro("nome")}
            </div>

            {/* TELEFONE DO CLIENTE */}

            <div className="novo-pedido-campo">
              <label htmlFor="novo-pedido-telefone">
                Telefone do cliente
                {tipoAtendimento === "entrega" ? (
                  <span className="novo-pedido-obrigatorio"> *</span>
                ) : (
                  <span className="novo-pedido-opcional"> (Opcional)</span>
                )}
              </label>

              <input
                id="novo-pedido-telefone"
                name="telefoneCliente"
                type="tel"
                inputMode="tel"
                placeholder="(51) 99999-9999"
                value={telefoneCliente}
                onChange={(event) =>
                  setTelefoneCliente(formatarTelefone(event.target.value))
                }
                autoComplete="off"
                maxLength={15}
                required={tipoAtendimento === "entrega"}
              />
              {avisoErro("telefone")}
            </div>
          </div>

          <p className="novo-pedido-campos-aviso">* Campo obrigatório.</p>
        </section>

        {/* 02. PRODUTOS DO PEDIDO */}

        <section className="novo-pedido-secao">
          <h3>02. Produtos do Pedido</h3>

          <p>Pesquise e selecione os produtos desejados.</p>

          {/* FILTROS DOS PRODUTOS */}

          <div className="novo-pedido-campos">
            <div className="novo-pedido-campo">
              <label htmlFor="novo-pedido-pesquisa-produto">
                Pesquisar produto
              </label>

              <input
                id="novo-pedido-pesquisa-produto"
                type="search"
                placeholder="Nome do produto..."
                value={pesquisaProduto}
                onChange={(event) => setPesquisaProduto(event.target.value)}
              />
            </div>

            <div className="novo-pedido-campo">
              <label htmlFor="novo-pedido-categoria">Categoria</label>

              <select
                id="novo-pedido-categoria"
                value={categoriaProduto}
                onChange={(event) => setCategoriaProduto(event.target.value)}
              >
                <option value="todos">Todas as categorias</option>

                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.icone} {categoria.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* CABEÇALHO DOS RESULTADOS */}

          <div className="novo-pedido-resultados">
            <span>{produtosFiltrados.length} produto(s) encontrado(s)</span>

            <button
              type="button"
              className="novo-pedido-limpar-filtros"
              onClick={limparFiltrosProdutos}
              disabled={!pesquisaProduto && categoriaProduto === "todos"}
            >
              Limpar filtros
            </button>
          </div>

          {/* LISTAGEM DOS PRODUTOS DISPONÍVEIS */}

          <div className="novo-pedido-lista-produtos">
            {produtosFiltrados.map((produto) => (
              <div className="novo-pedido-produto" key={produto.id}>
                <div className="novo-pedido-produto-info">
                  <strong>{produto.nome}</strong>

                  <span>
                    {categorias.find(
                      (categoria) => categoria.id === produto.categoria,
                    )?.nome || "Sem categoria"}
                  </span>

                  <span className="novo-pedido-produto-preco">
                    {formatarPreco(produto.preco)}
                  </span>

                  {produto.id === ID_PRODUTO_MARMITA &&
                    marmitaPublicada?.promocaoAtiva && (
                      <span className="novo-pedido-marmita-oferta">
                        A partir de {marmitaPublicada.quantidadeMinimaPromocao}
                        {" unidades: "}
                        {formatarPreco(marmitaPublicada.valorPromocional)}
                        {" cada"}
                      </span>
                    )}
                </div>

                <button
                  type="button"
                  className="novo-pedido-adicionar-produto"
                  onClick={() => adicionarProduto(produto)}
                  aria-label={`Adicionar ${produto.nome}`}
                >
                  + Adicionar
                </button>
              </div>
            ))}

            {/* NENHUM PRODUTO ENCONTRADO */}

            {produtosFiltrados.length === 0 && (
              <div className="novo-pedido-lista-vazia">
                Nenhum produto encontrado.
              </div>
            )}
          </div>

          {/* PRODUTOS SELECIONADOS */}

          <div className="novo-pedido-selecionados" data-validacao="produtos">
            <div className="novo-pedido-selecionados-titulo">
              <h4>Produtos Selecionados</h4>

              <span>{quantidadeTotal} unidade(s)</span>
            </div>

            {/* PEDIDO SEM PRODUTOS */}

            {itensPedido.length === 0 && (
              <div className="novo-pedido-lista-vazia">
                <span aria-hidden="true">🛒</span>

                <p>Nenhum produto adicionado ao pedido.</p>
              </div>
            )}

            {/* LISTAGEM DOS ITENS DO PEDIDO */}

            {itensPedido.map((item) => (
              <div className="novo-pedido-item" key={item.produtoId}>
                {/* INFORMAÇÕES DO PRODUTO */}

                <div className="novo-pedido-item-info">
                  <strong>{item.nome}</strong>

                  <div className="novo-pedido-marmita-precos">
                    {item.promocaoAplicada && (
                      <span className="novo-pedido-marmita-preco-original">
                        {formatarPreco(item.precoNormal)}
                      </span>
                    )}

                    <span
                      className={
                        item.promocaoAplicada
                          ? "novo-pedido-marmita-preco-promocional"
                          : ""
                      }
                    >
                      {formatarPreco(item.precoUnitario)} / unidade
                    </span>
                  </div>

                  {item.promocaoAplicada && (
                    <div className="novo-pedido-marmita-beneficio">
                      <span className="novo-pedido-marmita-badge">
                        ✓ Promoção aplicada
                      </span>

                      <span className="novo-pedido-marmita-economia">
                        Economia de {formatarPreco(item.descontoMarmita)}
                      </span>
                    </div>
                  )}
                </div>

                {/* CONTROLE DA QUANTIDADE */}

                <div className="novo-pedido-quantidade">
                  <button
                    type="button"
                    className="novo-pedido-quantidade-botao"
                    onClick={() => diminuirQuantidade(item.produtoId)}
                    aria-label={`Diminuir quantidade de ${item.nome}`}
                  >
                    −
                  </button>

                  <span className="novo-pedido-quantidade-valor">
                    {item.quantidade}
                  </span>

                  <button
                    type="button"
                    className="novo-pedido-quantidade-botao"
                    onClick={() => aumentarQuantidade(item.produtoId)}
                    disabled={
                      item.produtoId === ID_PRODUTO_MARMITA &&
                      !marmitaDisponivel
                    }
                    aria-label={`Aumentar quantidade de ${item.nome}`}
                  >
                    +
                  </button>
                </div>

                {/* SUBTOTAL DO PRODUTO */}

                <strong className="novo-pedido-item-subtotal">
                  {formatarPreco(
                    (Math.round(item.precoUnitario * 100) * item.quantidade) /
                      100,
                  )}
                </strong>

                {/* REMOVER PRODUTO */}

                <button
                  type="button"
                  className="novo-pedido-remover-produto"
                  onClick={() => removerProduto(item.produtoId)}
                  aria-label={`Remover ${item.nome} do pedido`}
                  title="Remover produto"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          {avisoErro("produtos")}
        </section>

        {/* 03. TIPO DE ATENDIMENTO */}

        <section className="novo-pedido-secao">
          <h3>03. Tipo de Atendimento</h3>

          <p>Informe como o pedido será atendido.</p>

          {/* SELEÇÃO DO TIPO DE ATENDIMENTO */}

          <div
            className="novo-pedido-atendimentos"
            role="group"
            aria-label="Tipo de atendimento"
          >
            {tiposAtendimento.map((atendimento) => (
              <button
                key={atendimento.id}
                type="button"
                className={`novo-pedido-atendimento ${
                  tipoAtendimento === atendimento.id ? "selecionado" : ""
                }`}
                onClick={() => selecionarTipoAtendimento(atendimento.id)}
                aria-pressed={tipoAtendimento === atendimento.id}
              >
                {/* INDICADOR DE SELEÇÃO */}

                <span
                  className="novo-pedido-atendimento-indicador"
                  aria-hidden="true"
                >
                  {tipoAtendimento === atendimento.id ? "✓" : ""}
                </span>

                {/* ÍCONE DO ATENDIMENTO */}

                <span
                  className="novo-pedido-atendimento-icone"
                  aria-hidden="true"
                >
                  {atendimento.icone}
                </span>

                {/* NOME DO ATENDIMENTO */}

                <strong>{atendimento.nome}</strong>

                {/* DESCRIÇÃO DO ATENDIMENTO */}

                <span className="novo-pedido-atendimento-descricao">
                  {atendimento.descricao}
                </span>
              </button>
            ))}
          </div>

          {avisoErro("atendimento")}

          {/* INFORMAÇÕES DO ATENDIMENTO SELECIONADO */}

          {tipoAtendimento && (
            <div className="novo-pedido-atendimento-info" aria-live="polite">
              <strong>
                ✓ Atendimento selecionado:{" "}
                {
                  tiposAtendimento.find(
                    (atendimento) => atendimento.id === tipoAtendimento,
                  )?.nome
                }
              </strong>

              {/* ENTREGA */}

              {tipoAtendimento === "entrega" && (
                <p>Informe o endereço e o horário desejado para a entrega.</p>
              )}

              {/* RETIRADA */}

              {tipoAtendimento === "retirada" && (
                <p>Informe o horário previsto para a retirada do pedido.</p>
              )}

              {/* CONSUMO NO LOCAL */}

              {tipoAtendimento === "local" && (
                <p>O pedido será consumido diretamente no estabelecimento.</p>
              )}
            </div>
          )}

          {/* ENDEREÇO DE ENTREGA */}

          {tipoAtendimento === "entrega" && (
            <div className="novo-pedido-endereco">
              {/* CABEÇALHO */}

              <div className="novo-pedido-endereco-cabecalho">
                <span className="novo-pedido-endereco-icone" aria-hidden="true">
                  📍
                </span>

                <div>
                  <h4>Endereço de Entrega</h4>

                  <p>Informe onde o pedido deverá ser entregue.</p>
                </div>
              </div>

              {/* CAMPOS DO ENDEREÇO */}

              <div className="novo-pedido-campos">
                {/* CEP */}

                <div className="novo-pedido-campo">
                  <label htmlFor="novo-pedido-cep">
                    CEP
                    <span className="novo-pedido-opcional"> (Opcional)</span>
                  </label>

                  <input
                    id="novo-pedido-cep"
                    name="cep"
                    type="text"
                    inputMode="numeric"
                    placeholder="00000-000"
                    value={enderecoEntrega.cep}
                    onChange={(event) =>
                      atualizarEnderecoEntrega("cep", event.target.value)
                    }
                    maxLength={9}
                    pattern="[0-9]{5}-[0-9]{3}"
                    autoComplete="postal-code"
                  />
                  {avisoErro("cep")}
                </div>

                {/* RUA OU AVENIDA */}

                <div className="novo-pedido-campo novo-pedido-campo-completo">
                  <label htmlFor="novo-pedido-rua">
                    Rua / Avenida
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>

                  <input
                    id="novo-pedido-rua"
                    name="rua"
                    type="text"
                    placeholder="Digite o nome da rua"
                    value={enderecoEntrega.rua}
                    onChange={(event) =>
                      atualizarEnderecoEntrega("rua", event.target.value)
                    }
                    maxLength={150}
                    autoComplete="address-line1"
                    required
                  />
                  {avisoErro("rua")}
                </div>

                {/* NÚMERO */}

                <div className="novo-pedido-campo">
                  <label htmlFor="novo-pedido-numero">
                    Número
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>

                  <input
                    id="novo-pedido-numero"
                    name="numero"
                    type="text"
                    placeholder="Ex.: 150 ou S/N"
                    value={enderecoEntrega.numero}
                    onChange={(event) =>
                      atualizarEnderecoEntrega("numero", event.target.value)
                    }
                    maxLength={20}
                    required
                  />
                  {avisoErro("numero")}
                </div>

                {/* BAIRRO */}

                <div className="novo-pedido-campo">
                  <label htmlFor="novo-pedido-bairro">
                    Bairro
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>

                  <input
                    id="novo-pedido-bairro"
                    name="bairro"
                    type="text"
                    placeholder="Digite o nome do bairro"
                    value={enderecoEntrega.bairro}
                    onChange={(event) =>
                      atualizarEnderecoEntrega("bairro", event.target.value)
                    }
                    maxLength={100}
                    required
                  />
                  {avisoErro("bairro")}
                </div>

                {/* COMPLEMENTO */}

                <div className="novo-pedido-campo novo-pedido-campo-completo">
                  <label htmlFor="novo-pedido-complemento">
                    Complemento
                    <span className="novo-pedido-opcional"> (Opcional)</span>
                  </label>

                  <input
                    id="novo-pedido-complemento"
                    name="complemento"
                    type="text"
                    placeholder="Apartamento, bloco, casa..."
                    value={enderecoEntrega.complemento}
                    onChange={(event) =>
                      atualizarEnderecoEntrega(
                        "complemento",
                        event.target.value,
                      )
                    }
                    maxLength={150}
                    autoComplete="address-line2"
                  />
                </div>

                {/* PONTO DE REFERÊNCIA */}

                <div className="novo-pedido-campo novo-pedido-campo-completo">
                  <label htmlFor="novo-pedido-referencia">
                    Ponto de referência
                    <span className="novo-pedido-opcional"> (Opcional)</span>
                  </label>

                  <textarea
                    id="novo-pedido-referencia"
                    name="referencia"
                    placeholder="Ex.: Próximo ao supermercado, portão azul..."
                    value={enderecoEntrega.referencia}
                    onChange={(event) =>
                      atualizarEnderecoEntrega("referencia", event.target.value)
                    }
                    rows={3}
                    maxLength={250}
                  />

                  <span className="novo-pedido-endereco-contador">
                    {enderecoEntrega.referencia.length}/250
                  </span>
                </div>

                <div className="novo-pedido-campo">
                  <label htmlFor="novo-pedido-cidade">
                    Cidade
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>
                  <input
                    id="novo-pedido-cidade"
                    name="cidade"
                    type="text"
                    value={enderecoEntrega.cidade}
                    onChange={(event) =>
                      atualizarEnderecoEntrega("cidade", event.target.value)
                    }
                    maxLength={100}
                    autoComplete="address-level2"
                  />
                  {avisoErro("cidade")}
                </div>

                <div className="novo-pedido-campo">
                  <label htmlFor="novo-pedido-estado">
                    UF
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>
                  <input
                    id="novo-pedido-estado"
                    name="estado"
                    type="text"
                    value={enderecoEntrega.estado}
                    onChange={(event) =>
                      atualizarEnderecoEntrega(
                        "estado",
                        event.target.value.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase(),
                      )
                    }
                    maxLength={2}
                    placeholder="RS"
                    autoComplete="address-level1"
                  />
                </div>
              </div>

              {/* AVISO DOS CAMPOS OBRIGATÓRIOS */}

              <p className="novo-pedido-endereco-aviso">
                <span className="novo-pedido-obrigatorio">*</span> Campos
                obrigatórios para entrega.
              </p>
            </div>
          )}

          {/* HORÁRIOS DE ENTREGA */}

          {tipoAtendimento === "entrega" && (
            <div className="novo-pedido-horarios">
              {/* CABEÇALHO DOS HORÁRIOS */}

              <div className="novo-pedido-horarios-cabecalho">
                <span className="novo-pedido-horarios-icone" aria-hidden="true">
                  🕒
                </span>

                <div>
                  <h4>Horários de Entrega</h4>

                  <p>Selecione um dos horários disponíveis.</p>
                </div>
              </div>

              {/* RESUMO DA CAPACIDADE */}

              <div className="novo-pedido-horarios-resumo">
                <div>
                  <span>Capacidade total</span>
                  <strong>{capacidadeHorarios.capacidade}</strong>
                </div>

                <div>
                  <span>Pedidos agendados</span>
                  <strong>{capacidadeHorarios.ocupados}</strong>
                </div>

                <div>
                  <span>Vagas disponíveis</span>
                  <strong>{capacidadeHorarios.vagasDisponiveis}</strong>
                </div>
              </div>

              {/* LISTAGEM DOS HORÁRIOS */}

              {horariosDisponiveisEntrega.length === 0 && (
                <p className="novo-pedido-validacao-erro" role="alert">
                  Nenhum horário de entrega está cadastrado. Configure os
                  horários na página Horários.
                </p>
              )}

              {horariosDisponiveisEntrega.length > 0 &&
                !horariosDisponiveisEntrega.some((item) => item.ativo) && (
                  <p className="novo-pedido-validacao-erro" role="alert">
                    Todos os horários de entrega estão desativados. Não é
                    possível realizar novas reservas.
                  </p>
                )}

              <div
                className="novo-pedido-horarios-grid"
                role="group"
                aria-label="Horários de entrega"
              >
                {horariosDisponiveisEntrega.map((item) => {
                  const horarioSelecionado = horarioEntrega === item.horario;

                  const horarioOriginal =
                    Boolean(pedidoEmEdicao) &&
                    item.horario === horarioOriginalPedido;

                  const horarioDisponivel = horarioPermitidoParaPedido(
                    item.horario,
                  );

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`novo-pedido-horario ${
                        horarioSelecionado ? "selecionado" : ""
                      } ${!horarioDisponivel ? "esgotado" : ""}`}
                      disabled={!horarioDisponivel}
                      title={
                        !horarioDisponivel
                          ? item.motivoIndisponivel ||
                            `Exige ${antecedenciaMinutos} min de antecedência`
                          : item.periodo === "JANTAR"
                            ? "Período do jantar"
                            : "Período do almoço"
                      }
                      aria-pressed={horarioSelecionado}
                      onClick={() => selecionarHorarioEntrega(item.horario)}
                    >
                      {/* INDICADOR DE SELEÇÃO */}

                      <span
                        className="novo-pedido-horario-indicador"
                        aria-hidden="true"
                      >
                        {!horarioDisponivel
                          ? "🔒"
                          : horarioSelecionado
                            ? "✓"
                            : ""}
                      </span>

                      {/* HORÁRIO */}

                      <strong className="novo-pedido-horario-valor">
                        {item.horario}
                      </strong>

                      {/* BARRA DE OCUPAÇÃO */}

                      <div
                        className="novo-pedido-horario-capacidade"
                        aria-hidden="true"
                      >
                        {Array.from({
                          length: Math.min(item.capacidade, 10),
                        }).map((_, indice) => (
                          <span
                            key={indice}
                            className={`novo-pedido-horario-vaga ${
                              indice <
                              Math.ceil(
                                (item.ocupados / item.capacidade) *
                                  Math.min(item.capacidade, 10),
                              )
                                ? "ocupada"
                                : ""
                            }`}
                          />
                        ))}
                      </div>

                      {/* QUANTIDADE DE PEDIDOS */}

                      <span className="novo-pedido-horario-ocupacao">
                        {item.ocupados} de {item.capacidade} pedidos
                      </span>

                      {/* DISPONIBILIDADE */}

                      <span className="novo-pedido-horario-status">
                        {horarioOriginal && !item.disponivel
                          ? "Horário original do pedido"
                          : !item.ativo
                            ? "Horário desativado"
                            : item.disponivel
                              ? `${item.vagasDisponiveis} vaga(s) disponível(is)`
                              : statusPedido === "Cancelado" &&
                                  horarioDisponivel
                                ? "Sem reserva (cancelado)"
                                : "Horário esgotado"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {avisoErro("horarioEntrega")}

              {/* LEGENDA */}

              <div className="novo-pedido-horarios-legenda">
                <span>
                  <i className="legenda-vaga-disponivel" />
                  Disponível
                </span>

                <span>
                  <i className="legenda-vaga-ocupada" />
                  Ocupado
                </span>

                <span>
                  <i className="legenda-vaga-esgotada" />
                  Esgotado
                </span>
              </div>

              {/* HORÁRIO SELECIONADO */}

              {horarioEntrega ? (
                <div
                  className="novo-pedido-horario-confirmacao"
                  aria-live="polite"
                >
                  <strong>✓ Horário selecionado: {horarioEntrega}</strong>

                  <button
                    type="button"
                    className="novo-pedido-limpar-filtros"
                    onClick={() => setHorarioEntrega("")}
                  >
                    Limpar
                  </button>
                </div>
              ) : (
                <p className="novo-pedido-horarios-aviso">
                  <span className="novo-pedido-obrigatorio">*</span> Selecione
                  um horário de entrega.
                </p>
              )}
            </div>
          )}

          {/* INFORMAÇÕES DA RETIRADA */}

          {tipoAtendimento === "retirada" && (
            <div className="novo-pedido-retirada">
              {/* CABEÇALHO */}

              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  🛍️
                </span>

                <div>
                  <h4>Informações da Retirada</h4>

                  <p>Informe quando o cliente buscará seu pedido.</p>
                </div>
              </div>

              {/* CAMPOS DA RETIRADA */}

              <div className="novo-pedido-campos">
                <div className="novo-pedido-campo novo-pedido-campo-completo">
                  <label htmlFor="novo-pedido-horario-retirada">
                    Horário previsto para retirada
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>

                  <input
                    id="novo-pedido-horario-retirada"
                    name="horarioRetirada"
                    type="time"
                    value={horarioRetirada}
                    onChange={(event) => setHorarioRetirada(event.target.value)}
                    required
                  />
                  {avisoErro("horarioRetirada")}
                </div>
              </div>

              {/* INFORMAÇÕES IMPORTANTES */}

              <div className="novo-pedido-modalidade-detalhes">
                <strong>🏪 Retirada no restaurante</strong>

                <p>
                  O cliente deverá buscar seu pedido diretamente no
                  estabelecimento.
                </p>

                <span className="novo-pedido-sem-taxa">
                  ✓ Sem taxa de entrega.
                </span>
              </div>

              {/* HORÁRIO SELECIONADO */}

              {horarioRetirada ? (
                <div
                  className="novo-pedido-horario-confirmacao"
                  aria-live="polite"
                >
                  <strong>✓ Retirada prevista para {horarioRetirada}.</strong>

                  <button
                    type="button"
                    className="novo-pedido-limpar-filtros"
                    onClick={() => setHorarioRetirada("")}
                  >
                    Limpar
                  </button>
                </div>
              ) : (
                <p className="novo-pedido-modalidade-aviso">
                  <span className="novo-pedido-obrigatorio">*</span> Informe o
                  horário previsto para retirada.
                </p>
              )}
            </div>
          )}

          {/* INFORMAÇÕES DO CONSUMO NO LOCAL */}

          {tipoAtendimento === "local" && (
            <div className="novo-pedido-consumo-local">
              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  🍽️
                </span>
                <div>
                  <h4>Informações do Consumo Local</h4>
                  <p>O pedido será identificado pelo nome do cliente.</p>
                </div>
              </div>

              <div className="novo-pedido-modalidade-detalhes">
                <strong>🍴 Atendimento no estabelecimento</strong>
                <p>
                  O pedido será preparado para consumo no próprio restaurante.
                </p>
                <span className="novo-pedido-sem-taxa">
                  ✓ Sem taxa de entrega.
                </span>
              </div>

              {nomeCliente.trim() ? (
                <div
                  className="novo-pedido-horario-confirmacao"
                  aria-live="polite"
                >
                  <strong>
                    ✓ Pedido identificado para: {nomeCliente.trim()}
                  </strong>
                </div>
              ) : (
                <p className="novo-pedido-modalidade-aviso">
                  <span className="novo-pedido-obrigatorio">*</span> Informe o
                  nome do cliente na seção Dados do Cliente.
                </p>
              )}
            </div>
          )}

          {/* TAXA DE ENTREGA */}

          {tipoAtendimento === "entrega" && (
            <div className="novo-pedido-taxa-entrega">
              {/* CABEÇALHO */}

              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  🛵
                </span>

                <div>
                  <h4>Taxa de Entrega</h4>

                  <p>Informe a distância para calcular a taxa.</p>
                </div>
              </div>

              {/* DISTÂNCIA E TAXA CALCULADA PELA API */}

              <div className="novo-pedido-campos">
                <div className="novo-pedido-campo novo-pedido-campo-completo">
                  <label htmlFor="novo-pedido-distancia">
                    Distância até o endereço (km)
                    <span className="novo-pedido-obrigatorio"> *</span>
                  </label>

                  <div className="novo-pedido-taxa-input">
                    <span className="novo-pedido-taxa-moeda">km</span>

                    <input
                      id="novo-pedido-distancia"
                      name="distanciaKm"
                      type="text"
                      inputMode="decimal"
                      placeholder="Ex.: 3,2"
                      value={distanciaKm}
                      onChange={(event) =>
                        atualizarDistancia(event.target.value)
                      }
                      maxLength={6}
                      autoComplete="off"
                      required
                    />
                    {avisoErro("taxa")}
                  </div>

                  <span className="novo-pedido-taxa-ajuda">
                    A taxa é calculada pela API conforme as faixas da loja
                    (entrega grátis até{" "}
                    {configuracoes.atendimento?.distanciaGratisKm || "4"} km,
                    máximo de{" "}
                    {configuracoes.atendimento?.distanciaMaximaKm || "7,5"} km).
                  </span>
                </div>
              </div>

              {situacaoTaxa.carregando && (
                <p className="novo-pedido-taxa-aviso" aria-live="polite">
                  Calculando a taxa de entrega...
                </p>
              )}

              {!situacaoTaxa.carregando && situacaoTaxa.erro && (
                <p className="novo-pedido-validacao-erro" role="alert">
                  ⚠ {situacaoTaxa.erro}
                </p>
              )}

              {!situacaoTaxa.carregando &&
                !situacaoTaxa.erro &&
                valorTaxaEntrega !== "" && (
                  <div
                    className="novo-pedido-taxa-confirmacao"
                    aria-live="polite"
                  >
                    <div>
                      <strong>
                        {taxaEntrega === 0
                          ? "✓ Entrega gratuita"
                          : "✓ Taxa de entrega aplicada"}
                      </strong>

                      <p>
                        Valor calculado pela API. O total final é sempre
                        confirmado pelo servidor.
                      </p>
                    </div>

                    <strong className="novo-pedido-taxa-valor">
                      {formatarPreco(taxaEntrega)}
                    </strong>
                  </div>
                )}
            </div>
          )}

          {/* AVISO DE SELEÇÃO OBRIGATÓRIA */}

          {!tipoAtendimento && (
            <p className="novo-pedido-atendimento-aviso">
              <span className="novo-pedido-obrigatorio">*</span> Selecione um
              tipo de atendimento para continuar.
            </p>
          )}
        </section>

        {/* 04. FORMA DE PAGAMENTO */}

        <section className="novo-pedido-secao">
          <h3>04. Forma de Pagamento</h3>

          <p>Selecione a forma de pagamento do pedido.</p>

          {/* SELEÇÃO DA FORMA DE PAGAMENTO */}

          <div
            className="novo-pedido-pagamentos"
            role="group"
            aria-label="Forma de pagamento"
          >
            {formasPagamento.map((pagamento) => (
              <button
                key={pagamento.id}
                type="button"
                className={`novo-pedido-pagamento ${
                  formaPagamento === pagamento.id ? "selecionado" : ""
                }`}
                onClick={() => selecionarFormaPagamento(pagamento.id)}
                aria-pressed={formaPagamento === pagamento.id}
              >
                {/* INDICADOR DE SELEÇÃO */}

                <span
                  className="novo-pedido-pagamento-indicador"
                  aria-hidden="true"
                >
                  {formaPagamento === pagamento.id ? "✓" : ""}
                </span>

                {/* ÍCONE */}

                <span
                  className="novo-pedido-pagamento-icone"
                  aria-hidden="true"
                >
                  {pagamento.icone}
                </span>

                {/* NOME */}

                <strong>{pagamento.nome}</strong>

                {/* DESCRIÇÃO */}

                <span className="novo-pedido-pagamento-descricao">
                  {pagamento.descricao}
                </span>
              </button>
            ))}
          </div>

          {/* INFORMAÇÕES DO PAGAMENTO SELECIONADO */}

          {formaPagamento && (
            <div className="novo-pedido-pagamento-info" aria-live="polite">
              <strong>
                ✓ Pagamento selecionado:{" "}
                {
                  formasPagamento.find(
                    (pagamento) => pagamento.id === formaPagamento,
                  )?.nome
                }
              </strong>

              <p>
                {
                  formasPagamento.find(
                    (pagamento) => pagamento.id === formaPagamento,
                  )?.descricao
                }
              </p>
            </div>
          )}

          {/* DETALHES DO PAGAMENTO EM DINHEIRO */}

          {formaPagamento === "dinheiro" && valorPendente > 0 && (
            <div className="novo-pedido-dinheiro">
              {/* CABEÇALHO DO PAGAMENTO */}

              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  💵
                </span>

                <div>
                  <h4>Pagamento em Dinheiro</h4>

                  <p>Informe se o cliente precisará de troco.</p>
                </div>
              </div>

              {/* VALOR TOTAL DO PEDIDO */}

              <div className="novo-pedido-dinheiro-total">
                <span>Saldo a receber</span>

                <strong>{formatarPreco(valorPendente)}</strong>
              </div>

              {/* NECESSIDADE DE TROCO */}

              <div className="novo-pedido-campo">
                <label id="novo-pedido-troco-label">
                  O cliente precisa de troco?
                  <span className="novo-pedido-obrigatorio"> *</span>
                </label>

                <div
                  className="novo-pedido-troco-opcoes"
                  role="group"
                  aria-labelledby="novo-pedido-troco-label"
                >
                  <button
                    type="button"
                    className={`novo-pedido-troco-opcao ${
                      precisaTroco === "nao" ? "selecionado" : ""
                    }`}
                    onClick={() => selecionarNecessidadeTroco("nao")}
                    aria-pressed={precisaTroco === "nao"}
                  >
                    <span aria-hidden="true">✓</span>
                    Não precisa de troco
                  </button>

                  <button
                    type="button"
                    className={`novo-pedido-troco-opcao ${
                      precisaTroco === "sim" ? "selecionado" : ""
                    }`}
                    onClick={() => selecionarNecessidadeTroco("sim")}
                    aria-pressed={precisaTroco === "sim"}
                  >
                    <span aria-hidden="true">💵</span>
                    Sim, precisa de troco
                  </button>
                </div>
              </div>

              {/* PAGAMENTO SEM TROCO */}

              {precisaTroco === "nao" && (
                <div
                  className="novo-pedido-troco-confirmacao"
                  aria-live="polite"
                >
                  <strong>✓ Pagamento sem necessidade de troco</strong>

                  <p>O cliente pagará o valor exato do saldo pendente.</p>
                </div>
              )}

              {/* PAGAMENTO COM TROCO */}

              {precisaTroco === "sim" && (
                <div className="novo-pedido-troco-detalhes">
                  {/* CAMPO DO VALOR EM DINHEIRO */}

                  <div className="novo-pedido-campo">
                    <label htmlFor="novo-pedido-valor-recebido">
                      Troco para quanto?
                      <span className="novo-pedido-obrigatorio"> *</span>
                    </label>

                    <div className="novo-pedido-taxa-input">
                      <span className="novo-pedido-taxa-moeda">R$</span>

                      <input
                        id="novo-pedido-valor-recebido"
                        name="valorRecebido"
                        type="text"
                        inputMode="decimal"
                        placeholder="0,00"
                        value={valorRecebido}
                        onChange={(event) =>
                          atualizarValorRecebido(event.target.value)
                        }
                        onBlur={formatarValorRecebido}
                        maxLength={10}
                        pattern="[0-9]+(,[0-9]{1,2})?"
                        autoComplete="off"
                        aria-invalid={valorInsuficiente}
                        required
                      />
                      {avisoErro("valorRecebido")}
                    </div>

                    <span className="novo-pedido-taxa-ajuda">
                      Informe o valor em dinheiro que o cliente utilizará para
                      pagar o pedido.
                    </span>
                  </div>

                  {/* VALORES RÁPIDOS */}

                  <div className="novo-pedido-troco-rapido">
                    <span>Valores rápidos</span>

                    <div className="novo-pedido-troco-rapido-botoes">
                      {[20, 50, 100, 200].map((valor) => (
                        <button
                          key={valor}
                          type="button"
                          disabled={valor < valorPendente}
                          onClick={() => definirValorRapidoTroco(valor)}
                          className={`novo-pedido-troco-rapido-botao ${
                            valorRecebidoCentavos === Math.round(valor * 100)
                              ? "selecionado"
                              : ""
                          }`}
                        >
                          R$ {valor}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* RESUMO DO TROCO */}

                  {valorRecebidoValido && (
                    <div
                      className="novo-pedido-troco-resumo"
                      aria-live="polite"
                    >
                      <div className="novo-pedido-troco-linha">
                        <span>Valor em dinheiro</span>

                        <strong>
                          {formatarPreco(valorRecebidoCentavos / 100)}
                        </strong>
                      </div>

                      <div className="novo-pedido-troco-linha">
                        <span>Saldo a receber</span>

                        <strong>{formatarPreco(valorPendente)}</strong>
                      </div>

                      <div className="novo-pedido-troco-resultado">
                        <span>Troco necessário</span>

                        <strong>{formatarPreco(valorTroco)}</strong>
                      </div>
                    </div>
                  )}

                  {/* AVISO DE VALOR INSUFICIENTE */}

                  {valorInsuficiente && (
                    <div className="novo-pedido-troco-erro" role="alert">
                      <strong>⚠ Valor insuficiente</strong>

                      <p>O valor informado é inferior ao saldo pendente.</p>

                      <span>
                        Valor faltante: {formatarPreco(valorFaltante)}
                      </span>
                    </div>
                  )}

                  {/* AVISO DE PREENCHIMENTO */}

                  {valorRecebido === "" && (
                    <p className="novo-pedido-troco-aviso">
                      <span className="novo-pedido-obrigatorio">*</span> Informe
                      o valor em dinheiro.
                    </p>
                  )}
                </div>
              )}

              {/* AVISO DE SELEÇÃO OBRIGATÓRIA */}

              {precisaTroco === "" && (
                <p className="novo-pedido-troco-aviso">
                  <span className="novo-pedido-obrigatorio">*</span> Informe se
                  o cliente precisará de troco.
                </p>
              )}
            </div>
          )}

          {/* DETALHES DO PAGAMENTO VIA PIX */}

          {formaPagamento === "pix" && (
            <div className="novo-pedido-pix">
              {/* CABEÇALHO DO PAGAMENTO */}

              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  📱
                </span>

                <div>
                  <h4>Pagamento via PIX</h4>

                  <p>Informações da transferência bancária.</p>
                </div>
              </div>

              {/* VALOR DO PAGAMENTO VIA PIX */}

              <div className="novo-pedido-pix-valor">
                <span>Valor a pagar via PIX</span>

                <strong>{formatarPreco(valorPendente)}</strong>

                <p>
                  Valor atualizado automaticamente conforme os produtos e a taxa
                  de entrega.
                </p>
              </div>

              {/* IDENTIFICADOR DA TRANSAÇÃO */}

              <div className="novo-pedido-campo">
                <label htmlFor="novo-pedido-identificador-pix">
                  Identificador da transação
                  <span className="novo-pedido-opcional"> (Opcional)</span>
                </label>

                <input
                  id="novo-pedido-identificador-pix"
                  name="identificadorPix"
                  type="text"
                  placeholder="Informe o código da transação"
                  value={identificadorPix}
                  onChange={(event) =>
                    atualizarIdentificadorPix(event.target.value)
                  }
                  onBlur={formatarIdentificadorPix}
                  maxLength={100}
                  autoComplete="off"
                  spellCheck={false}
                />

                <div className="novo-pedido-pix-campo-info">
                  <span>Utilizado para conferência do pagamento.</span>

                  <span>{identificadorPix.length}/100</span>
                </div>
              </div>

              {/* CONFIRMAÇÃO DO IDENTIFICADOR */}

              {identificadorPix.trim() !== "" && (
                <div className="novo-pedido-pix-confirmacao" aria-live="polite">
                  <div>
                    <strong>✓ Identificador informado</strong>

                    <p>{identificadorPix}</p>
                  </div>

                  <button
                    type="button"
                    className="novo-pedido-pix-limpar"
                    onClick={limparIdentificadorPix}
                  >
                    Limpar
                  </button>
                </div>
              )}

              {/* INFORMAÇÕES IMPORTANTES */}

              <div className="novo-pedido-pix-orientacoes">
                <div className="novo-pedido-pix-orientacoes-titulo">
                  <span aria-hidden="true">ℹ️</span>

                  <strong>Informações importantes</strong>
                </div>

                <p>
                  O pagamento deverá ser realizado utilizando os dados PIX do
                  restaurante.
                </p>

                <p>
                  A confirmação do pagamento deverá ser feita após a conferência
                  do recebimento.
                </p>
              </div>
            </div>
          )}

          {/* DETALHES DO PAGAMENTO POR CARTÃO */}

          {(formaPagamento === "credito" || formaPagamento === "debito") && (
            <div className="novo-pedido-cartao">
              {/* CABEÇALHO DO PAGAMENTO */}

              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  💳
                </span>

                <div>
                  <h4>
                    Pagamento no{" "}
                    {formaPagamento === "credito" ? "Crédito" : "Débito"}
                  </h4>

                  <p>Pagamento utilizando a máquina de cartões.</p>
                </div>
              </div>

              {/* VALOR DO PAGAMENTO */}

              <div className="novo-pedido-cartao-valor">
                <span>Valor a pagar no cartão</span>

                <strong>{formatarPreco(valorPendente)}</strong>

                <span className="novo-pedido-cartao-modalidade">
                  {formaPagamento === "credito" ? "Crédito à vista" : "Débito"}
                </span>

                <p>
                  Valor atualizado automaticamente conforme os produtos e a taxa
                  de entrega.
                </p>
              </div>

              {/* PAGAMENTO NO CRÉDITO */}

              {formaPagamento === "credito" && (
                <div className="novo-pedido-credito-informacao">
                  <span
                    className="novo-pedido-credito-icone"
                    aria-hidden="true"
                  >
                    ✓
                  </span>

                  <div>
                    <strong>Todas as bandeiras de crédito são aceitas</strong>

                    <p>
                      Nenhuma informação adicional sobre o cartão é necessária.
                    </p>
                  </div>
                </div>
              )}

              {/* PAGAMENTO NO DÉBITO */}

              {formaPagamento === "debito" && (
                <div className="novo-pedido-debito">
                  {/* TÍTULO DA SELEÇÃO */}

                  <div className="novo-pedido-debito-cabecalho">
                    <h4 id="novo-pedido-debito-titulo">
                      Tipo de cartão
                      <span className="novo-pedido-obrigatorio"> *</span>
                    </h4>

                    <p>
                      Selecione o tipo de cartão que será utilizado pelo
                      cliente.
                    </p>
                  </div>

                  {/* OPÇÕES DE CARTÃO */}

                  <div
                    className="novo-pedido-debito-opcoes"
                    role="group"
                    aria-labelledby="novo-pedido-debito-titulo"
                  >
                    {tiposCartaoDebito.map((tipo) => (
                      <button
                        key={tipo.id}
                        type="button"
                        className={`novo-pedido-debito-opcao ${
                          tipoCartaoDebito === tipo.id ? "selecionado" : ""
                        }`}
                        onClick={() => selecionarTipoCartaoDebito(tipo.id)}
                        aria-pressed={tipoCartaoDebito === tipo.id}
                      >
                        <span
                          className="novo-pedido-debito-indicador"
                          aria-hidden="true"
                        >
                          {tipoCartaoDebito === tipo.id ? "✓" : ""}
                        </span>

                        <div className="novo-pedido-debito-opcao-info">
                          <strong>{tipo.nome}</strong>

                          <span>{tipo.descricao}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* CONFIRMAÇÃO DO TIPO SELECIONADO */}

                  {tipoCartaoDebito !== "" && (
                    <div
                      className="novo-pedido-debito-confirmacao"
                      aria-live="polite"
                    >
                      <div>
                        <strong>✓ Tipo de cartão selecionado</strong>

                        <p>
                          {
                            tiposCartaoDebito.find(
                              (tipo) => tipo.id === tipoCartaoDebito,
                            )?.nome
                          }
                        </p>
                      </div>

                      <button
                        type="button"
                        className="novo-pedido-cartao-limpar"
                        onClick={limparTipoCartaoDebito}
                      >
                        Limpar
                      </button>
                    </div>
                  )}

                  {/* AVISO SOBRE A MAQUININHA NA TELE-ENTREGA */}

                  {tipoAtendimento === "entrega" && tipoCartaoDebito !== "" && (
                    <div
                      className="novo-pedido-debito-entrega"
                      aria-live="polite"
                    >
                      <div className="novo-pedido-debito-entrega-titulo">
                        <span aria-hidden="true">⚠️</span>

                        <strong>Atenção à tele-entrega</strong>
                      </div>

                      <p>
                        Verifique se a maquininha que será levada pelo
                        entregador aceita a modalidade selecionada.
                      </p>

                      <div className="novo-pedido-debito-entrega-tipo">
                        <span>Tipo de cartão:</span>

                        <strong>
                          {
                            tiposCartaoDebito.find(
                              (tipo) => tipo.id === tipoCartaoDebito,
                            )?.nome
                          }
                        </strong>
                      </div>
                    </div>
                  )}

                  {/* AVISO DE SELEÇÃO OBRIGATÓRIA */}

                  {tipoCartaoDebito === "" && (
                    <p className="novo-pedido-debito-aviso">
                      <span className="novo-pedido-obrigatorio">*</span>{" "}
                      Selecione o tipo de cartão para continuar.
                    </p>
                  )}
                </div>
              )}

              {/* INFORMAÇÕES IMPORTANTES */}

              <div className="novo-pedido-cartao-orientacoes">
                <div className="novo-pedido-cartao-orientacoes-titulo">
                  <span aria-hidden="true">ℹ️</span>

                  <strong>Informações importantes</strong>
                </div>

                <p>
                  Realize o pagamento utilizando uma máquina de cartões
                  compatível com a modalidade escolhida.
                </p>

                <p>
                  Confira a aprovação da transação antes de confirmar o
                  recebimento do pagamento.
                </p>
              </div>
            </div>
          )}

          {/* SITUAÇÃO DO PAGAMENTO */}

          {formaPagamento !== "" && (
            <div className="novo-pedido-situacao-pagamento">
              {/* CABEÇALHO DA SITUAÇÃO */}

              <div className="novo-pedido-modalidade-cabecalho">
                <span
                  className="novo-pedido-modalidade-icone"
                  aria-hidden="true"
                >
                  💰
                </span>

                <div>
                  <h4>Situação do Pagamento</h4>

                  <p>Informe a situação financeira do pedido.</p>
                </div>
              </div>

              {/* OPÇÕES DA SITUAÇÃO DO PAGAMENTO */}

              <div
                className="novo-pedido-situacoes-opcoes"
                role="group"
                aria-label="Situação do pagamento"
              >
                {situacoesPagamento.map((situacao) => (
                  <button
                    key={situacao.id}
                    type="button"
                    className={`novo-pedido-situacao-opcao ${situacao.id} ${
                      situacaoFinanceira === situacao.id ? "selecionado" : ""
                    }`}
                    onClick={() => selecionarSituacaoPagamento(situacao.id)}
                    aria-pressed={situacaoFinanceira === situacao.id}
                    disabled={
                      situacao.id === "pendente"
                        ? valorPago > 0
                        : !podeConfirmarPagamento ||
                          situacaoFinanceira === "parcial"
                    }
                  >
                    <span
                      className="novo-pedido-situacao-icone"
                      aria-hidden="true"
                    >
                      {situacao.icone}
                    </span>

                    <span className="novo-pedido-situacao-info">
                      <strong>{situacao.nome}</strong>

                      <span>{situacao.descricao}</span>
                    </span>

                    <span
                      className="novo-pedido-situacao-indicador"
                      aria-hidden="true"
                    >
                      {situacaoFinanceira === situacao.id ? "✓" : ""}
                    </span>
                  </button>
                ))}
              </div>

              {/* PAGAMENTO PENDENTE */}

              {situacaoFinanceira === "pendente" && (
                <div
                  className="novo-pedido-situacao-confirmacao pendente"
                  aria-live="polite"
                >
                  <strong>🕒 Pagamento pendente</strong>

                  <p>O recebimento do pagamento ainda não foi confirmado.</p>

                  {tipoAtendimento === "entrega" && (
                    <p>
                      O pagamento deverá ser conferido antes ou durante a
                      entrega.
                    </p>
                  )}

                  {tipoAtendimento === "retirada" && (
                    <p>
                      O pagamento deverá ser conferido antes ou durante a
                      retirada.
                    </p>
                  )}

                  {tipoAtendimento === "local" && (
                    <p>O pagamento deverá ser conferido no estabelecimento.</p>
                  )}
                </div>
              )}

              {/* PAGAMENTO REALIZADO */}

              {situacaoFinanceira === "pago" && (
                <div
                  className="novo-pedido-situacao-confirmacao pago"
                  aria-live="polite"
                >
                  <strong>✓ Pagamento informado como realizado</strong>

                  <p>
                    O funcionário confirmou o recebimento do valor total do
                    pedido.
                  </p>

                  <div className="novo-pedido-situacao-valor">
                    <span>Valor recebido</span>

                    <strong>{formatarPreco(valorPago)}</strong>
                  </div>
                </div>
              )}

              {/* PAGAMENTO PARCIAL E DEVOLUÇÃO */}
              {["parcial", "devolver"].includes(situacaoFinanceira) && (
                <div
                  className="novo-pedido-situacao-confirmacao pendente"
                  aria-live="polite"
                >
                  <strong>{nomesSituacaoFinanceira[situacaoFinanceira]}</strong>
                  <div className="novo-pedido-situacao-valor">
                    <span>Valor pago confirmado</span>
                    <strong>{formatarPreco(valorPago)}</strong>
                  </div>
                  <div className="novo-pedido-situacao-valor">
                    <span>
                      {situacaoFinanceira === "parcial"
                        ? "Saldo restante"
                        : "Valor a devolver"}
                    </span>
                    <strong>
                      {formatarPreco(
                        situacaoFinanceira === "parcial"
                          ? valorPendente
                          : valorADevolver,
                      )}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="novo-pedido-cadastrar"
                    disabled={
                      situacaoFinanceira === "parcial" &&
                      !podeConfirmarPagamento
                    }
                    onClick={
                      situacaoFinanceira === "parcial"
                        ? () => selecionarSituacaoPagamento("pago")
                        : confirmarDevolucao
                    }
                  >
                    {situacaoFinanceira === "parcial"
                      ? "Confirmar recebimento da diferença"
                      : "Confirmar devolução da diferença"}
                  </button>
                  <p>
                    Confirme somente após realizar a operação. O registro
                    é feito na API, sem transação bancária automática.
                  </p>
                </div>
              )}

              {/* ORIENTAÇÕES */}

              <div className="novo-pedido-situacao-orientacoes">
                <strong>ℹ️ Informações importantes</strong>

                <p>
                  Marque o pagamento como realizado somente após conferir o
                  recebimento.
                </p>

                <p>
                  A situação do pagamento é independente da situação operacional
                  do pedido.
                </p>
              </div>
            </div>
          )}

          {/* AVISO DE SELEÇÃO OBRIGATÓRIA */}

          {!formaPagamento && (
            <p className="novo-pedido-pagamento-aviso">
              <span className="novo-pedido-obrigatorio">*</span> Selecione uma
              forma de pagamento para continuar.
            </p>
          )}
        </section>

        {/* 05. OBSERVAÇÕES DO PEDIDO */}

        <section className="novo-pedido-secao">
          <h3>05. Observações</h3>

          <p>Informe detalhes adicionais do pedido, se necessário.</p>

          <div className="novo-pedido-observacoes">
            <div className="novo-pedido-modalidade-cabecalho">
              <span className="novo-pedido-modalidade-icone" aria-hidden="true">
                📝
              </span>

              <div>
                <h4>Observações do Pedido</h4>
                <p>
                  Registre instruções importantes para o preparo ou atendimento.
                </p>
              </div>
            </div>

            <div className="novo-pedido-campo">
              <label htmlFor="novo-pedido-observacoes">
                Observações
                <span className="novo-pedido-opcional"> (Opcional)</span>
              </label>

              <textarea
                id="novo-pedido-observacoes"
                name="observacoesPedido"
                placeholder="Ex.: Sem cebola, entregar no portão lateral..."
                value={observacoesPedido}
                onChange={(event) =>
                  atualizarObservacoesPedido(event.target.value)
                }
                rows={5}
                maxLength={500}
              />

              <div className="novo-pedido-observacoes-rodape">
                <span>Máximo de 500 caracteres.</span>

                <span>{observacoesPedido.length}/500</span>
              </div>
            </div>

            {observacoesPedido.trim() !== "" ? (
              <div className="novo-pedido-observacoes-confirmacao">
                <div className="novo-pedido-observacoes-confirmacao-topo">
                  <strong>✓ Observação preenchida</strong>

                  <button type="button" onClick={limparObservacoesPedido}>
                    Limpar
                  </button>
                </div>

                <p>{observacoesPedido}</p>
              </div>
            ) : (
              <p className="novo-pedido-observacoes-vazio">
                Nenhuma observação informada. Este campo é opcional.
              </p>
            )}
          </div>
        </section>

        {/* Status operacional — somente edição */}
        {pedidoEmEdicao && (
          <section className="novo-pedido-secao">
            <h3>Status do Pedido</h3>
            <p>Selecione a situação operacional atual do pedido.</p>
            <div
              className="novo-pedido-status-opcoes"
              role="group"
              aria-label="Selecionar status do pedido"
            >
              {statusDisponiveis.map((status) => {
                const selecionado = statusPedido === status.id;
                return (
                  <button
                    key={status.id}
                    type="button"
                    className={`novo-pedido-status-opcao ${status.classe} ${selecionado ? "selecionado" : ""}`}
                    onClick={() => selecionarStatusPedido(status.id)}
                    aria-pressed={selecionado}
                  >
                    <span
                      className="novo-pedido-status-icone"
                      aria-hidden="true"
                    >
                      {status.icone}
                    </span>
                    <span className="novo-pedido-status-info">
                      <strong>{status.nome}</strong>
                      <span>{status.descricao}</span>
                    </span>
                    <span
                      className="novo-pedido-status-indicador"
                      aria-hidden="true"
                    >
                      {selecionado ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="novo-pedido-status-resumo" aria-live="polite">
              <div className="novo-pedido-status-resumo-linha">
                <span>Status original</span>
                <strong>{pedidoEmEdicao.status ?? "Pendente"}</strong>
              </div>
              <div className="novo-pedido-status-resumo-linha">
                <span>Status selecionado</span>
                <strong>{statusPedido}</strong>
              </div>
              {statusPedido !== (pedidoEmEdicao.status ?? "Pendente") ? (
                <p className="novo-pedido-status-aviso">
                  A alteração será aplicada ao salvar o pedido.
                </p>
              ) : (
                <p className="novo-pedido-status-sem-alteracao">
                  Nenhuma alteração no status do pedido.
                </p>
              )}
            </div>
          </section>
        )}

        {/* Mensagens adicionais de validação */}
        {["pagamento", "debito", "troco"].map((campo) => (
          <div key={campo}>{avisoErro(campo)}</div>
        ))}

        {/* 06. RESUMO FINANCEIRO */}

        <section className="novo-pedido-resumo">
          <h3>Resumo do Pedido</h3>

          <div className="novo-pedido-resumo-linha">
            <span>Quantidade de produtos</span>

            <strong>{quantidadeTotal}</strong>
          </div>

          <div className="novo-pedido-resumo-linha">
            <span>Subtotal</span>

            <strong>{formatarPreco(subtotal)}</strong>
          </div>

          <div className="novo-pedido-resumo-linha">
            <span>Taxa de entrega</span>

            <strong>{formatarPreco(taxaEntrega)}</strong>
          </div>

          <div className="novo-pedido-resumo-total">
            <span>Valor total</span>

            <strong>{formatarPreco(valorTotal)}</strong>
          </div>

          {/* SITUAÇÃO FINANCEIRA DO PEDIDO */}

          {formaPagamento !== "" && (
            <div className="novo-pedido-resumo-pagamento">
              <div className="novo-pedido-resumo-linha">
                <span>Situação do pagamento</span>

                <strong
                  className={`novo-pedido-resumo-situacao ${situacaoFinanceira === "pago" ? "pago" : "pendente"}`}
                >
                  {nomesSituacaoFinanceira[situacaoFinanceira]}
                </strong>
              </div>

              <div className="novo-pedido-resumo-linha">
                <span>Valor pago</span>

                <strong className="novo-pedido-resumo-valor-pago">
                  {formatarPreco(valorPago)}
                </strong>
              </div>

              <div className="novo-pedido-resumo-linha">
                <span>Valor pendente</span>

                <strong
                  className={
                    valorPendente > 0 ? "novo-pedido-resumo-valor-pendente" : ""
                  }
                >
                  {formatarPreco(valorPendente)}
                </strong>
              </div>
              <div className="novo-pedido-resumo-linha">
                <span>Valor a devolver</span>
                <strong
                  className={
                    valorADevolver > 0
                      ? "novo-pedido-resumo-valor-pendente"
                      : ""
                  }
                >
                  {formatarPreco(valorADevolver)}
                </strong>
              </div>
            </div>
          )}
        </section>

        {/* 07. BOTÕES DE AÇÃO */}

        {/* Resultado da validação */}
        {mensagensErros.length > 0 && (
          <div className="novo-pedido-validacao-resumo" role="alert">
            <strong>
              {errosValidacao.salvamento
                ? "⚠ Falha no salvamento"
                : "⚠ Revise os campos do pedido"}
            </strong>
            <p>
              {errosValidacao.salvamento ||
                `${mensagensErros.length} pendência(s) encontrada(s). Corrija os campos indicados.`}
            </p>
          </div>
        )}

        <div className="novo-pedido-acoes">
          <button
            type="button"
            className="novo-pedido-cancelar"
            onClick={solicitarFechamento}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="novo-pedido-cadastrar"
            disabled={salvandoPedido}
          >
            {salvandoPedido
              ? "Salvando..."
              : pedidoEmEdicao
                ? "Salvar Alterações"
                : "Cadastrar Pedido"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default NovoPedidoModal;
