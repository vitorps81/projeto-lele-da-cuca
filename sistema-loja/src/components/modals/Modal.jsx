import { useEffect, useId, useRef } from "react";
import "./Modal.css";

/* 01. Componente base */

function Modal({
  aberto,
  titulo,
  onClose,
  children,
  tamanho = "padrao",
}) {
  const tituloId = useId();
  const modalRef = useRef(null);
  const botaoFecharRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /* 02. Gerenciamento de foco e teclado */

  useEffect(() => {
    if (!aberto) return;

    const elementoAnterior = document.activeElement;
    const overflowAnterior = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    botaoFecharRef.current?.focus({ preventScroll: true });

    const aoPressionarTecla = (event) => {
      const modal = modalRef.current;

      if (!modal || event.defaultPrevented) return;

      if (document.querySelector(".confirmacao-modal-overlay")) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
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
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener("keydown", aoPressionarTecla);

      if (elementoAnterior?.isConnected) {
        elementoAnterior.focus?.({ preventScroll: true });
      }
    };
  }, [aberto]);

  if (!aberto) return null;

  /* 03. Interface */

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCloseRef.current?.();
        }
      }}
    >
      <section
        ref={modalRef}
        className={`modal-container modal-${tamanho}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
      >
        <div className="modal-header">
          <h2 id={tituloId}>{titulo}</h2>

          <button
            ref={botaoFecharRef}
            type="button"
            className="modal-fechar"
            onClick={() => onCloseRef.current?.()}
            aria-label="Fechar modal"
          >
            ×
          </button>
        </div>

        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}

export default Modal;
