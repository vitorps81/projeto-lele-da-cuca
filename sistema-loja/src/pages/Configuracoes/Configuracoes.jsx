import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../hooks/useTheme";
import useConfiguracoes from "../../contexts/useConfiguracoes.js";

import {
  configuracoesIniciais,
  diasSemana,
  modalidadesAtendimento,
  formasPagamentoConfiguraveis,
  estadosBrasileiros,
} from "../../data/configuracoes.js";

import {
  formatarTelefoneConfiguracao,
  formatarCepConfiguracao,
  validarEstabelecimento,
  validarFuncionamento,
  validarAtendimento,
  possuiAlteracoesConfiguracao,
} from "../../services/configuracoesService.js";

import "./Configuracoes.css";

/* 01. Categorias */

const CATEGORIAS = [
  {
    id: "estabelecimento",
    nome: "Estabelecimento",
    icone: "▣",
    descricao: "Informações gerais do restaurante.",
  },
  {
    id: "funcionamento",
    nome: "Funcionamento",
    icone: "◷",
    descricao: "Dias e períodos de atendimento.",
  },
  {
    id: "atendimento",
    nome: "Atendimento e entrega",
    icone: "⇄",
    descricao: "Modalidades, distâncias e formas de pagamento.",
  },
  {
    id: "conta",
    nome: "Conta e segurança",
    icone: "♙",
    descricao: "Gerenciamento do acesso ao sistema.",
  },
  {
    id: "aparencia",
    nome: "Aparência",
    icone: "◐",
    descricao: "Personalização da interface.",
  },
  {
    id: "dispositivos",
    nome: "Dispositivos",
    icone: "▤",
    descricao: "Impressoras e dispositivos externos.",
  },
];

const VALIDADORES = {
  estabelecimento: validarEstabelecimento,
  funcionamento: validarFuncionamento,
  atendimento: validarAtendimento,
};


/* 02. Componentes auxiliares */

function CampoConfiguracao({
  nome,
  titulo,
  valor,
  onChange,
  erro,
  tipo = "text",
  placeholder = "",
  obrigatorio = false,
  desabilitado = false,
  maxLength,
  inputMode,
  classe = "",
}) {
  const id = `config-campo-${nome}`;

  return (
    <div className={`config-campo ${classe}`}>
      <label htmlFor={id}>
        {titulo}
        {obrigatorio && (
          <span className="config-obrigatorio"> *</span>
        )}
      </label>

      <input
        id={id}
        type={tipo}
        value={valor ?? ""}
        placeholder={placeholder}
        disabled={desabilitado}
        maxLength={maxLength}
        inputMode={inputMode}
        required={obrigatorio}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? `${id}-erro` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />

      {erro && (
        <span id={`${id}-erro`} className="config-erro">
          {erro}
        </span>
      )}
    </div>
  );
}

function Alternador({
  titulo,
  descricao,
  ativo,
  onChange,
  desabilitado = false,
}) {
  return (
    <div className="config-alternador-linha">
      <div className="config-alternador-info">
        <strong>{titulo}</strong>

        {descricao && <span>{descricao}</span>}
      </div>

      <button
        type="button"
        role="switch"
        aria-label={titulo}
        aria-checked={ativo}
        disabled={desabilitado}
        className={`config-switch ${ativo ? "ativo" : ""}`}
        onClick={() => onChange(!ativo)}
      >
        <span />
      </button>
    </div>
  );
}

function SecaoConfiguracao({ titulo, descricao, children }) {
  return (
    <section className="config-secao">
      <div className="config-secao-cabecalho">
        <h3>{titulo}</h3>
        {descricao && <p>{descricao}</p>}
      </div>

      {children}
    </section>
  );
}

function AvisoConfiguracao({ children }) {
  return (
    <div className="config-aviso">
      <span aria-hidden="true">ⓘ</span>
      <p>{children}</p>
    </div>
  );
}

/* 03. Estabelecimento */

