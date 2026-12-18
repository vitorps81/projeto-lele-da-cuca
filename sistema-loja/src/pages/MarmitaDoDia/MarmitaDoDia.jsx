import { useEffect, useState } from "react";

import { statusMarmita } from "../../data/marmitas";

import useMarmita from "../../contexts/useMarmita.js";

import {
  formatarData,
  obterDataAtual,
  adicionarAlimento,
  editarAlimento,
  removerAlimento,
  alterarDisponibilidadeAlimento,
  validarPublicacao,
  possuiAlteracoesNaoPublicadas,
} from "../../services/marmitasService";

import MarmitaIndicadores from "../../components/marmita/MarmitaIndicadores";
import MarmitaValores from "../../components/marmita/MarmitaValores";
import MarmitaAlimentosFixos from "../../components/marmita/MarmitaAlimentosFixos";
import MarmitaTabela from "../../components/marmita/MarmitaTabela";
import MarmitaAvisos from "../../components/marmita/MarmitaAvisos";
import MarmitaPrevia from "../../components/marmita/MarmitaPrevia";
import MarmitaHistorico from "../../components/marmita/MarmitaHistorico";

import "./MarmitaDoDia.css";

/* Configurações */
const abas = [
  { id: "gerenciamento", nome: "Gerenciamento" },
  { id: "previa", nome: "Pré-visualização" },
  { id: "historico", nome: "Histórico" },
];

const obterStatus = (status) =>
  statusMarmita.find((item) => item.id === status)?.nome ?? "Desconhecido";

export default function MarmitaDoDia() {
  const { carregando, erro } = useMarmita();

  if (carregando) {
    return (
      <div className="marmita-pagina">
        <p role="status">Carregando cardápios...</p>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="marmita-pagina">
        <p className="marmita-erro" role="alert">
          Não foi possível carregar os cardápios da API: {erro}
        </p>
      </div>
    );
  }

  return <MarmitaDoDiaConteudo />;
}

