export const pedidosIniciais = {
  loja: [],
  
  website: [
    {
      id: "WEB-001",
      dataCadastro: "2026-12-07T14:00:00.000Z",
      cliente: "Ana Oliveira",
      telefone: "(51) 99999-9999",

      horario: "11:30",
      status: "Pendente",
      dataFinalizacao: null,

      // ==========================================================
      // TIPO DE ATENDIMENTO
      // ==========================================================

      tipoAtendimento: "entrega",

      horarioEntrega: "11:30",
      horarioRetirada: "",

      // ==========================================================
      // PRODUTOS DO PEDIDO
      // ==========================================================

      itens: [
        {
          produtoId: "PROD-001",
          nome: "Marmita do Dia",
          precoUnitario: 25.0,
          quantidade: 1,
        },
        {
          produtoId: "PROD-025",
          nome: "Refrigerante",
          precoUnitario: 6.0,
          quantidade: 1,
        },
      ],

      // ==========================================================
      // ENDEREÇO DE ENTREGA
      // ==========================================================

      enderecoEntrega: {
        cep: "90000-000",
        rua: "Rua Exemplo",
        numero: "150",
        bairro: "Centro",
        complemento: "",
        referencia: "",
      },

      taxaEntrega: 1.9,

      // ==========================================================
      // PAGAMENTO
      // ==========================================================

      formaPagamento: "pix",
      situacaoPagamento: "pendente",

      precisaTroco: false,
      valorRecebido: "",
      identificadorPix: "",
      tipoCartaoDebito: "",

      // ==========================================================
      // OBSERVAÇÕES
      // ==========================================================

      observacoes: "",

      // ==========================================================
      // VALORES
      // ==========================================================

      subtotal: 31.0,
      valor: 32.9,
    },
  ],

  ifood: [
    {
      id: "IFO-001",
      dataCadastro: "2026-12-07T14:15:00.000Z",
      cliente: "João Pereira",
      horario: "11:45",
      valor: 52.9,
      status: "Pendente",
    },
    {
      id: "IFO-002",
      dataCadastro: "2026-12-06T14:30:00.000Z",
      cliente: "Fernanda Lima",
      horario: "12:15",
      valor: 29.9,
      status: "Em preparo",
    },
  ],

  "99food": [
    {
      id: "99F-001",
      dataCadastro: "2026-12-05T14:20:00.000Z",
      cliente: "Lucas Martins",
      horario: "12:00",
      valor: 41.9,
      status: "Pendente",
    },
    {
      id: "99F-002",
      dataCadastro: "2026-12-04T14:40:00.000Z",
      cliente: "Beatriz Almeida",
      horario: "12:30",
      valor: 36.5,
      status: "Pronto",
    },
  ],
};