function Estabelecimento({ dados, atualizar, erros }) {
  const atualizarEndereco = (campo, valor) => {
    atualizar("endereco", {
      ...dados.endereco,
      [campo]: valor,
    });
  };

  return (
    <>
      <SecaoConfiguracao
        titulo="Informações gerais"
        descricao="Identificação e contatos do estabelecimento."
      >
        <div className="config-grid">
          <CampoConfiguracao
            nome="nome"
            titulo="Nome do estabelecimento"
            valor={dados.nome}
            erro={erros.nome}
            obrigatorio
            maxLength={100}
            onChange={(valor) => atualizar("nome", valor)}
          />

          <CampoConfiguracao
            nome="responsavel"
            titulo="Nome do responsável"
            valor={dados.responsavel}
            placeholder="Nome completo"
            maxLength={100}
            onChange={(valor) => atualizar("responsavel", valor)}
          />

          <CampoConfiguracao
            nome="telefone"
            titulo="Telefone"
            tipo="tel"
            valor={formatarTelefoneConfiguracao(dados.telefone)}
            erro={erros.telefone}
            placeholder="(00) 0000-0000"
            onChange={(valor) =>
              atualizar(
                "telefone",
                valor.replace(/\D/g, "").slice(0, 11),
              )
            }
          />

          <CampoConfiguracao
            nome="whatsapp"
            titulo="WhatsApp"
            tipo="tel"
            valor={formatarTelefoneConfiguracao(dados.whatsapp)}
            erro={erros.whatsapp}
            placeholder="(00) 00000-0000"
            onChange={(valor) =>
              atualizar(
                "whatsapp",
                valor.replace(/\D/g, "").slice(0, 11),
              )
            }
          />

          <CampoConfiguracao
            nome="email"
            titulo="E-mail comercial"
            tipo="email"
            valor={dados.email}
            erro={erros.email}
            classe="config-campo-completo"
            placeholder="contato@exemplo.com"
            onChange={(valor) => atualizar("email", valor)}
          />
        </div>
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Endereço do estabelecimento"
        descricao="Localização e informações comerciais."
      >
        <div className="config-grid">
          <CampoConfiguracao
            nome="cep"
            titulo="CEP"
            valor={formatarCepConfiguracao(dados.endereco.cep)}
            erro={erros.cep}
            placeholder="00000-000"
            inputMode="numeric"
            onChange={(valor) =>
              atualizarEndereco(
                "cep",
                valor.replace(/\D/g, "").slice(0, 8),
              )
            }
          />

          <CampoConfiguracao
            nome="rua"
            titulo="Rua"
            valor={dados.endereco.rua}
            onChange={(valor) => atualizarEndereco("rua", valor)}
          />

          <CampoConfiguracao
            nome="numero"
            titulo="Número"
            valor={dados.endereco.numero}
            onChange={(valor) => atualizarEndereco("numero", valor)}
          />

          <CampoConfiguracao
            nome="bairro"
            titulo="Bairro"
            valor={dados.endereco.bairro}
            onChange={(valor) => atualizarEndereco("bairro", valor)}
          />

          <CampoConfiguracao
            nome="cidade"
            titulo="Cidade"
            valor={dados.endereco.cidade}
            onChange={(valor) => atualizarEndereco("cidade", valor)}
          />

          <div className="config-campo">
            <label htmlFor="config-estado">Estado</label>

            <select
              id="config-estado"
              value={dados.endereco.estado}
              aria-invalid={Boolean(erros.estado)}
              onChange={(event) =>
                atualizarEndereco("estado", event.target.value)
              }
            >
              <option value="">Selecione o estado</option>

              {estadosBrasileiros.map((estado) => (
                <option key={estado.sigla} value={estado.sigla}>
                  {estado.nome}
                </option>
              ))}
            </select>

            {erros.estado && (
              <span className="config-erro">{erros.estado}</span>
            )}
          </div>

          <CampoConfiguracao
            nome="complemento"
            titulo="Complemento"
            valor={dados.endereco.complemento}
            classe="config-campo-completo"
            onChange={(valor) =>
              atualizarEndereco("complemento", valor)
            }
          />
        </div>
      </SecaoConfiguracao>
    </>
  );
}

/* 04. Funcionamento */

