/* ==========================================================
   01. CATEGORIAS DOS PRODUTOS
========================================================== */

export const categoriasProdutos = [
  {
    id: "marmitas",
    nome: "Marmitas",
    icone: "🍱",
  },
  {
    id: "pratos-principais",
    nome: "Pratos Principais",
    icone: "🍽️",
  },
  {
    id: "hamburgueres",
    nome: "Hambúrgueres",
    icone: "🍔",
  },
  {
    id: "extras",
    nome: "Extras",
    icone: "🍟",
  },
  {
    id: "bebidas",
    nome: "Bebidas",
    icone: "🥤",
  },
  {
    id: "outros",
    nome: "Outros",
    icone: "🍰",
  },
];

/* ==========================================================
   02. PRODUTOS INICIAIS
========================================================== */

export const produtosIniciais = [
  /* ========================================================
     MARMITAS
  ======================================================== */

  {
    id: "PROD-001",
    nome: "Marmita do Dia",
    descricao: "Marmita conforme o cardápio do dia.",
    categoria: "marmitas",
    preco: 22.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  /* ========================================================
     PRATOS PRINCIPAIS
  ======================================================== */

  {
    id: "PROD-002",
    nome: "Ala Minuta de Frango",
    descricao: "Ala minuta com bife de frango.",
    categoria: "pratos-principais",
    preco: 32.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-003",
    nome: "Ala Minuta de Frango Acebolada",
    descricao: "Ala minuta com bife de frango acebolado.",
    categoria: "pratos-principais",
    preco: 35.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-004",
    nome: "Ala Minuta de Carne",
    descricao: "Ala minuta com carne bovina entrecôte.",
    categoria: "pratos-principais",
    preco: 38.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-005",
    nome: "Ala Minuta de Carne Acebolada",
    descricao: "Ala minuta com entrecôte acebolado.",
    categoria: "pratos-principais",
    preco: 41.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-006",
    nome: "Ala Minuta Vegetariana",
    descricao: "Versão vegetariana da ala minuta.",
    categoria: "pratos-principais",
    preco: 28.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-007",
    nome: "Ala Minuta Vegetariana Acebolada",
    descricao: "Versão vegetariana com cebola.",
    categoria: "pratos-principais",
    preco: 30.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-008",
    nome: "Parmegiana de Frango",
    descricao: "Frango empanado à parmegiana.",
    categoria: "pratos-principais",
    preco: 38.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-009",
    nome: "Parmegiana de Carne",
    descricao: "Carne bovina empanada à parmegiana.",
    categoria: "pratos-principais",
    preco: 45.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  /* ========================================================
     HAMBÚRGUERES
  ======================================================== */

  {
    id: "PROD-010",
    nome: "Hambúrguer Clássico",
    descricao: "Hambúrguer clássico da casa.",
    categoria: "hamburgueres",
    preco: 25.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-011",
    nome: "Hambúrguer Tradicional",
    descricao: "Hambúrguer tradicional da casa.",
    categoria: "hamburgueres",
    preco: 29.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-012",
    nome: "Tradicional + Pasta de Alho",
    descricao: "Hambúrguer tradicional com pasta de alho.",
    categoria: "hamburgueres",
    preco: 32.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-013",
    nome: "Hambúrguer Costela",
    descricao: "Hambúrguer de costela bovina.",
    categoria: "hamburgueres",
    preco: 36.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-014",
    nome: "Hambúrguer Especial",
    descricao: "Hambúrguer especial da casa.",
    categoria: "hamburgueres",
    preco: 39.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-015",
    nome: "Hambúrguer Frango Croc Croc",
    descricao: "Hambúrguer de frango empanado no panko.",
    categoria: "hamburgueres",
    preco: 33.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  /* ========================================================
     EXTRAS
  ======================================================== */

  {
    id: "PROD-016",
    nome: "Porção de Arroz",
    descricao: "Porção extra de arroz.",
    categoria: "extras",
    preco: 6.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-017",
    nome: "Porção de Feijão",
    descricao: "Porção extra de feijão.",
    categoria: "extras",
    preco: 6.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-018",
    nome: "Porção de Salada",
    descricao: "Porção extra de salada.",
    categoria: "extras",
    preco: 8.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-019",
    nome: "Porção de Batata Frita",
    descricao: "Porção extra de batata frita.",
    categoria: "extras",
    preco: 15.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-020",
    nome: "Bife Extra de Carne",
    descricao: "Porção extra de carne bovina.",
    categoria: "extras",
    preco: 15.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-021",
    nome: "Bife Extra de Carne Acebolada",
    descricao: "Porção extra de carne bovina acebolada.",
    categoria: "extras",
    preco: 17.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-022",
    nome: "Bife Extra de Frango",
    descricao: "Porção extra de frango.",
    categoria: "extras",
    preco: 12.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-023",
    nome: "Bife Extra de Frango Acebolada",
    descricao: "Porção extra de frango acebolado.",
    categoria: "extras",
    preco: 14.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-024",
    nome: "Ovo Extra",
    descricao: "Uma unidade de ovo extra.",
    categoria: "extras",
    preco: 3.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  /* ========================================================
     BEBIDAS
  ======================================================== */

  {
    id: "PROD-025",
    nome: "Refrigerante",
    descricao: "Refrigerante em lata.",
    categoria: "bebidas",
    preco: 6.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-026",
    nome: "Água Mineral",
    descricao: "Água mineral sem gás.",
    categoria: "bebidas",
    preco: 4.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-027",
    nome: "Água Mineral com Gás",
    descricao: "Água mineral com gás.",
    categoria: "bebidas",
    preco: 5.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  {
    id: "PROD-028",
    nome: "Suco",
    descricao: "Suco de frutas.",
    categoria: "bebidas",
    preco: 8.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },

  /* ========================================================
     OUTROS
  ======================================================== */

  {
    id: "PROD-029",
    nome: "Sobremesa do Dia",
    descricao: "Sobremesa conforme disponibilidade.",
    categoria: "outros",
    preco: 10.0,
    imagem: null,
    disponivel: true,
    ativo: true,
    destaque: false,
  },
];
