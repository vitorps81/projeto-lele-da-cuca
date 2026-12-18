import { Link } from "react-router-dom";
import usePedidos from "../../contexts/usePedidos.js";
import useHorarios from "../../contexts/useHorarios.js";
import useMarmita from "../../contexts/useMarmita.js";
import useConfiguracoes from "../../contexts/useConfiguracoes.js";

import {
  gerarDashboard,
  formatarMoedaDashboard,
} from "../../services/dashboardService.js";

import "./Dashboard.css";

/* 01. Ícones */

function IconeDashboard({ tipo, tamanho = 24 }) {
  const icones = {
    pedidos: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4" />
      </>
    ),
    vendas: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="12" cy="12" r="3" />
        <path d="M6 9h1M17 15h1" />
      </>
    ),
    andamento: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    concluidos: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18M7 14h2M11 14h2M15 14h2" />
      </>
    ),
    loja: (
      <>
        <path d="M3 10l2-6h14l2 6M3 10v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0v-2M5 15v6h14v-6M10 21v-6h4v6" />
        <path d="M3 10h18" />
      </>
    ),
    marmita: (
      <>
        <path d="M3 10h18v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM2 7h20v3H2zM9 7V4h6v3" />
        <path d="M8 14h8" />
      </>
    ),
    website: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    ifood: (
      <>
        <path d="M5 7h14l2 14H3z" />
        <path d="M9 9V5a3 3 0 0 1 6 0v4" />
      </>
    ),
    "99food": (
      <>
        <circle cx="5" cy="18" r="3" />
        <circle cx="19" cy="18" r="3" />
        <path d="M5 18l5-9h4l5 9M10 9l4 9H5M14 5h4M16 5l3 13" />
      </>
    ),
    promocao: (
      <>
        <path d="M3 3h8l10 10-8 8L3 11z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </>
    ),
    seta: (
      <path d="M4 12h16m-6-6 6 6-6 6" />
    ),
  };

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icones[tipo]}
    </svg>
  );
}

/* 02. Componentes auxiliares */

function LinkDashboard({ rota, children, estado }) {
  return (
    <Link
      to={rota}
      state={estado}
      className="dashboard-link"
    >
      {children}
      <IconeDashboard tipo="seta" tamanho={16} />
    </Link>
  );
}

function PainelDashboard({
  titulo,
  descricao,
  acao,
  children,
}) {
  return (
    <section className="dashboard-painel">
      <div className="dashboard-painel-cabecalho">
        <div>
          <h2>{titulo}</h2>
          <p>{descricao}</p>
        </div>

        {acao}
      </div>

      {children}
    </section>
  );
}

function EstadoVazioDashboard({
  icone,
  titulo,
  mensagem,
}) {
  return (
    <div className="dashboard-vazio">
      <div className="dashboard-vazio-icone">
        <IconeDashboard tipo={icone} tamanho={30} />
      </div>

      <strong>{titulo}</strong>
      <p>{mensagem}</p>
    </div>
  );
}

/* 03. Cabeçalho e boas-vindas */

function CabecalhoDashboard({
  estabelecimento,
  dataFormatada,
}) {
  return (
    <>
      <header className="dashboard-cabecalho">
        <div>
          <h1>Dashboard</h1>
          <p>
            Acompanhe a operação do seu restaurante.
          </p>
        </div>

        <div className="dashboard-data">
          <IconeDashboard tipo="calendario" tamanho={20} />
          <span>{dataFormatada}</span>
        </div>
      </header>

      <section className="dashboard-boas-vindas">
        <div className="dashboard-boas-vindas-conteudo">
          <span className="dashboard-boas-vindas-etiqueta">
            PAINEL ADMINISTRATIVO
          </span>

          <h2>Bem-vindo ao Lelé Conecta!</h2>

          <p>
            Confira o resumo das atividades do
            restaurante {estabelecimento.nome}.
          </p>

          <div
            className={`dashboard-situacao ${estabelecimento.situacao}`}
          >
            <span className="dashboard-situacao-ponto" />
            {estabelecimento.descricaoSituacao}
          </div>
        </div>

        <div className="dashboard-boas-vindas-ilustracao">
          <IconeDashboard tipo="loja" tamanho={110} />
        </div>
      </section>
    </>
  );
}

/* 04. Indicadores do dia */