function Funcionamento({ dados, atualizar, erros }) {
  const atualizarPeriodo = (periodo, campo, valor) => {
    atualizar(periodo, {
      ...dados[periodo],
      [campo]: valor,
    });
  };

  return (
    <>
      <SecaoConfiguracao
        titulo="Períodos de atendimento"
        descricao="Configure os dias e horários de cada período. O almoço e o jantar podem ter dias diferentes."
      >
        {[
          { id: "almoco", nome: "Almoço", icone: "☀" },
          { id: "hamburgueres", nome: "Jantar (hambúrgueres)", icone: "☾" },
        ].map((periodo) => (
          <div className="config-periodo" key={periodo.id}>
            <div className="config-periodo-cabecalho">
              <span
                className="config-periodo-icone"
                aria-hidden="true"
              >
                {periodo.icone}
              </span>

              <Alternador
                titulo={periodo.nome}
                descricao={
                  dados[periodo.id].ativo
                    ? "Período habilitado"
                    : "Período desabilitado"
                }
                ativo={dados[periodo.id].ativo}
                onChange={(valor) =>
                  atualizarPeriodo(periodo.id, "ativo", valor)
                }
              />
            </div>

            <div className="config-dias">
              {diasSemana.map((dia) => (
                <button
                  key={dia.id}
                  type="button"
                  title={dia.nome}
                  aria-label={`${periodo.nome}: ${dia.nome}`}
                  aria-pressed={dados[periodo.id].dias[dia.id]}
                  disabled={!dados[periodo.id].ativo}
                  className={`config-dia ${
                    dados[periodo.id].dias[dia.id] ? "ativo" : ""
                  }`}
                  onClick={() =>
                    atualizarPeriodo(periodo.id, "dias", {
                      ...dados[periodo.id].dias,
                      [dia.id]: !dados[periodo.id].dias[dia.id],
                    })
                  }
                >
                  {dia.abreviacao}
                </button>
              ))}
            </div>

            {erros[`${periodo.id}Dias`] && (
              <span className="config-erro">{erros[`${periodo.id}Dias`]}</span>
            )}

            <div className="config-grid">
              <CampoConfiguracao
                nome={`${periodo.id}Inicio`}
                titulo="Abertura"
                tipo="time"
                valor={dados[periodo.id].inicio}
                erro={erros[`${periodo.id}Inicio`]}
                desabilitado={!dados[periodo.id].ativo}
                onChange={(valor) =>
                  atualizarPeriodo(periodo.id, "inicio", valor)
                }
              />

              <CampoConfiguracao
                nome={`${periodo.id}Fim`}
                titulo="Encerramento"
                tipo="time"
                valor={dados[periodo.id].fim}
                erro={erros[`${periodo.id}Fim`]}
                desabilitado={!dados[periodo.id].ativo}
                onChange={(valor) =>
                  atualizarPeriodo(periodo.id, "fim", valor)
                }
              />

              <CampoConfiguracao
                nome={`${periodo.id}InicioWeb`}
                titulo="Pedidos pelo site: início"
                tipo="time"
                valor={dados[periodo.id].inicioWeb}
                erro={erros[`${periodo.id}Web`]}
                desabilitado={!dados[periodo.id].ativo}
                onChange={(valor) =>
                  atualizarPeriodo(periodo.id, "inicioWeb", valor)
                }
              />

              <CampoConfiguracao
                nome={`${periodo.id}FimWeb`}
                titulo="Pedidos pelo site: fim"
                tipo="time"
                valor={dados[periodo.id].fimWeb}
                desabilitado={!dados[periodo.id].ativo}
                onChange={(valor) =>
                  atualizarPeriodo(periodo.id, "fimWeb", valor)
                }
              />
            </div>
          </div>
        ))}

        {erros.periodos && (
          <span className="config-erro">{erros.periodos}</span>
        )}
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Fechamento temporário"
        descricao="Controle situações excepcionais de funcionamento."
      >
        <div className="config-opcao">
          <Alternador
            titulo="Pausar pedidos pelo site"
            descricao="O Web Site App deixa de aceitar novos pedidos. Os horários são preservados."
            ativo={dados.fechamentoTemporario}
            onChange={(valor) =>
              atualizar("fechamentoTemporario", valor)
            }
          />
        </div>

        {dados.fechamentoTemporario && (
          <div className="config-alerta">
            Os pedidos pelo site estão pausados.
          </div>
        )}

        <AvisoConfiguracao>
          Para feriados ou horários especiais de uma data específica, use as exceções
          de funcionamento. A pausa não fecha a loja no iFood nem no 99Food.
        </AvisoConfiguracao>
      </SecaoConfiguracao>
    </>
  );
}

