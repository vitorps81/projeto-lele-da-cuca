import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../hooks/useTheme";
import "./Login.css";

/* ==========================================================
   DADOS INICIAIS
========================================================== */

const cadastroInicial = {
  nome: "",
  contato: "",
  senha: "",
  confirmarSenha: "",
};

/* ==========================================================
   VALIDAÇÃO DE CONTATO
========================================================== */

function contatoValido(contato) {
  const valor = contato.trim();

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

  const telefoneNumeros = valor.replace(/\D/g, "");

  const telefoneValido =
    !valor.includes("@") && /^\d{10,11}$/.test(telefoneNumeros);

  return emailValido || telefoneValido;
}

/* ==========================================================
   COMPONENTE LOGIN
========================================================== */

function Login() {
  const { theme, toggleTheme } = useTheme();
  const { login } = useAuth();
  const [erroLogin, setErroLogin] = useState("");
  const [entrando, setEntrando] = useState(false);

  /* ========================================================
     ESTADOS DO LOGIN
  ======================================================== */

  const [telaAtual, setTelaAtual] = useState("login");
  const [telaExibida, setTelaExibida] = useState("login");
  const [emTransicao, setEmTransicao] = useState(false);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  /* ========================================================
     ESTADOS DO CADASTRO
  ======================================================== */

  const [cadastro, setCadastro] = useState(cadastroInicial);
  const [mostrarSenhaCadastro, setMostrarSenhaCadastro] = useState(false);

  const [erroCadastro, setErroCadastro] = useState("");
  const [mensagemCadastro, setMensagemCadastro] = useState("");

  /* ========================================================
     ESTADOS DA RECUPERAÇÃO
  ======================================================== */

  const [contatoRecuperacao, setContatoRecuperacao] = useState("");

  const [codigoVerificacao, setCodigoVerificacao] = useState("");

  const [mostrarVerificacao, setMostrarVerificacao] = useState(false);

  const [mostrarRedefinicao, setMostrarRedefinicao] = useState(false);

  const [novoPin, setNovoPin] = useState("");
  const [confirmarNovoPin, setConfirmarNovoPin] = useState("");
  const [mostrarNovoPin, setMostrarNovoPin] = useState(false);

  const [erroRecuperacao, setErroRecuperacao] = useState("");
  const [mensagemRecuperacao, setMensagemRecuperacao] = useState("");

  const [erroRedefinicao, setErroRedefinicao] = useState("");
  const [mensagemRedefinicao, setMensagemRedefinicao] = useState("");

  const cadastroAtivo = telaAtual === "cadastro";

  /* ========================================================
     FUNÇÕES AUXILIARES
  ======================================================== */

  function limparRedefinicao() {
    setNovoPin("");
    setConfirmarNovoPin("");
    setMostrarNovoPin(false);
    setErroRedefinicao("");
    setMensagemRedefinicao("");
  }

  function limparRecuperacao() {
    setContatoRecuperacao("");
    setCodigoVerificacao("");
    setMostrarVerificacao(false);
    setMostrarRedefinicao(false);
    setErroRecuperacao("");
    setMensagemRecuperacao("");
    limparRedefinicao();
  }

  /* ========================================================
     NAVEGAÇÃO COM TRANSIÇÃO
  ======================================================== */

  function alterarTela(tela) {
    if (emTransicao || tela === telaAtual) return;

    setSenha("");
    setMostrarSenha(false);

    setCadastro(cadastroInicial);
    setMostrarSenhaCadastro(false);
    setErroCadastro("");
    setMensagemCadastro("");

    limparRecuperacao();

    const ladoAtual = telaAtual === "cadastro" ? "direita" : "esquerda";

    const ladoDestino = tela === "cadastro" ? "direita" : "esquerda";

    if (ladoAtual === ladoDestino) {
      setTelaAtual(tela);
      setTelaExibida(tela);
      return;
    }

    setEmTransicao(true);
    setTelaAtual(tela);
  }

  function finalizarTransicao(event) {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "transform") return;
    if (!emTransicao) return;

    setTelaExibida(telaAtual);
    setEmTransicao(false);
  }

  /* ========================================================
     FUNÇÕES DO CADASTRO
  ======================================================== */

  function atualizarCadastro(event) {
    const { name, value } = event.target;

    setCadastro((anterior) => ({
      ...anterior,
      [name]: value,
    }));

    setErroCadastro("");
    setMensagemCadastro("");
  }

  function atualizarSenhaCadastro(event) {
    const { name, value } = event.target;
    const numeros = value.replace(/\D/g, "").slice(0, 6);

    setCadastro((anterior) => ({
      ...anterior,
      [name]: numeros,
    }));

    setErroCadastro("");
    setMensagemCadastro("");
  }

  function solicitarCadastro(event) {
    event.preventDefault();

    setErroCadastro("");
    setMensagemCadastro("");

    if (!cadastro.nome.trim() || !cadastro.contato.trim()) {
      setErroCadastro("Preencha seu nome e contato.");
      return;
    }

    if (!contatoValido(cadastro.contato)) {
      setErroCadastro("Informe um e-mail ou telefone válido.");
      return;
    }

    if (!/^\d{6}$/.test(cadastro.senha)) {
      setErroCadastro("A senha deve conter exatamente 6 números.");
      return;
    }

    if (cadastro.senha !== cadastro.confirmarSenha) {
      setErroCadastro("As senhas informadas não coincidem.");
      return;
    }

    setMensagemCadastro(
      "Dados validados! A solicitação ainda não foi enviada. " +
        "O cadastro será disponibilizado após a integração segura " +
        "com o servidor.",
    );
  }

  /* ========================================================
     RECUPERAÇÃO — IDENTIFICAÇÃO
  ======================================================== */

  function identificarRecuperacao(event) {
    event.preventDefault();

    setErroRecuperacao("");
    setMensagemRecuperacao("");

    if (!contatoRecuperacao.trim()) {
      setErroRecuperacao("Informe seu e-mail ou telefone.");
      return;
    }

    if (!contatoValido(contatoRecuperacao)) {
      setErroRecuperacao("Informe um e-mail ou telefone válido.");
      return;
    }

    setMensagemRecuperacao(
      "Formato do contato validado. Nenhum código foi enviado. " +
        "Use a navegação Demo para visualizar as próximas telas.",
    );
  }

  /* ========================================================
     RECUPERAÇÃO — VERIFICAÇÃO
  ======================================================== */

  function atualizarCodigoVerificacao(event) {
    const numeros = event.target.value.replace(/\D/g, "").slice(0, 6);

    setCodigoVerificacao(numeros);
  }

  function abrirIdentificacaoDemo() {
    setMostrarVerificacao(false);
    setMostrarRedefinicao(false);
    setCodigoVerificacao("");
    setErroRecuperacao("");
    setMensagemRecuperacao("");
    limparRedefinicao();
  }

  function abrirVerificacaoDemo() {
    setMostrarVerificacao(true);
    setMostrarRedefinicao(false);
    setCodigoVerificacao("");
    setErroRecuperacao("");
    setMensagemRecuperacao("");
    limparRedefinicao();
  }

  function abrirRedefinicaoDemo() {
    // Apenas navegação visual: não verifica identidade.
    setMostrarVerificacao(false);
    setMostrarRedefinicao(true);
    limparRedefinicao();
  }

  /* ========================================================
     RECUPERAÇÃO — REDEFINIÇÃO DO PIN
  ======================================================== */

  function atualizarNovoPin(event) {
    const numeros = event.target.value.replace(/\D/g, "").slice(0, 6);

    setNovoPin(numeros);
    setErroRedefinicao("");
    setMensagemRedefinicao("");
  }

  function atualizarConfirmacaoNovoPin(event) {
    const numeros = event.target.value.replace(/\D/g, "").slice(0, 6);

    setConfirmarNovoPin(numeros);
    setErroRedefinicao("");
    setMensagemRedefinicao("");
  }

  function validarRedefinicaoDemo(event) {
    event.preventDefault();

    setErroRedefinicao("");
    setMensagemRedefinicao("");

    if (!/^\d{6}$/.test(novoPin)) {
      setErroRedefinicao("O novo PIN deve conter exatamente 6 números.");
      return;
    }

    if (novoPin !== confirmarNovoPin) {
      setErroRedefinicao("Os PINs informados não coincidem.");
      return;
    }

    setMensagemRedefinicao(
      "PIN validado apenas na demonstração. " +
        "Nenhuma credencial foi alterada.",
    );
  }

  /* ========================================================
     LOGIN — BACK-END FUTURO
  ======================================================== */

  async function handleSubmit(event) {
    event.preventDefault();

    if (entrando) return;

    setErroLogin("");
    setEntrando(true);

    try {
      await login(email.trim(), senha);
    } catch (erro) {
      setErroLogin(
        erro.status === 401
          ? "E-mail ou senha incorretos."
          : erro.message || "Não foi possível acessar o sistema.",
      );
    } finally {
      setEntrando(false);
    }
  }

  /* ========================================================
     MENSAGENS DO PAINEL COLORIDO
  ======================================================== */

  const tituloPainel =
    telaExibida === "recuperacao"
      ? "Recupere seu acesso!"
      : telaExibida === "cadastro"
        ? "Bem-vindo de volta!"
        : "Olá, seja bem-vindo!";

  const textoPainel =
    telaExibida === "recuperacao"
      ? "Vamos ajudar você a recuperar o acesso ao Sistema da Loja com segurança."
      : telaExibida === "cadastro"
        ? "Já possui uma conta? Acesse o sistema."
        : "Ainda não possui uma conta? Solicite seu cadastro.";

  /* ========================================================
     ESTRUTURA VISUAL
  ======================================================== */

  return (
    <main className="login-page">
      {/* ====================================================
          EFEITOS LUMINOSOS
      ==================================================== */}

      <div className="login-glow login-glow-verde" aria-hidden="true" />

      <div className="login-glow login-glow-laranja" aria-hidden="true" />

      {/* ====================================================
          BOTÃO DE TEMA
      ==================================================== */}

      <button
        type="button"
        className="login-theme-toggle"
        onClick={toggleTheme}
        aria-label={
          theme === "light" ? "Ativar tema escuro" : "Ativar tema claro"
        }
      >
        {theme === "light" ? "🌙" : "☀️"}
      </button>

      {/* ====================================================
          CARD PRINCIPAL
      ==================================================== */}

      <section
        className={`login-card login-card-horizontal ${
          cadastroAtivo ? "cadastro-ativo" : ""
        }`}
        aria-label="Acesso ao Sistema da Loja"
      >
        <div
          className={`login-form-area ${
            emTransicao ? "formulario-em-transicao" : ""
          }`}
        >
          {/* ================================================
              TELA DE LOGIN
          ================================================ */}

          <div
            className={`login-form-content login-form-layer ${
              telaExibida === "login" ? "formulario-ativo" : ""
            }`}
            inert={telaExibida !== "login" || emTransicao}
            aria-hidden={telaExibida !== "login" || emTransicao}
          >
            <h2>Entrar</h2>
            <p>Acesse o Sistema da Loja</p>

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="email">E-mail</label>

                <input
                  id="email"
                  type="email"
                  placeholder="Digite seu e-mail"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="senha">Senha</label>

                <div className="login-password">
                  <input
                    id="senha"
                    type={mostrarSenha ? "text" : "password"}
                    placeholder="Digite sua senha"
                    autoComplete="current-password"
                    value={senha}
                    onChange={(event) => setSenha(event.target.value)}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarSenha((valor) => !valor)}
                    aria-label={
                      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                    }
                  >
                    {mostrarSenha ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              {erroLogin && (
                <p role="alert" style={{ color: "#C94B40" }}>
                  {erroLogin}
                </p>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={entrando}
              >
                {entrando ? "Entrando..." : "Entrar"}
              </button>

              <button
                type="button"
                className="login-forgot"
                onClick={() => alterarTela("recuperacao")}
              >
                Esqueceu a senha?
              </button>
            </form>
          </div>

          {/* ================================================
              TELA DE CADASTRO
          ================================================ */}

          <div
            className={`login-form-content login-form-content-cadastro login-form-layer ${
              telaExibida === "cadastro" ? "formulario-ativo" : ""
            }`}
            inert={telaExibida !== "cadastro" || emTransicao}
            aria-hidden={telaExibida !== "cadastro" || emTransicao}
          >
            <h2>Criar Conta</h2>

            <p>Cadastro exclusivo para pessoas autorizadas.</p>

            <form onSubmit={solicitarCadastro} noValidate>
              <div className="login-field">
                <label htmlFor="cadastro-nome">Nome do responsável</label>

                <input
                  id="cadastro-nome"
                  type="text"
                  name="nome"
                  placeholder="Digite seu nome completo"
                  autoComplete="name"
                  value={cadastro.nome}
                  onChange={atualizarCadastro}
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="cadastro-contato">E-mail ou telefone</label>

                <input
                  id="cadastro-contato"
                  type="text"
                  name="contato"
                  placeholder="Digite seu e-mail ou telefone"
                  autoComplete="off"
                  value={cadastro.contato}
                  onChange={atualizarCadastro}
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="cadastro-senha">
                  Senha de acesso (6 números)
                </label>

                <div className="login-password">
                  <input
                    id="cadastro-senha"
                    type={mostrarSenhaCadastro ? "text" : "password"}
                    name="senha"
                    placeholder="Digite 6 números"
                    inputMode="numeric"
                    autoComplete="new-password"
                    maxLength={6}
                    value={cadastro.senha}
                    onChange={atualizarSenhaCadastro}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarSenhaCadastro((valor) => !valor)}
                    aria-label={
                      mostrarSenhaCadastro ? "Ocultar senhas" : "Mostrar senhas"
                    }
                  >
                    {mostrarSenhaCadastro ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="cadastro-confirmar">Confirmar senha</label>

                <input
                  id="cadastro-confirmar"
                  type={mostrarSenhaCadastro ? "text" : "password"}
                  name="confirmarSenha"
                  placeholder="Confirme os 6 números"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={6}
                  value={cadastro.confirmarSenha}
                  onChange={atualizarSenhaCadastro}
                  required
                />
              </div>

              {erroCadastro && (
                <p className="cadastro-mensagem cadastro-erro" role="alert">
                  {erroCadastro}
                </p>
              )}

              {mensagemCadastro && (
                <p className="cadastro-mensagem cadastro-sucesso" role="status">
                  {mensagemCadastro}
                </p>
              )}

              <button type="submit" className="login-submit">
                Validar Cadastro
              </button>
            </form>
          </div>

          {/* ================================================
              TELA DE RECUPERAÇÃO DE ACESSO
          ================================================ */}

          <div
            className={`login-form-content login-form-content-recuperacao login-form-layer ${
              telaExibida === "recuperacao" ? "formulario-ativo" : ""
            }`}
            inert={telaExibida !== "recuperacao" || emTransicao}
            aria-hidden={telaExibida !== "recuperacao" || emTransicao}
          >
            <h2>Recuperar Acesso</h2>

            <p>Informe seu contato cadastrado para iniciar a recuperação.</p>

            {/* ==============================================
                NAVEGAÇÃO DE DEMONSTRAÇÃO
            ============================================== */}

            <div className="recuperacao-demo">
              {!mostrarVerificacao && !mostrarRedefinicao && (
                <button
                  type="button"
                  className="recuperacao-demo-button"
                  onClick={abrirVerificacaoDemo}
                >
                  Visualizar Verificação (Demo)
                </button>
              )}

              {mostrarVerificacao && (
                <button
                  type="button"
                  className="recuperacao-demo-button"
                  onClick={abrirIdentificacaoDemo}
                >
                  Voltar para Identificação
                </button>
              )}

              {mostrarRedefinicao && (
                <button
                  type="button"
                  className="recuperacao-demo-button"
                  onClick={abrirVerificacaoDemo}
                >
                  Voltar para Verificação
                </button>
              )}
            </div>

            {/* ==============================================
                ETAPA 1 — IDENTIFICAÇÃO
            ============================================== */}

            {!mostrarVerificacao && !mostrarRedefinicao && (
              <form onSubmit={identificarRecuperacao} noValidate>
                <div className="login-field">
                  <label htmlFor="recuperacao-contato">
                    E-mail ou telefone
                  </label>

                  <input
                    id="recuperacao-contato"
                    type="text"
                    name="contatoRecuperacao"
                    placeholder="Digite seu e-mail ou telefone"
                    autoComplete="username"
                    value={contatoRecuperacao}
                    onChange={(event) => {
                      setContatoRecuperacao(event.target.value);
                      setErroRecuperacao("");
                      setMensagemRecuperacao("");
                    }}
                    required
                  />
                </div>

                {erroRecuperacao && (
                  <p className="cadastro-mensagem cadastro-erro" role="alert">
                    {erroRecuperacao}
                  </p>
                )}

                {mensagemRecuperacao && (
                  <p
                    className="cadastro-mensagem cadastro-sucesso"
                    role="status"
                  >
                    {mensagemRecuperacao}
                  </p>
                )}

                <button type="submit" className="login-submit">
                  Validar Contato
                </button>

                <p className="recuperacao-aviso">
                  Nenhum código será enviado nesta versão de demonstração.
                </p>
              </form>
            )}

            {/* ==============================================
                ETAPA 2 — VERIFICAÇÃO DE IDENTIDADE
            ============================================== */}

            {mostrarVerificacao && !mostrarRedefinicao && (
              <div className="recuperacao-verificacao">
                <h3>Verificar Identidade</h3>

                <p>
                  Digite seis números para visualizar o formulário de
                  verificação.
                </p>

                <div className="login-field">
                  <label htmlFor="codigo-verificacao">
                    Código de verificação
                  </label>

                  <input
                    id="codigo-verificacao"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    placeholder="000000"
                    value={codigoVerificacao}
                    onChange={atualizarCodigoVerificacao}
                  />
                </div>

                <button
                  type="button"
                  className="login-submit"
                  disabled
                  title="Verificação indisponível sem o servidor"
                >
                  Verificar Código
                </button>

                <p className="recuperacao-aviso">
                  Demonstração: nenhum código foi enviado e nenhuma identidade
                  foi verificada.
                </p>

                <div className="recuperacao-demo">
                  <button
                    type="button"
                    className="recuperacao-demo-button"
                    onClick={abrirRedefinicaoDemo}
                  >
                    Visualizar Redefinição do PIN (Demo)
                  </button>
                </div>
              </div>
            )}

            {/* ==============================================
                ETAPA 3 — REDEFINIÇÃO DO PIN
            ============================================== */}

            {mostrarRedefinicao && (
              <div className="recuperacao-redefinicao">
                <h3>Redefinir PIN</h3>

                <p>
                  Crie um novo PIN de seis números para acessar o Sistema da
                  Loja.
                </p>

                <form onSubmit={validarRedefinicaoDemo} noValidate>
                  <div className="login-field">
                    <label htmlFor="novo-pin">Novo PIN</label>

                    <div className="login-password">
                      <input
                        id="novo-pin"
                        type={mostrarNovoPin ? "text" : "password"}
                        inputMode="numeric"
                        autoComplete="new-password"
                        maxLength={6}
                        placeholder="Digite 6 números"
                        value={novoPin}
                        onChange={atualizarNovoPin}
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setMostrarNovoPin((valor) => !valor)}
                        aria-label={
                          mostrarNovoPin ? "Ocultar PIN" : "Mostrar PIN"
                        }
                      >
                        {mostrarNovoPin ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="confirmar-novo-pin">
                      Confirmar novo PIN
                    </label>

                    <input
                      id="confirmar-novo-pin"
                      type={mostrarNovoPin ? "text" : "password"}
                      inputMode="numeric"
                      autoComplete="new-password"
                      maxLength={6}
                      placeholder="Confirme os 6 números"
                      value={confirmarNovoPin}
                      onChange={atualizarConfirmacaoNovoPin}
                      required
                    />
                  </div>

                  {erroRedefinicao && (
                    <p className="cadastro-mensagem cadastro-erro" role="alert">
                      {erroRedefinicao}
                    </p>
                  )}

                  {mensagemRedefinicao && (
                    <p
                      className="cadastro-mensagem cadastro-sucesso"
                      role="status"
                    >
                      {mensagemRedefinicao}
                    </p>
                  )}

                  <button type="submit" className="login-submit">
                    Validar PIN (Demo)
                  </button>

                  <p className="recuperacao-aviso">
                    Demonstração: nenhuma credencial será alterada. A
                    redefinição real exigirá verificação de identidade pelo
                    servidor.
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* ==================================================
            PAINEL COLORIDO DESLIZANTE
        ================================================== */}

        <div
          className="login-slider-panel"
          onTransitionEnd={finalizarTransicao}
        >
          <div className="login-slider-content">
            <div className="login-logo-container">
              <img
                src="/images/logo/Logo_Lele.png"
                alt="Logo da Lelé da Cuca"
                className="login-logo"
              />
            </div>

            <h1>Lelé da Cuca</h1>
            <p>Sistema da Loja</p>

            <div
              className={`login-slider-message ${
                emTransicao ? "mensagem-em-transicao" : ""
              }`}
            >
              <div key={telaExibida} className="login-slider-message-text">
                <h2>{tituloPainel}</h2>
                <p>{textoPainel}</p>
              </div>
            </div>

            <button
              type="button"
              className="login-slider-button"
              disabled={emTransicao}
              onClick={() =>
                alterarTela(
                  telaAtual === "recuperacao" || cadastroAtivo
                    ? "login"
                    : "cadastro",
                )
              }
            >
              {telaExibida === "recuperacao"
                ? "Voltar ao Login"
                : telaExibida === "cadastro"
                  ? "Entrar"
                  : "Criar Conta"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