function IndicadoresDashboard({ indicadores }) {
  const cards = [
    {
      id: "pedidos",
      titulo: "Pedidos hoje",
      valor: indicadores.totalPedidos,
      descricao: "Todos os canais de venda",
    },
    {
      id: "vendas",
      titulo: "Vendas hoje",
      valor: formatarMoedaDashboard(
        indicadores.valorVendas,
      ),
      descricao: "Vendas de pedidos concluídos",
    },
    {
      id: "andamento",
      titulo: "Em andamento",
      valor: indicadores.pedidosEmAndamento,
      descricao: "Pedidos em operação",
    },
    {
      id: "concluidos",
      titulo: "Concluídos",
      valor: indicadores.pedidosConcluidos,
      descricao: "Pedidos entregues ou finalizados",
    },
  ];

  return (
    <section
      className="dashboard-indicadores"
      aria-label="Indicadores do dia"
    >
      {cards.map((card) => (
        <article
          key={card.id}
          className={`dashboard-indicador ${card.id}`}
        >
          <div className="dashboard-indicador-topo">
            <div className="dashboard-indicador-icone">
              <IconeDashboard tipo={card.id} />
            </div>

            <span>{card.titulo}</span>
          </div>

          <strong className="dashboard-indicador-valor">
            {card.valor}
          </strong>

          <p>{card.descricao}</p>
        </article>
      ))}
    </section>
  );
}

/* 05. Pedidos recentes */