function Atendimento({ dados, atualizar, erros }) {
  return (
    <>
      <SecaoConfiguracao
        titulo="Modalidades de atendimento"
        descricao="Defina os tipos de atendimento oferecidos."
      >
        <div className="config-lista-opcoes">
          {modalidadesAtendimento.map((modalidade) => (
            <div className="config-opcao" key={modalidade.id}>
              <span
                className="config-opcao-icone"
                aria-hidden="true"
              >
                {modalidade.icone}
              </span>

              <Alternador
                titulo={modalidade.nome}
                descricao={modalidade.descricao}
                ativo={dados[modalidade.id]}
                onChange={(valor) =>
                  atualizar(modalidade.id, valor)
                }
              />
            </div>
          ))}
        </div>

        {erros.modalidades && (
          <span className="config-erro">{erros.modalidades}</span>
        )}
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Entrega e pedido mínimo"
        descricao="Limites usados pela API para validar pedidos e calcular a taxa."
      >
        <div className="config-grid">
          <CampoConfiguracao
            nome="pedidoMinimo"
            titulo="Pedido mínimo pelo site (R$)"
            valor={dados.pedidoMinimo}
            erro={erros.pedidoMinimo}
            placeholder="0,00"
            inputMode="decimal"
            onChange={(valor) => atualizar("pedidoMinimo", valor)}
          />
          <CampoConfiguracao
            nome="antecedenciaMinutos"
            titulo="Antecedência mínima da entrega (min)"
            valor={dados.antecedenciaMinutos}
            erro={erros.antecedenciaMinutos}
            inputMode="numeric"
            onChange={(valor) => atualizar("antecedenciaMinutos", valor)}
          />
          <CampoConfiguracao
            nome="distanciaGratisKm"
            titulo="Entrega grátis até (km)"
            valor={dados.distanciaGratisKm}
            erro={erros.distanciaGratisKm}
            inputMode="decimal"
            onChange={(valor) => atualizar("distanciaGratisKm", valor)}
          />
          <CampoConfiguracao
            nome="distanciaMaximaKm"
            titulo="Distância máxima de entrega (km)"
            valor={dados.distanciaMaximaKm}
            erro={erros.distanciaMaximaKm}
            inputMode="decimal"
            onChange={(valor) => atualizar("distanciaMaximaKm", valor)}
          />
        </div>

        <AvisoConfiguracao>
          A taxa de cada entrega é calculada pela API conforme as faixas de distância
          cadastradas. Hoje só existe a faixa grátis até 4 km: os valores entre 4 km e
          7,5 km ainda aguardam aprovação da loja.
        </AvisoConfiguracao>
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Formas de pagamento"
        descricao="Selecione as formas de pagamento aceitas."
      >
        <div className="config-lista-opcoes">
          {formasPagamentoConfiguraveis.map((pagamento) => (
            <div className="config-opcao" key={pagamento.id}>
              <Alternador
                titulo={pagamento.nome}
                ativo={dados.pagamentos[pagamento.id]}
                onChange={(valor) =>
                  atualizar("pagamentos", {
                    ...dados.pagamentos,
                    [pagamento.id]: valor,
                  })
                }
              />
            </div>
          ))}
        </div>

        {erros.pagamentos && (
          <span className="config-erro">{erros.pagamentos}</span>
        )}

        <AvisoConfiguracao>
          As formas desativadas deixam de ser aceitas nos novos
          pedidos. Os pedidos existentes são preservados.
        </AvisoConfiguracao>
      </SecaoConfiguracao>
    </>
  );
}

/* 06. Conta e segurança */

