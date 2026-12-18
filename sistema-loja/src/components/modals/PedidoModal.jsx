import Modal from "./Modal.jsx";

/* 01. Configurações e funções auxiliares */

const moeda = (valor) =>
  Number.isFinite(valor)
    ? new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(valor)
    : "Não informado";

const atendimentos = {
  entrega: "Entrega",
  retirada: "Retirada",
  local: "Consumo no local",
  consumo: "Consumo no local",
  "consumo-local": "Consumo no local",
};

const pagamentos = {
  pix: "PIX",
  dinheiro: "Dinheiro",
  credito: "Cartão de crédito",
  debito: "Cartão de débito",
};

const situacoes = {
  pendente: "Aguardando pagamento",
  pago: "Pagamento realizado",
  parcial: "Pagamento parcial",
  devolver: "Valor a devolver",
};

const conclusoes = {
  entrega: "Pedido entregue ao cliente",
  retirada: "Pedido retirado pelo cliente",
  local: "Pedido servido e atendimento concluído",
  consumo: "Pedido servido e atendimento concluído",
  "consumo-local": "Pedido servido e atendimento concluído",
};

const dataFormatada = (valor) =>
  !valor
    ? "Não registrada"
    : Number.isFinite(new Date(valor).getTime())
      ? new Intl.DateTimeFormat("pt-BR", {
          dateStyle: "short",
          timeStyle: "medium",
          timeZone: "America/Sao_Paulo",
        }).format(new Date(valor))
      : "Data inválida";

const possuiPromocao = (item) =>
  item.produtoId === "PROD-001" &&
  item.promocaoAplicada === true &&
  Number.isFinite(item.precoNormal) &&
  Number.isFinite(item.precoUnitario) &&
  Number.isFinite(item.descontoMarmita) &&
  item.descontoMarmita > 0 &&
  item.precoNormal > item.precoUnitario;

/* 02. Estilos auxiliares */

const linha = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  padding: "10px 0",
  borderBottom: "1px solid var(--borda)",
};

const botao = {
  padding: "11px 22px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "700",
};

/* 03. Componentes auxiliares */

function Secao({ titulo, dados, children }) {
  return (
    <section
      style={{
        border: "1px solid var(--borda)",
        borderRadius: "12px",
        padding: "16px",
        marginBottom: "14px",
      }}
    >
      <h3
        style={{
          margin: "0 0 8px",
          color: "var(--cor-texto)",
        }}
      >
        {titulo}
      </h3>

      {dados?.map(([rotulo, valor]) => (
        <div key={rotulo} style={linha}>
          <span
            style={{
              color: "var(--cor-texto-secundario)",
            }}
          >
            {rotulo}
          </span>

          <strong
            style={{
              textAlign: "right",
              overflowWrap: "anywhere",
            }}
          >
            {valor ?? "Não informado"}
          </strong>
        </div>
      ))}

      {children}
    </section>
  );
}

function ProdutoPedido({ item }) {
  const promocaoAplicada = possuiPromocao(item);

  const valorTotal =
    (Math.round(item.precoUnitario * 100) * item.quantidade) / 100;

  return (
    <div style={linha}>
      <div className="pedido-modal-produto-info">
        <strong>{item.nome}</strong>

        <div className="pedido-modal-produto-precos">
          <span>{item.quantidade} ×</span>

          {promocaoAplicada && (
            <span className="pedido-modal-preco-original">
              {moeda(item.precoNormal)}
            </span>
          )}

          <span
            className={promocaoAplicada ? "pedido-modal-preco-promocional" : ""}
          >
            {moeda(item.precoUnitario)}
          </span>
        </div>

        {promocaoAplicada && (
          <div className="pedido-modal-promocao">
            <span className="pedido-modal-promocao-badge">
              ✓ Promoção aplicada
            </span>

            <span className="pedido-modal-promocao-economia">
              Economia de {moeda(item.descontoMarmita)}
            </span>
          </div>
        )}
      </div>

      <strong className="pedido-modal-produto-total">
        {moeda(valorTotal)}
      </strong>
    </div>
  );
}

/* 04. Componente principal */