function PedidosRecentesDashboard({ pedidos }) {
  return (
    <PainelDashboard
      titulo="Pedidos recentes"
      descricao="Últimos pedidos registrados hoje."
      acao={
        <LinkDashboard rota="/pedidos">
          Ver pedidos
        </LinkDashboard>
      }
    >
      {pedidos.length === 0 ? (
        <EstadoVazioDashboard
          icone="pedidos"
          titulo="Nenhum pedido registrado hoje"
          mensagem="Os novos pedidos aparecerão automaticamente nesta área."
        />
      ) : (
        <div className="dashboard-tabela-scroll">
          <table className="dashboard-tabela">
            <thead>
              <tr>
                <th scope="col">Pedido</th>
                <th scope="col">Cliente</th>
                <th scope="col">Canal</th>
                <th scope="col">Horário</th>
                <th scope="col">Status</th>
                <th scope="col">Valor</th>
              </tr>
            </thead>

            <tbody>
              {pedidos.map((pedido) => (
                <tr key={`${pedido.canal}-${pedido.id}`}>
                  <td>
                    <strong className="dashboard-pedido-id">
                      {pedido.id}
                    </strong>
                  </td>

                  <td>{pedido.cliente}</td>
                  <td>{pedido.nomeCanal}</td>
                  <td>{pedido.horaCadastro}</td>

                  <td>
                    <span
                      className={`dashboard-pedido-status ${pedido.classeStatus}`}
                    >
                      <i />
                      {pedido.status}
                    </span>
                  </td>

                  <td className="dashboard-pedido-valor">
                    {formatarMoedaDashboard(pedido.valor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PainelDashboard>
  );
}

/* 06. Horários de entrega */

function HorariosDashboard({ dados }) {
  return (
    <PainelDashboard
      titulo="Horários de entrega"
      descricao="Acompanhe a capacidade das entregas."
    >
      <div className="dashboard-horarios-resumo">
        <div className="dashboard-horarios-numero disponiveis">
          <span>Vagas disponíveis</span>
          <strong>{dados.vagasDisponiveis}</strong>
        </div>

        <div className="dashboard-horarios-numero ocupadas">
          <span>Vagas ocupadas</span>
          <strong>{dados.vagasOcupadas}</strong>
        </div>
      </div>

      {dados.horarios.length === 0 ? (
        <EstadoVazioDashboard
          icone="andamento"
          titulo="Nenhum horário cadastrado"
          mensagem="Cadastre os horários para acompanhar a disponibilidade."
        />
      ) : (
        <div className="dashboard-horarios-lista">
          {dados.horarios.map((horario) => (
            <div
              key={horario.id}
              className={`dashboard-horario ${
                !horario.ativo
                  ? "inativo"
                  : horario.lotado
                    ? "lotado"
                    : "disponivel"
              }`}
            >
              <div className="dashboard-horario-topo">
                <strong>{horario.horario}</strong>

                <span className="dashboard-horario-situacao">
                  {horario.situacao}
                </span>
              </div>

              <div
                className="dashboard-horario-progresso"
                role="progressbar"
                aria-label={`Ocupação do horário ${horario.horario}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={horario.percentualBarra}
                aria-valuetext={`${horario.ocupados} de ${horario.capacidade} vagas ocupadas`}
              >
                <div
                  style={{
                    width: `${horario.percentualBarra}%`,
                  }}
                />
              </div>

              <div className="dashboard-horario-rodape">
                <span>
                  {horario.ocupados}/{horario.capacidade} ocupadas
                </span>

                <span>
                  {!horario.ativo
                    ? "Reservas desabilitadas"
                    : `${horario.vagasDisponiveis} vagas livres`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="dashboard-painel-rodape">
        <LinkDashboard rota="/horarios">
          Gerenciar horários
        </LinkDashboard>
      </div>
    </PainelDashboard>
  );
}

/* 07. Marmita do Dia */

function MarmitaDashboard({ marmita }) {
  return (
    <PainelDashboard
      titulo="Marmita do Dia"
      descricao="Situação do cardápio diário."
    >
      <div className="dashboard-marmita-conteudo">
        <div
          className={`dashboard-marmita-status ${marmita.status}`}
        >
          <IconeDashboard
            tipo={marmita.publicado ? "concluidos" : "marmita"}
            tamanho={20}
          />

          <strong>{marmita.descricaoStatus}</strong>
        </div>

        {marmita.publicado ? (
          <>
            <div className="dashboard-marmita-preco">
              <span>Preço normal</span>

              <strong>
                {formatarMoedaDashboard(marmita.valorNormal)}
              </strong>

              <p>Valor individual da marmita.</p>
            </div>

            {marmita.promocaoAtiva ? (
              <div className="dashboard-marmita-promocao">
                <div className="dashboard-promocao-titulo">
                  <IconeDashboard
                    tipo="promocao"
                    tamanho={20}
                  />

                  <strong>Promoção ativa</strong>
                </div>

                <strong className="dashboard-promocao-valor">
                  {formatarMoedaDashboard(
                    marmita.valorPromocional,
                  )}
                </strong>

                <p>
                  Por unidade na compra de{" "}
                  {marmita.quantidadeMinimaPromocao} ou mais
                  marmitas.
                </p>
              </div>
            ) : (
              <div className="dashboard-marmita-sem-promocao">
                <IconeDashboard
                  tipo="promocao"
                  tamanho={20}
                />

                <div>
                  <strong>Promoção desativada</strong>
                  <p>
                    Todas as unidades utilizam o preço normal.
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <EstadoVazioDashboard
            icone="marmita"
            titulo={
              marmita.encerrado
                ? "Cardápio encerrado"
                : "Aguardando publicação"
            }
            mensagem={
              marmita.encerrado
                ? "O cardápio foi encerrado e não está disponível para novos pedidos."
                : "Publique o cardápio do dia para disponibilizar as marmitas."
            }
          />
        )}
      </div>

      <div className="dashboard-painel-rodape">
        <LinkDashboard rota="/marmita">
          Gerenciar marmita
        </LinkDashboard>
      </div>
    </PainelDashboard>
  );
}

/* 08. Canais de venda */

function CanaisDashboard({ canais }) {
  return (
    <PainelDashboard
      titulo="Canais de venda"
      descricao="Distribuição dos pedidos registrados hoje."
      acao={
        <LinkDashboard rota="/canais">
          Ver canais
        </LinkDashboard>
      }
    >
      <div className="dashboard-canais-grid">
        {canais.map((canal) => (
          <Link
            key={canal.id}
            to={canal.rota}
            state={
              canal.id === "loja"
                ? { canal: "loja" }
                : undefined
            }
            className="dashboard-canal"
            style={{ "--canal-cor": canal.cor }}
          >
            <div className="dashboard-canal-topo">
              <div className="dashboard-canal-icone">
                <IconeDashboard tipo={canal.id} />
              </div>

              <IconeDashboard tipo="seta" tamanho={17} />
            </div>

            <span className="dashboard-canal-nome">
              {canal.nome}
            </span>

            <strong className="dashboard-canal-valor">
              {canal.totalPedidos}
            </strong>

            <span className="dashboard-canal-descricao">
              Pedidos hoje
            </span>
          </Link>
        ))}
      </div>
    </PainelDashboard>
  );
}

/* 09. Página principal */

function Dashboard() {
  const { pedidos } = usePedidos();
  const { horarios } = useHorarios();
  const { marmitaDoDia } = useMarmita();
  const { configuracoes } = useConfiguracoes();

  const dashboard = gerarDashboard({
    pedidos,
    horarios,
    marmitaDoDia,
    configuracoes,
  });

  return (
    <main className="dashboard-pagina">
      <CabecalhoDashboard
        estabelecimento={dashboard.estabelecimento}
        dataFormatada={dashboard.dataFormatada}
      />

      <IndicadoresDashboard
        indicadores={dashboard.indicadores}
      />

      {dashboard.indicadores.pedidosSemValor > 0 && (
        <div className="dashboard-aviso" role="status">
          Existem pedidos concluídos sem valor válido.
          Esses valores não foram considerados nas vendas.
        </div>
      )}

      <PedidosRecentesDashboard
        pedidos={dashboard.pedidosRecentes}
      />

      <div className="dashboard-operacao-grid">
        <HorariosDashboard dados={dashboard.horarios} />

        <MarmitaDashboard marmita={dashboard.marmita} />
      </div>

      <CanaisDashboard canais={dashboard.canais} />
    </main>
  );
}

export default Dashboard;