function ContaSeguranca() {
  const navigate = useNavigate();

  const voltarAoLogin = () => {
    const confirmado = window.confirm(
      "Deseja retornar à tela de Login?",
    );

    if (!confirmado) return;

    navigate("/login", { replace: true });
  };

  return (
    <>
      <SecaoConfiguracao
        titulo="Informações de acesso"
        descricao="Gerencie a conta responsável pelo Sistema da Loja."
      >
        <div className="config-grid">
          <CampoConfiguracao
            nome="contaEmail"
            titulo="E-mail de acesso"
            valor=""
            placeholder="Disponível após integração"
            desabilitado
          />

          <CampoConfiguracao
            nome="contaTelefone"
            titulo="Telefone de acesso"
            valor=""
            placeholder="Disponível após integração"
            desabilitado
          />
        </div>
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Segurança da conta"
        descricao="Proteção das credenciais de acesso."
      >
        <div className="config-conta-linha">
          <div>
            <strong>Senha de acesso</strong>
            <p>Gerenciamento seguro da senha cadastrada.</p>
          </div>

          <button
            type="button"
            className="config-botao secundario"
            disabled
          >
            Alterar senha
          </button>
        </div>

        <div className="config-conta-linha">
          <div>
            <strong>Acesso ao sistema</strong>
            <p>Retorne à tela de identificação do usuário.</p>
          </div>

          <button
            type="button"
            className="config-botao perigo"
            onClick={voltarAoLogin}
          >
            Voltar ao Login
          </button>
        </div>

        <AvisoConfiguracao>
          O gerenciamento de credenciais e sessões será
          disponibilizado após a integração com o servidor.
          Nenhuma senha será armazenada nas configurações.
        </AvisoConfiguracao>
      </SecaoConfiguracao>
    </>
  );
}

/* 07. Aparência */