function MarmitaDoDiaConteudo() {
  /* Estado compartilhado (API) */
  const {
    marmitas,
    marmitaDoDia,
    atualizarMarmita,
    criar,
    publicar,
    encerrar,
  } = useMarmita();

  /* Estados da página */
  const [marmitaSelecionadaId, setMarmitaSelecionadaId] = useState(
    () => marmitaDoDia?.id ?? null,
  );

  const [abaAtiva, setAbaAtiva] = useState("gerenciamento");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [novaData, setNovaData] = useState(obterDataAtual);
  const [marmitaOrigemId, setMarmitaOrigemId] = useState("");

  /* Dados derivados */
  const marmitaSelecionada = marmitas.find(
    (marmita) => marmita.id === marmitaSelecionadaId,
  );

  const somenteLeitura =
    !marmitaSelecionada || marmitaSelecionada.status === "encerrado";

  const alteracoesPendentes = possuiAlteracoesNaoPublicadas(marmitaSelecionada);

  const publicacaoValida = validarPublicacao(marmitaSelecionada).valido;

  /* Mensagens */
  const limparMensagens = () => {
    setMensagem("");
    setErro("");
  };

  const notificarSucesso = (texto) => {
    setMensagem(texto);
    setErro("");
  };

  const notificarErro = (texto) => {
    setErro(texto);
    setMensagem("");
  };

  const alterarAba = (aba) => {
    setAbaAtiva(aba);
    limparMensagens();
  };

  /* Erros do salvamento automático do rascunho */
  useEffect(() => {
    const aoFalhar = (evento) =>
      notificarErro(`Rascunho não salvo: ${evento.detail}`);
    window.addEventListener("marmita:erro-salvamento", aoFalhar);
    return () => window.removeEventListener("marmita:erro-salvamento", aoFalhar);
  }, []);

  /* Atualização do cardápio (rascunho salvo automaticamente na API) */
  const substituirMarmita = (marmitaAtualizada) => {
    atualizarMarmita(marmitaAtualizada);
  };

  const atualizarInformacoes = (campos) => {
    if (somenteLeitura) return;

    atualizarMarmita({ ...marmitaSelecionada, ...campos });

    limparMensagens();
  };

  /* Alimentos */
  const cadastrarAlimento = (nome) => {
    const atualizada = adicionarAlimento(marmitaSelecionada, nome);

    substituirMarmita(atualizada);
    notificarSucesso("Alimento adicionado com sucesso.");
  };

  const atualizarAlimento = (id, nome) => {
    const atualizada = editarAlimento(marmitaSelecionada, id, nome);

    substituirMarmita(atualizada);
    notificarSucesso("Alimento atualizado com sucesso.");
  };

  const excluirAlimento = (id) => {
    const atualizada = removerAlimento(marmitaSelecionada, id);

    substituirMarmita(atualizada);
    notificarSucesso("Alimento excluído com sucesso.");
  };

  const alterarDisponibilidade = (id) => {
    const atualizada = alterarDisponibilidadeAlimento(marmitaSelecionada, id);

    substituirMarmita(atualizada);

    const alimento = atualizada.itens.find((item) => item.id === id);

    notificarSucesso(
      alimento.disponivel
        ? `${alimento.nome} foi ativado.`
        : `${alimento.nome} foi desativado.`,
    );
  };

  const alterarDisponibilidadeFixo = (id) => {
    try {
      alterarDisponibilidade(id);
    } catch (error) {
      notificarErro(error.message);
    }
  };

  /* Publicação */
  const publicarMarmita = async () => {
    const validacao = validarPublicacao(marmitaSelecionada);

    if (!validacao.valido) {
      notificarErro(validacao.mensagem);
      return;
    }

    const atualizacao = marmitaSelecionada.status === "publicado";

    const confirmado = window.confirm(
      atualizacao
        ? "Deseja atualizar a publicação do cardápio?"
        : "Deseja publicar o cardápio da marmita?",
    );

    if (!confirmado) return;

    try {
      await publicar(marmitaSelecionada);

      notificarSucesso(
        atualizacao
          ? "Publicação atualizada com sucesso."
          : "Cardápio publicado com sucesso.",
      );
    } catch (error) {
      notificarErro(error.message);
    }
  };

  const encerrarMarmita = async () => {
    if (alteracoesPendentes) {
      notificarErro("Atualize a publicação antes de encerrar o cardápio.");
      return;
    }

    const confirmado = window.confirm(
      "Deseja encerrar este cardápio? Ele ficará disponível somente para consulta.",
    );

    if (!confirmado) return;

    try {
      await encerrar(marmitaSelecionada);
      notificarSucesso("Cardápio encerrado com sucesso.");
    } catch (error) {
      notificarErro(error.message);
    }
  };

  /* Histórico */
  const consultarMarmita = (id) => {
    setMarmitaSelecionadaId(id);
    alterarAba("gerenciamento");
  };

  const selecionarCopia = (id) => {
    setMarmitaOrigemId(String(id));
    setNovaData(obterDataAtual());
    limparMensagens();
  };

  const criarNovoCardapio = async (evento) => {
    evento.preventDefault();

    if (!novaData) {
      notificarErro("Informe a data do novo cardápio.");
      return;
    }

    if (marmitas.some((marmita) => marmita.data === novaData)) {
      notificarErro("Já existe um cardápio cadastrado para essa data.");
      return;
    }

    const origem = marmitas.find(
      (marmita) => String(marmita.id) === marmitaOrigemId,
    );

    let novoCardapio;

    try {
      novoCardapio = await criar(novaData, origem?.id ?? null);
    } catch (falha) {
      notificarErro(falha.message);
      return;
    }

    setMarmitaSelecionadaId(novoCardapio.id);
    setMarmitaOrigemId("");
    setAbaAtiva("gerenciamento");

    notificarSucesso("Novo cardápio criado com sucesso.");
  };

  /* Interface */
  return (
    <div className="marmita-pagina">
      <header className="marmita-cabecalho">
        <div className="marmita-cabecalho-texto">
          <h1>Marmita do Dia</h1>
          <p>
            Gerencie os valores, alimentos e cardápios diários da Lelé da Cuca.
          </p>
        </div>

        {marmitaSelecionada && (
          <div className="md-cabecalho-info">
            <span className="marmita-data">
              {formatarData(marmitaSelecionada.data)}
            </span>

            <span
              className={`marmita-status marmita-status-${marmitaSelecionada.status}`}
            >
              {obterStatus(marmitaSelecionada.status)}
            </span>
          </div>
        )}
      </header>

      <nav className="marmita-abas">
        {abas.map((aba) => (
          <button
            key={aba.id}
            type="button"
            className={`marmita-aba ${abaAtiva === aba.id ? "ativa" : ""}`}
            onClick={() => alterarAba(aba.id)}
          >
            {aba.nome}
          </button>
        ))}
      </nav>

      {mensagem && (
        <div className="marmita-mensagem-sucesso" role="status">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="md-erro" role="alert">
          {erro}
        </div>
      )}

      {/* Gerenciamento */}
      {abaAtiva === "gerenciamento" && marmitaSelecionada && (
        <div className="marmita-secao md-gerenciamento">
          {somenteLeitura && (
            <div className="md-informacao">
              Este cardápio está encerrado e disponível somente para consulta.
            </div>
          )}

          {alteracoesPendentes && (
            <div className="md-informacao">
              Existem alterações ainda não publicadas. Atualize a publicação
              para disponibilizá-las.
            </div>
          )}

          <MarmitaIndicadores marmita={marmitaSelecionada} />

          <MarmitaValores
            marmita={marmitaSelecionada}
            onAlterar={atualizarInformacoes}
            somenteLeitura={somenteLeitura}
          />

          <MarmitaAlimentosFixos
            marmita={marmitaSelecionada}
            onDisponibilidade={alterarDisponibilidadeFixo}
            somenteLeitura={somenteLeitura}
          />

          <MarmitaTabela
            key={marmitaSelecionada.id}
            marmita={marmitaSelecionada}
            onAdicionar={cadastrarAlimento}
            onEditar={atualizarAlimento}
            onRemover={excluirAlimento}
            onDisponibilidade={alterarDisponibilidade}
            somenteLeitura={somenteLeitura}
          />

          <MarmitaAvisos
            marmita={marmitaSelecionada}
            onAlterar={atualizarInformacoes}
            somenteLeitura={somenteLeitura}
          />

          <section className="md-card md-publicacao">
            <div className="md-card-cabecalho">
              <h2>Publicação do cardápio</h2>
              <p>Confira as informações antes de publicar.</p>
            </div>

            <div className="md-publicacao-acoes">
              <button
                type="button"
                className="md-botao md-botao-secundario"
                onClick={() => alterarAba("previa")}
              >
                Pré-visualizar
              </button>

              {!somenteLeitura && (
                <>
                  <button
                    type="button"
                    className="md-botao md-botao-primario"
                    disabled={
                      !publicacaoValida ||
                      (marmitaSelecionada.status === "publicado" &&
                        !alteracoesPendentes)
                    }
                    onClick={publicarMarmita}
                  >
                    {marmitaSelecionada.status === "publicado"
                      ? "Atualizar publicação"
                      : "Publicar cardápio"}
                  </button>

                  {marmitaSelecionada.status === "publicado" && (
                    <button
                      type="button"
                      className="md-botao md-botao-perigo"
                      disabled={alteracoesPendentes}
                      onClick={encerrarMarmita}
                    >
                      Encerrar cardápio
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Pré-visualização */}
      {abaAtiva === "previa" && marmitaSelecionada && (
        <div className="marmita-secao">
          <MarmitaPrevia
            key={marmitaSelecionada.id}
            marmita={marmitaSelecionada}
            onVoltar={() => alterarAba("gerenciamento")}
          />
        </div>
      )}

      {/* Histórico */}
      {abaAtiva === "historico" && (
        <div className="marmita-secao">
          <MarmitaHistorico
            marmitas={marmitas}
            novaData={novaData}
            marmitaOrigemId={marmitaOrigemId}
            onAlterarData={setNovaData}
            onAlterarOrigem={setMarmitaOrigemId}
            onCriar={criarNovoCardapio}
            onConsultar={consultarMarmita}
            onCopiar={selecionarCopia}
          />
        </div>
      )}
    </div>
  );
}
