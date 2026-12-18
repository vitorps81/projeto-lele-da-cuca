import { useEffect, useId, useRef } from "react";
import "./ConfirmacaoModal.css";

/* 01. Componente de confirmação */

function ConfirmacaoModal({
  aberto,
  titulo = "Confirmar ação",
  mensagem = "Deseja realmente continuar?",
  textoCancelar = "Cancelar",
  textoConfirmar = "Confirmar",
  aoCancelar,
  aoConfirmar,
}) {
  const tituloId = useId();
  const mensagemId = useId();
  const modalRef = useRef(null);
  const botaoCancelarRef = useRef(null);
  const aoCancelarRef = useRef(aoCancelar);

  useEffect(() => {
    aoCancelarRef.current = aoCancelar;
  }, [aoCancelar]);

  /* 02. Gerenciamento de foco e teclado */

  useEffect(() => {
    if (!aberto) return;

    const elementoAnterior = document.activeElement;

    botaoCancelarRef.current?.focus({
      preventScroll: true,
    });

    const aoPressionarTecla = (event) => {
      const modal = modalRef.current;

      if (!modal || event.defaultPrevented) return;

      if (event.key === "Escape") {
        event.preventDefault();
        aoCancelarRef.current?.();
        return;
      }

      if (event.key !== "Tab") return;

      const elementos = Array.from(
        modal.querySelectorAll(
          'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]'
        )
      ).filter(
        (elemento) =>
          !elemento.matches(":disabled") &&
          elemento.tabIndex >= 0 &&
          elemento.getClientRects().length > 0 &&
          getComputedStyle(elemento).visibility === "visible" &&
          !elemento.closest("[inert]")
      );

      if (elementos.length === 0) {
        event.preventDefault();
        modal.focus();
        return;
      }

      const primeiro = elementos[0];
      const ultimo = elementos[elementos.length - 1];
      const atual = document.activeElement;

      if (
        event.shiftKey &&
        (atual === primeiro || !elementos.includes(atual))
      ) {
        event.preventDefault();
        ultimo.focus();
      } else if (
        !event.shiftKey &&
        (atual === ultimo || !elementos.includes(atual))
      ) {
        event.preventDefault();
        primeiro.focus();
      }
    };

    document.addEventListener("keydown", aoPressionarTecla);

    return () => {
      document.removeEventListener("keydown", aoPressionarTecla);

      if (elementoAnterior?.isConnected) {
        elementoAnterior.focus?.({
          preventScroll: true,
        });
      }
    };
  }, [aberto]);

  if (!aberto) return null;

  /* 03. Interface */

  return (
    <div className="confirmacao-modal-overlay">
      <div
        ref={modalRef}
        className="confirmacao-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={mensagemId}
        tabIndex={-1}
      >
        <header className="confirmacao-modal-cabecalho">
          <div
            className="confirmacao-modal-icone"
            aria-hidden="true"
          >
            !
          </div>

          <h2 id={tituloId}>{titulo}</h2>
        </header>

        <p
          id={mensagemId}
          className="confirmacao-modal-mensagem"
        >
          {mensagem}
        </p>

        <footer className="confirmacao-modal-acoes">
          <button
            ref={botaoCancelarRef}
            type="button"
            className="confirmacao-modal-cancelar"
            onClick={aoCancelar}
          >
            {textoCancelar}
          </button>

          <button
            type="button"
            className="confirmacao-modal-confirmar"
            onClick={aoConfirmar}
          >
            {textoConfirmar}
          </button>
        </footer>
      </div>
    </div>
  );
}

export default ConfirmacaoModal;