export default function PedidoModal({
  pedido,
  canal,
  onClose,
  onEditar,
  podeEditar = false,
}) {
  if (!pedido) return null;

  const tipo = pedido.tipoAtendimento;
  const endereco = pedido.enderecoEntrega;

  const itens = Array.isArray(pedido.itens) ? pedido.itens : [];

  /* 05. Valores e informações promocionais */

  const descontoTotalMarmitas =
    itens.reduce(
      (total, item) =>
        total +
        (possuiPromocao(item) ? Math.round(item.descontoMarmita * 100) : 0),
      0,
    ) / 100;

  const promocaoAplicada = descontoTotalMarmitas > 0;

  const subtotalSemPromocao = Number.isFinite(pedido.subtotal)
    ? (Math.round(pedido.subtotal * 100) +
        Math.round(descontoTotalMarmitas * 100)) /
      100
    : undefined;

  const pago =
    pedido.valorPagoConfirmado ??
    (pedido.situacaoPagamento === "pago"
      ? pedido.valor
      : pedido.situacaoPagamento === "pendente"
        ? 0
        : undefined);

  const pendente =
    pedido.valorPendente ??
    (Number.isFinite(pago) && Number.isFinite(pedido.valor)
      ? Math.max(0, Math.round((pedido.valor - pago) * 100) / 100)
      : undefined);

  const devolver =
    pedido.valorADevolver ??
    (Number.isFinite(pago) && Number.isFinite(pedido.valor)
      ? Math.max(0, Math.round((pago - pedido.valor) * 100) / 100)
      : undefined);

  /* 06. Estrutura do modal */

  return (
    <Modal
      aberto={Boolean(pedido)}
      titulo={`Detalhes do Pedido - ${pedido.id}`}
      tamanho="grande"
      onClose={onClose}
    >
      <div className="pedido-modal-detalhes">
        {/* Informações do pedido */}

        <Secao
          titulo="01. Informações do pedido"
          dados={[
            ["Número do pedido", pedido.id],
            ["Cliente", pedido.cliente],
            [
              "Cadastro do cliente",
              pedido.clienteId || "Sem vínculo cadastral",
            ],
            ["Telefone", pedido.telefone || "Não informado"],
            ["Canal de venda", canal],
            ["Horário", pedido.horario],
            ["Status", pedido.status],
            ...(pedido.status === "Finalizado"
              ? [
                  ["Conclusão", conclusoes[tipo] ?? "Atendimento concluído"],
                  [
                    "Data e hora da conclusão",
                    dataFormatada(pedido.dataFinalizacao),
                  ],
                ]
              : []),
          ]}
        />

        {/* Produtos do pedido */}

        <Secao titulo="02. Produtos do pedido">
          {itens.length ? (
            itens.map((item, i) => (
              <ProdutoPedido key={`${item.produtoId}-${i}`} item={item} />
            ))
          ) : (
            <p>Produtos não informados neste pedido.</p>
          )}
        </Secao>

        {/* Atendimento */}

        <Secao
          titulo="03. Atendimento"
          dados={[
            ["Tipo", atendimentos[tipo] ?? "Não informado"],
            ...(tipo === "entrega"
              ? [
                  ["Horário de entrega", pedido.horarioEntrega],
                  ["Rua", endereco?.rua],
                  ["Número", endereco?.numero],
                  ["Bairro", endereco?.bairro],
                  ["CEP", endereco?.cep || "Não informado"],
                  ["Complemento", endereco?.complemento || "Não informado"],
                  ["Referência", endereco?.referencia || "Não informado"],
                ]
              : tipo === "retirada"
                ? [["Horário de retirada", pedido.horarioRetirada]]
                : []),
          ]}
        />

        {/* Pagamento */}

        <Secao
          titulo="04. Pagamento"
          dados={[
            ["Forma", pagamentos[pedido.formaPagamento] ?? "Não informado"],
            [
              "Situação",
              situacoes[pedido.situacaoPagamento] ?? "Não informado",
            ],
            ["Valor pago", moeda(pago)],
            ["Valor pendente", moeda(pendente)],
            ["Valor a devolver", moeda(devolver)],
            ...(pedido.formaPagamento === "dinheiro"
              ? [
                  [
                    "Precisa de troco",
                    pedido.precisaTroco === "sim"
                      ? "Sim"
                      : pedido.precisaTroco === "nao" ||
                          pedido.precisaTroco === false
                        ? "Não"
                        : "Não informado",
                  ],
                  [
                    "Valor para troco",
                    pedido.valorRecebido != null &&
                    String(pedido.valorRecebido).trim() !== ""
                      ? moeda(
                          Number(
                            String(pedido.valorRecebido).replace(",", "."),
                          ),
                        )
                      : "Não informado",
                  ],
                  ["Troco", moeda(pedido.valorTroco)],
                ]
              : []),
            ...(pedido.formaPagamento === "pix" && pedido.identificadorPix
              ? [["Identificador PIX", pedido.identificadorPix]]
              : []),
            ...(pedido.formaPagamento === "debito" && pedido.tipoCartaoDebito
              ? [["Tipo de débito", pedido.tipoCartaoDebito]]
              : []),
          ]}
        />

        {/* Valores */}

        <Secao
          titulo="05. Valores"
          dados={[
            ...(promocaoAplicada
              ? [
                  ["Subtotal sem promoção", moeda(subtotalSemPromocao)],
                  [
                    "Desconto das marmitas",
                    <span className="pedido-modal-valor-desconto">
                      − {moeda(descontoTotalMarmitas)}
                    </span>,
                  ],
                ]
              : []),
            ["Subtotal", moeda(pedido.subtotal)],
            ["Taxa de entrega", moeda(pedido.taxaEntrega)],
            ["Valor total", moeda(pedido.valor)],
          ]}
        >
          {promocaoAplicada && (
            <div className="pedido-modal-economia-total">
              <span className="pedido-modal-economia-icone">✓</span>

              <div>
                <strong>Promoção da Marmita do Dia</strong>
                <p>
                  O cliente economizou{" "}
                  <strong>{moeda(descontoTotalMarmitas)}</strong> neste pedido.
                </p>
              </div>
            </div>
          )}
        </Secao>

        {/* Observações */}

        <Secao titulo="06. Observações">
          <p
            style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {pedido.observacoes || "Nenhuma observação informada."}
          </p>
        </Secao>
      </div>

      {/* Botões de ação */}

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "12px",
          marginTop: "24px",
        }}
      >
        {podeEditar && (
          <button
            type="button"
            onClick={onEditar}
            style={{
              ...botao,
              background: "var(--cor-superficie)",
              color: "var(--verde)",
              border: "1px solid var(--verde)",
            }}
          >
            Editar Pedido
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          style={{
            ...botao,
            background: "var(--verde)",
            color: "var(--cor-fundo)",
            border: "none",
          }}
        >
          Fechar
        </button>
      </div>
    </Modal>
  );
}
