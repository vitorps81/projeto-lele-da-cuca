/* Configurações padrão */
export const configuracoesMarmita = {
  titulo: "Marmita do Dia",
  valorNormal: 22.00,
  quantidadeMinimaPromocao: 2,
  valorPromocional: 19.00,
  promocaoAtiva: false,
  horarioInicio: "11:30",
  horarioFim: "14:00"
};

export const statusMarmita = [
  { id: "preparacao", nome: "Em preparação" },
  { id: "publicado", nome: "Publicado" },
  { id: "encerrado", nome: "Encerrado" }
];

/* Compatibilidade temporária */
export const categoriasMarmita = [
  { id: "principal", nome: "Prato principal" },
  { id: "acompanhamento", nome: "Acompanhamento" }
];

/* Alimentos fixos */
export const alimentosFixosMarmita = [
  {
    id: "arroz",
    nome: "Arroz",
    fixo: true,
    disponivel: true,
    categoria: "acompanhamento",
    descricao: ""
  },
  {
    id: "feijao",
    nome: "Feijão",
    fixo: true,
    disponivel: true,
    categoria: "acompanhamento",
    descricao: ""
  }
];

export const criarAlimentosFixos = () =>
  alimentosFixosMarmita.map((item) => ({ ...item }));

/* Criação de cardápios */
export const criarMarmitaVazia = (
  data,
  valorNormal = configuracoesMarmita.valorNormal
) => ({
  id: Date.now(),
  data,
  titulo: configuracoesMarmita.titulo,
  descricao: "",
  observacoes: "",
  status: "preparacao",
  valorNormal,
  promocaoAtiva: false,
  quantidadeMinimaPromocao:
    configuracoesMarmita.quantidadeMinimaPromocao,
  valorPromocional:
    configuracoesMarmita.valorPromocional,
  itens: criarAlimentosFixos(),
  publicacao: null
});

export const copiarMarmita = (marmita, novaData) => {
  const novaMarmita = criarMarmitaVazia(
    novaData,
    marmita.valorNormal ?? configuracoesMarmita.valorNormal
  );

  return {
    ...novaMarmita,
    quantidadeMinimaPromocao:
      marmita.quantidadeMinimaPromocao ??
      configuracoesMarmita.quantidadeMinimaPromocao,
    valorPromocional:
      marmita.valorPromocional ??
      configuracoesMarmita.valorPromocional,
    itens: [
      ...criarAlimentosFixos(),
      ...marmita.itens
        .filter((item) => !item.fixo)
        .map((item) => ({
          ...item,
          id: crypto.randomUUID(),
          fixo: false,
          disponivel: true
        }))
    ]
  };
};

/* Cardápios demonstrativos */
export const marmitasIniciais = [
  {
    id: 1,
    data: "2026-11-25",
    titulo: "Marmita do Dia",
    descricao: "",
    observacoes: "Cardápio sujeito à disponibilidade.",
    status: "encerrado",
    valorNormal: 22.00,
    promocaoAtiva: true,
    quantidadeMinimaPromocao: 2,
    valorPromocional: 19.00,
    publicacao: null,
    itens: [
      ...criarAlimentosFixos(),
      {
        id: 3,
        nome: "Frango grelhado",
        fixo: false,
        disponivel: true,
        categoria: "principal",
        descricao: ""
      },
      {
        id: 4,
        nome: "Carne acebolada",
        fixo: false,
        disponivel: true,
        categoria: "principal",
        descricao: ""
      },
      {
        id: 5,
        nome: "Batata frita",
        fixo: false,
        disponivel: false,
        categoria: "acompanhamento",
        descricao: ""
      }
    ]
  },
  {
    id: 2,
    data: "2026-11-26",
    titulo: "Marmita do Dia",
    descricao: "",
    observacoes: "",
    status: "preparacao",
    valorNormal: 22.00,
    promocaoAtiva: false,
    quantidadeMinimaPromocao: 2,
    valorPromocional: 19.00,
    publicacao: null,
    itens: [
      ...criarAlimentosFixos(),
      {
        id: 6,
        nome: "Frango grelhado",
        fixo: false,
        disponivel: true,
        categoria: "principal",
        descricao: ""
      },
      {
        id: 7,
        nome: "Massa ao alho e óleo",
        fixo: false,
        disponivel: true,
        categoria: "acompanhamento",
        descricao: ""
      },
      {
        id: 8,
        nome: "Salada",
        fixo: false,
        disponivel: true,
        categoria: "acompanhamento",
        descricao: ""
      }
    ]
  }
];
