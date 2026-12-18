import { useEffect, useState } from "react";
import "./Toast.css";

/* 01. Tipos de notificação */

const TIPOS_TOAST = {
  sucesso: {
    titulo: "Sucesso",
    icone: "✓",
  },
  erro: {
    titulo: "Erro",
    icone: "×",
  },
  aviso: {
    titulo: "Atenção",
    icone: "!",
  },
  informacao: {
    titulo: "Informação",
    icone: "i",
  },
};

const TEMPO_ANIMACAO = 300;

/* 02. Componente Toast */

function Toast({
  tipo = "sucesso",
  titulo,
  mensagem,
  duracao = 5000,
  onClose,
}) {
  const [fechando, setFechando] = useState(false);

  const tipoValido = Object.hasOwn(TIPOS_TOAST, tipo)
    ? tipo
    : "informacao";

  const configuracao = TIPOS_TOAST[tipoValido];

  const duracaoValida =
    Number.isFinite(duracao) && duracao > 0
      ? duracao
      : 5000;

  /* 03. Fechamento automático */

  useEffect(() => {
    const temporizador = setTimeout(() => {
      setFechando(true);
    }, duracaoValida);

    return () => clearTimeout(temporizador);
  }, [duracaoValida]);

  /* 04. Animação de saída */

  useEffect(() => {
    if (!fechando) {
      return;
    }

    const temporizador = setTimeout(() => {
      onClose?.();
    }, TEMPO_ANIMACAO);

    return () => clearTimeout(temporizador);
  }, [fechando, onClose]);

  const fecharToast = () => {
    setFechando(true);
  };

  /* 05. Interface */

  return (
    <div
      className={`toast toast-${tipoValido} ${
        fechando ? "toast-saindo" : ""
      }`}
      role={tipoValido === "erro" ? "alert" : "status"}
      aria-atomic="true"
    >
      <div className="toast-conteudo">
        <div
          className="toast-icone"
          aria-hidden="true"
        >
          {configuracao.icone}
        </div>

        <div className="toast-informacoes">
          <strong className="toast-titulo">
            {titulo || configuracao.titulo}
          </strong>

          <p className="toast-mensagem">
            {mensagem}
          </p>
        </div>

        <button
          type="button"
          className="toast-fechar"
          onClick={fecharToast}
          aria-label="Fechar notificação"
        >
          ×
        </button>
      </div>

      <div
        className="toast-progresso"
        aria-hidden="true"
      >
        <div
          className="toast-progresso-barra"
          style={{
            animationDuration: `${duracaoValida}ms`,
          }}
        />
      </div>
    </div>
  );
}

export default Toast;