function Aparencia() {
  const { theme, changeTheme } = useTheme();

  return (
    <SecaoConfiguracao
      titulo="Tema do sistema"
      descricao="Escolha a aparência de sua preferência."
    >
      <div className="config-temas">
        {[
          { id: "light", nome: "Modo claro", icone: "☀" },
          { id: "dark", nome: "Modo escuro", icone: "☾" },
        ].map((tema) => (
          <button
            key={tema.id}
            type="button"
            aria-pressed={theme === tema.id}
            aria-label={`Ativar ${tema.nome.toLowerCase()}`}
            className={`config-tema ${
              theme === tema.id ? "selecionado" : ""
            }`}
            onClick={() => changeTheme(tema.id)}
          >
            <div className={`config-tema-previa ${tema.id}`}>
              <div className="config-previa-sidebar">
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="config-previa-conteudo">
                <div className="config-previa-titulo" />

                <div className="config-previa-cards">
                  <span />
                  <span />
                  <span />
                </div>

                <div className="config-previa-painel">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>

            <div className="config-tema-rodape">
              <span aria-hidden="true">{tema.icone}</span>
              <strong>{tema.nome}</strong>

              {theme === tema.id && (
                <span
                  className="config-tema-atual"
                  aria-hidden="true"
                >
                  ✓
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      <AvisoConfiguracao>
        O tema selecionado é aplicado automaticamente
        em todo o Sistema da Loja. Sua preferência será
        mantida mesmo após fechar ou atualizar o navegador.
      </AvisoConfiguracao>
    </SecaoConfiguracao>
  );
}

/* 08. Dispositivos */

function Dispositivos() {
  return (
    <SecaoConfiguracao
      titulo="Impressora de pedidos"
      descricao="Gerencie dispositivos utilizados pelo restaurante."
    >
      <div className="config-dispositivo">
        <div className="config-dispositivo-icone">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9V3h12v6" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <path d="M6 14h12v7H6z" />
            <path d="M17 12h2" />
          </svg>
        </div>

        <h3>Impressora térmica</h3>

        <span className="config-dispositivo-status">
          <span />
          Integração pendente
        </span>

        <p>
          A conexão com impressoras permitirá a impressão
          dos pedidos recebidos pelo Sistema da Loja.
        </p>

        <button
          type="button"
          className="config-botao secundario"
          disabled
        >
          Buscar dispositivos
        </button>
      </div>

      <AvisoConfiguracao>
        A comunicação por Bluetooth ou outro meio compatível
        será disponibilizada em uma futura integração.
      </AvisoConfiguracao>
    </SecaoConfiguracao>
  );
}

/* 09. Componente principal */

function Configuracoes() {
  const { carregando } = useConfiguracoes();

  if (carregando) {
    return (
      <div className="config-pagina">
        <p role="status">Carregando configurações...</p>
      </div>
    );
  }

  return <ConfiguracoesConteudo />;
}

function ConfiguracoesConteudo() {
  const {
    configuracoes,
    salvarCategoria,
    erro: erroCarregamento,
  } = useConfiguracoes();
  const [salvando, setSalvando] = useState(false);

  const [categoriaAtiva, setCategoriaAtiva] = useState(
    "estabelecimento",
  );

  const [formulario, setFormulario] = useState(
    () => structuredClone(configuracoes.estabelecimento),
  );

  const [erros, setErros] = useState({});
  const [notificacao, setNotificacao] = useState(null);

  const categoria = CATEGORIAS.find(
    (item) => item.id === categoriaAtiva,
  );

  const categoriaEditavel = Object.hasOwn(
    VALIDADORES,
    categoriaAtiva,
  );

  const possuiAlteracoes =
    categoriaEditavel &&
    possuiAlteracoesConfiguracao(
      configuracoes[categoriaAtiva],
      formulario,
    );

  /* 10. Controle das notificações */

  useEffect(() => {
    if (!notificacao) return;

    const temporizador = setTimeout(
      () => setNotificacao(null),
      4500,
    );

    return () => clearTimeout(temporizador);
  }, [notificacao]);

  useEffect(() => {
    if (!possuiAlteracoes) return;

    const protegerAlteracoes = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      protegerAlteracoes,
    );

    return () =>
      window.removeEventListener(
        "beforeunload",
        protegerAlteracoes,
      );
  }, [possuiAlteracoes]);

  /* 11. Controle das categorias */

  const alterarCategoria = (id) => {
    if (id === categoriaAtiva) return;

    if (
      possuiAlteracoes &&
      !window.confirm(
        "Existem alterações não salvas. Deseja descartá-las?",
      )
    ) {
      return;
    }

    setCategoriaAtiva(id);
    setErros({});
    setNotificacao(null);

    setFormulario(
      Object.hasOwn(VALIDADORES, id)
        ? structuredClone(configuracoes[id])
        : null,
    );
  };

  const atualizarCampo = (campo, valor) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));

    setErros({});
    setNotificacao(null);
  };

  /* 12. Salvamento */

  const salvarConfiguracoes = async (event) => {
    event.preventDefault();

    if (!categoriaEditavel || salvando) return;

    const validar = VALIDADORES[categoriaAtiva];

    const validacao = validar(formulario);

    if (!validacao.valido) {
      setErros(validacao.erros);

      setNotificacao({
        tipo: "erro",
        mensagem: "Verifique os campos antes de salvar.",
      });

      return;
    }

    const dadosValidados = validacao[categoriaAtiva];

    setSalvando(true);
    try {
      await salvarCategoria(categoriaAtiva, dadosValidados);
    } catch (falha) {
      setNotificacao({
        tipo: "erro",
        mensagem: falha.message || "Não foi possível salvar as configurações.",
      });
      return;
    } finally {
      setSalvando(false);
    }

    setFormulario(structuredClone(dadosValidados));
    setErros({});

    setNotificacao({
      tipo: "sucesso",
      mensagem: "Configurações salvas com sucesso!",
    });
  };

  /* 13. Descartar e restaurar */

  const descartarAlteracoes = () => {
    setFormulario(
      structuredClone(configuracoes[categoriaAtiva]),
    );

    setErros({});
    setNotificacao(null);
  };

  const restaurarPadrao = () => {
    if (
      !window.confirm(
        "Deseja restaurar os valores iniciais desta categoria?",
      )
    ) {
      return;
    }

    setFormulario(
      structuredClone(configuracoesIniciais[categoriaAtiva]),
    );

    setErros({});

    setNotificacao({
      tipo: "informacao",
      mensagem: "Valores iniciais carregados. Salve para confirmar.",
    });
  };

  /* 14. Conteúdo das categorias */

  const renderizarCategoria = () => {
    const propriedades = {
      dados: formulario,
      atualizar: atualizarCampo,
      erros,
    };

    switch (categoriaAtiva) {
      case "estabelecimento":
        return <Estabelecimento {...propriedades} />;

      case "funcionamento":
        return <Funcionamento {...propriedades} />;

      case "atendimento":
        return <Atendimento {...propriedades} />;

      case "conta":
        return <ContaSeguranca />;

      case "aparencia":
        return <Aparencia />;

      case "dispositivos":
        return <Dispositivos />;

      default:
        return null;
    }
  };

  /* 15. Interface principal */

  return (
    <main className="config-pagina">
      <header className="config-cabecalho">
        <div>
          <h1>Configurações</h1>

          <p>
            Gerencie as preferências e informações
            do seu estabelecimento.
          </p>
        </div>

        <span className="config-identificacao">
          <span aria-hidden="true">⚙</span>
          Preferências do sistema
        </span>
      </header>

      <div className="config-layout">
        <aside className="config-menu">
          <div className="config-menu-cabecalho">
            <h2>Preferências</h2>
            <p>Selecione uma categoria.</p>
          </div>

          <nav aria-label="Categorias de configurações">
            {CATEGORIAS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={
                  categoriaAtiva === item.id ? "true" : undefined
                }
                className={`config-menu-item ${
                  categoriaAtiva === item.id ? "ativo" : ""
                }`}
                onClick={() => alterarCategoria(item.id)}
              >
                <span
                  className="config-menu-icone"
                  aria-hidden="true"
                >
                  {item.icone}
                </span>

                <span>{item.nome}</span>

                <span
                  className="config-menu-seta"
                  aria-hidden="true"
                >
                  ›
                </span>
              </button>
            ))}
          </nav>

          <div className="config-menu-rodape">
            <span className="config-menu-logo">LC</span>

            <div>
              <strong>Lelé Conecta</strong>
              <span>Sistema da Loja</span>
            </div>
          </div>
        </aside>

        <section className="config-painel">
          <header className="config-painel-cabecalho">
            <div className="config-categoria-icone">
              {categoria.icone}
            </div>

            <div className="config-categoria-info">
              <h2>{categoria.nome}</h2>
              <p>{categoria.descricao}</p>
            </div>

            {possuiAlteracoes && (
              <span className="config-nao-salvo">
                Alterações não salvas
              </span>
            )}
          </header>

          {erroCarregamento && (
            <div className="config-alerta" role="alert">
              Não foi possível carregar as configurações da API: {erroCarregamento}
            </div>
          )}

          <form
            className="config-formulario"
            onSubmit={salvarConfiguracoes}
            noValidate
          >
            <div
              className="config-conteudo"
              key={categoriaAtiva}
            >
              {renderizarCategoria()}
            </div>

            {categoriaEditavel && (
              <footer className="config-acoes">
                <button
                  type="button"
                  className="config-botao restaurar"
                  onClick={restaurarPadrao}
                >
                  ↺ Restaurar padrão
                </button>

                <div className="config-acoes-direita">
                  <button
                    type="button"
                    className="config-botao secundario"
                    disabled={!possuiAlteracoes}
                    onClick={descartarAlteracoes}
                  >
                    Descartar
                  </button>

                  <button
                    type="submit"
                    className="config-botao principal"
                    disabled={!possuiAlteracoes || salvando}
                  >
                    {salvando ? "Salvando..." : "Salvar alterações"}
                  </button>
                </div>
              </footer>
            )}
          </form>
        </section>
      </div>

      {notificacao && (
        <div
          className={`config-notificacao ${notificacao.tipo}`}
          role={notificacao.tipo === "erro" ? "alert" : "status"}
        >
          <span className="config-notificacao-icone">
            {notificacao.tipo === "sucesso"
              ? "✓"
              : notificacao.tipo === "erro"
                ? "!"
                : "ⓘ"}
          </span>

          <p>{notificacao.mensagem}</p>

          <button
            type="button"
            aria-label="Fechar notificação"
            onClick={() => setNotificacao(null)}
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
}

export default Configuracoes;
