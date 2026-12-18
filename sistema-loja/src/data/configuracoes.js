/* 01. Dados do estabelecimento */

export const configuracoesIniciais = {
  estabelecimento: {
    nome: "Lelé da Cuca",
    responsavel: "",
    telefone: "",
    whatsapp: "",
    email: "",
    endereco: {
      cep: "",
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      estado: "",
      complemento: "",
    },
  },

  /* 02. Funcionamento (dias por período, como na API) */

  funcionamento: {
    almoco: {
      ativo: true,
      dias: { segunda: true, terca: true, quarta: true, quinta: true, sexta: true, sabado: false, domingo: false },
      inicio: "11:30",
      fim: "14:00",
      inicioWeb: "09:00",
      fimWeb: "14:00",
    },
    hamburgueres: {
      ativo: true,
      dias: { segunda: false, terca: false, quarta: true, quinta: true, sexta: true, sabado: false, domingo: false },
      inicio: "19:00",
      fim: "22:00",
      inicioWeb: "18:30",
      fimWeb: "22:00",
    },
    // União dos dias dos períodos (somente leitura, usada pelo painel)
    dias: { segunda: true, terca: true, quarta: true, quinta: true, sexta: true, sabado: false, domingo: false },
    fechamentoTemporario: false,
  },

  /* 03. Atendimento e entrega */

  atendimento: {
    entrega: true,
    retirada: true,
    local: true,
    pedidoMinimo: "0,00",
    distanciaGratisKm: "4",
    distanciaMaximaKm: "7,5",
    antecedenciaMinutos: "30",
    // Compatibilidade: a taxa real é calculada pela API conforme a distância (faixas).
    taxaEntrega: 0,
    pagamentos: {
      dinheiro: true,
      pix: true,
      debito: true,
      credito: true,
    },
  },
};

/* 04. Dias da semana */

export const diasSemana = [
  { id: "segunda", nome: "Segunda-feira", abreviacao: "Seg" },
  { id: "terca", nome: "Terça-feira", abreviacao: "Ter" },
  { id: "quarta", nome: "Quarta-feira", abreviacao: "Qua" },
  { id: "quinta", nome: "Quinta-feira", abreviacao: "Qui" },
  { id: "sexta", nome: "Sexta-feira", abreviacao: "Sex" },
  { id: "sabado", nome: "Sábado", abreviacao: "Sáb" },
  { id: "domingo", nome: "Domingo", abreviacao: "Dom" },
];

/* 05. Modalidades de atendimento */

export const modalidadesAtendimento = [
  {
    id: "entrega",
    nome: "Entrega",
    descricao: "Pedidos enviados ao endereço do cliente.",
    icone: "🚚",
  },
  {
    id: "retirada",
    nome: "Retirada",
    descricao: "Pedidos retirados no estabelecimento.",
    icone: "🛍",
  },
  {
    id: "local",
    nome: "Consumo no local",
    descricao: "Pedidos realizados presencialmente.",
    icone: "🍴",
  },
];

/* 06. Formas de pagamento */

export const formasPagamentoConfiguraveis = [
  { id: "dinheiro", nome: "Dinheiro" },
  { id: "pix", nome: "Pix" },
  { id: "debito", nome: "Cartão de débito" },
  { id: "credito", nome: "Cartão de crédito" },
];

/* 07. Estados brasileiros */

export const estadosBrasileiros = [
  { sigla: "AC", nome: "Acre" },
  { sigla: "AL", nome: "Alagoas" },
  { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" },
  { sigla: "BA", nome: "Bahia" },
  { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" },
  { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "GO", nome: "Goiás" },
  { sigla: "MA", nome: "Maranhão" },
  { sigla: "MT", nome: "Mato Grosso" },
  { sigla: "MS", nome: "Mato Grosso do Sul" },
  { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PA", nome: "Pará" },
  { sigla: "PB", nome: "Paraíba" },
  { sigla: "PR", nome: "Paraná" },
  { sigla: "PE", nome: "Pernambuco" },
  { sigla: "PI", nome: "Piauí" },
  { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RN", nome: "Rio Grande do Norte" },
  { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" },
  { sigla: "RR", nome: "Roraima" },
  { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" },
  { sigla: "SE", nome: "Sergipe" },
  { sigla: "TO", nome: "Tocantins" },
];
