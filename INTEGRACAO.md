# Lelé Conecta — Integração Back-end × Front-end

Este pacote reúne os quatro projetos já integrados:

| Pasta | O que é | Porta (dev) |
|---|---|---|
| `backend/lele-conecta-api` | API Java 21 + Spring Boot 3.5 (sessão por cookie, CSRF, Flyway) | 8080 |
| `database` | Migrações V001–V016, seed, consultas, testes e documentação | PostgreSQL 5432 |
| `sistema-loja` | Sistema da Loja (React 19 + Vite) | 5173 |
| `web-app` | Web Site App (HTML/CSS/JS + i18n) | 5500 |

---

## 1. Como rodar (desenvolvimento)

### 1.1 Banco
```bash
createdb lele_da_cuca_db
```
As migrações rodam sozinhas quando a API sobe (o `pom.xml` copia `database/migrations` para o classpath).

Para ter o cardápio do site cadastrado, rode **uma vez**, depois da primeira subida da API:
```bash
psql -d lele_da_cuca_db -f database/seeds/dados_demonstrativos.sql
```

### 1.2 API
```bash
cd backend/lele-conecta-api
export DB_URL=jdbc:postgresql://localhost:5432/lele_da_cuca_db
export DB_USERNAME=postgres
export DB_PASSWORD=********        # nunca versionar
export ADMIN_EMAIL=admin@lele.com  # administrador inicial (criado se não existir)
export ADMIN_SENHA=********
export APP_CORS_ORIGENS=http://localhost:5173,http://localhost:5500
./mvnw spring-boot:run
```
Em desenvolvimento, os códigos de verificação/recuperação aparecem no log com o prefixo `[DEV]` (não há envio real de e-mail ainda).

### 1.3 Sistema da Loja
```bash
cd sistema-loja
npm install
npm run dev          # usa VITE_API_URL do .env.local (http://localhost:8080)
```

### 1.4 Web Site App
Sirva a pasta `web-app` em `http://localhost:5500` (ex.: Live Server do VS Code ou `python -m http.server 5500`).
A URL da API fica em `web-app/JS/config.js` (padrão `http://localhost:8080`; em produção use `window.LELE_API_URL` ou `<meta name="lele-api-url">`).

> A porta precisa ser exatamente uma das liberadas em `APP_CORS_ORIGENS`, senão o navegador bloqueia as chamadas.

---

## 2. O que foi integrado

### Sistema da Loja (todas as telas usam a API)
| Tela | Endpoints |
|---|---|
| Login / sessão | `/api/auth/*` (já integrado pelo Vítor) |
| Cardápio e categorias | `/api/admin/produtos`, `/api/admin/categorias` (ações em massa, reordenação, ativar/desativar) |
| Marmita do Dia | `/api/admin/marmitas` (criar, copiar, rascunho salvo automaticamente, publicar, encerrar) |
| Pedidos | `/api/admin/pedidos/detalhados` (lista), `POST /api/admin/pedidos`, `PATCH …/status`, `POST …/cancelar`, `PUT …/itens`, `PUT …/horario-entrega`, `PUT …/endereco`, pagamentos em `/api/admin/pedidos/{id}/pagamentos` |
| Tempo real | SSE `/api/admin/pedidos/eventos` (+ recarga a cada 60 s como garantia) |
| Horários de entrega | `/api/admin/horarios-entrega` + ocupação de hoje em `/api/admin/entregas/disponibilidade` |
| Clientes | `/api/admin/clientes` + endereço principal em `/api/admin/clientes/{id}/enderecos` |
| Configurações | `/api/admin/configuracoes`, `/api/admin/horarios-funcionamento`, `/api/admin/formas-pagamento`, canal WEB em `/api/admin/canais` |
| Canais → Web Site App | Pausar/retomar pedidos do site (`aceitaPedidos` do canal WEB) |
| Dashboard, Histórico, Relatórios, Canais | Derivados dos pedidos da API (últimos 90 dias) |

Mapeamentos usados nas telas (o formato visual antigo foi mantido):
- Status: PENDENTE=Pendente, EM_PREPARO=Em preparo, PRONTO=Pronto, SAIU_PARA_ENTREGA=Em entrega, CONCLUIDO=Entregue/Finalizado, CANCELADO=Cancelado, ENTREGA_NAO_REALIZADA=Não entregue.
- Canais: LOJ=loja, WEB=website, IFO=ifood, 99F=99food. O número exibido é o código do pedido (ex.: LOJ-000002).
- Débito no formulário: convencional=DEBITO, voucher=VOUCHER, vale-alimentação=VALE_ALIMENTACAO, vale-refeição=VALE_REFEICAO, Banrisul=BANRICOMPRAS.

### Web Site App
- **Cardápio**: preços, disponibilidade e descrições vêm de `/api/publico/cardapio`. Cada card é ligado pelo `data-produto-id` = código do produto em minúsculas (ALMOCO-01 → `almoco-01`). Produto sem cadastro ou indisponível fica com o botão desabilitado.
- **Marmita do Dia**: tabela, preço e promoção vêm de `/api/publico/marmita-do-dia`; sem publicação no dia, o botão fica desabilitado.
- **Outras Delícias**: qualquer produto cadastrado no Sistema da Loja sem card fixo no HTML aparece ali automaticamente.
- **Carrinho**: nova chave `lele_carrinho_v2` (o carrinho de teste antigo é descartado). Subtotal estimado já aplica a promoção da marmita.
- **Finalizar pedido**: situação da loja, faixas de entrega reais, taxa calculada pela distância, envio com `Idempotency-Key` (reenvio não duplica). Pagamento na entrega/retirada fica registrado como **pendente** para a loja confirmar.
- **Acompanhamento** (`HTML/acompanhamento.html`, novo): mostra os pedidos feitos no navegador usando o token de acompanhamento (atualiza a cada 20 s).
- **Minha Conta** (`HTML/login.html`, antes vazio): login, cadastro, verificação por código, recuperação de senha, perfil e últimos pedidos. Cliente logado faz o pedido por `/api/cliente/pedidos`.
- Textos novos traduzidos em PT, EN e ES.

### Back-end (mudanças desta etapa, sobre a versão modificada pelo Vítor)
1. **V016 + módulo `marmita/`**: cardápio diário da Marmita do Dia. Ao publicar, a promoção do dia e o produto `MARMITA-DIA` (preço/disponibilidade) são ajustados; a promoção vigente passa a seguir o cardápio publicado.
2. **`GET /api/admin/pedidos/detalhados`**: pedidos com itens, entrega e resumo de pagamento numa só chamada (máx. 93 dias).
3. **`pagamento` opcional no `PedidoRequest`** (`{ formaPagamento, trocoPara }`): o site informa como vai pagar; a API cria um pagamento PENDENTE (modalidade NO_ATENDIMENTO) com troco validado. `PLATAFORMA` é recusada.
4. **`/api/publico/loja`** agora devolve também `cidade` e `estado` (para preencher o endereço de entrega).
5. **Promoção da marmita**: `vigenteHoje` passou a vir `true` quando a promoção vem do cardápio diário publicado.
6. `ProdutoRepository.findByCodigo` e consultas em lote para pedidos/pagamentos/estornos.

---

## 3. Decisões tomadas (conferir)

- **Fechamento temporário** (Configurações) = pausar os pedidos do canal WEB. Não fecha iFood/99Food nem o balcão.
- **Exclusão definitiva** de produtos e horários não existe na API: "arquivar" = desativar; "excluir horário" = desativar (preserva histórico).
- **Imagens de produto**: só URL (http/https). O envio de arquivo mostra aviso; Base64 não é gravado.
- **Campo "Responsável"** (Configurações) e **observações do cliente** ainda não existem no banco: ficam só na sessão.
- **Distância da entrega**: digitada pelo atendente e, no site, informada pelo cliente; a API valida contra o máximo (7,5 km). Com integração de mapas ela passa a ser calculada no servidor.
- **Retirada** não usa faixa de entrega: o horário vai nas observações do pedido e o período (almoço/jantar) segue a janela do dia.
- **Trocar o tipo de atendimento** de um pedido existente não é permitido pela API: cancelar e registrar outro.

## 4. Pendências (dependem da loja ou de serviços externos)

- **Taxas entre 4 km e 7,5 km**: só existe a faixa grátis até 4 km. Acima disso a API responde "Ainda não há taxa de entrega definida…". Cadastrar os valores aprovados em `/api/admin/taxas-entrega`.
- **Cidade/UF do restaurante**: preencher em Configurações → Estabelecimento (usadas como padrão no endereço de entrega).
- **Pagamento on-line / PIX automático**, **envio real de e-mail/SMS**, **mapas** e **integração iFood/99Food**.
- **Upload de imagens** (armazenamento de arquivos).
- `database/migrations.zip` e `tests.zip` são cópias antigas (até V015); a pasta `database/migrations` é a oficial.
- Aviso de lint pré-existente em `sistema-loja/src/contexts/AuthContext.jsx` (react-refresh/only-export-components): não afeta o build.

## 5. Testes executados

- API compilada com as dependências do JAR do projeto e iniciada em PostgreSQL 16: Flyway V001–V016 aplicado e `ddl-auto=validate` sem erros.
- Sistema da Loja: `npm run build` e ESLint sem erros novos; testes E2E (Chrome/Playwright) contra a API real:
  login → todas as telas carregam; salvar Configurações; cadastrar cliente com endereço; criar pedido de entrega (taxa pela distância, pagamento PIX confirmado); mudar status; editar e republicar a Marmita do Dia (preço refletido no produto).
- Web Site App (E2E): preços e disponibilidade da API, tabela/promoção da marmita, "Outras Delícias" dinâmica, pedido de entrega com troco (pagamento pendente criado), acompanhamento por token, cadastro → verificação por código → login → perfil.
- Tempo real: pedido feito no site aparece na aba "Web Site App" do Sistema da Loja em poucos segundos (SSE).
- Regras confirmadas: marmita não é vendida no jantar; faixa recusada sem antecedência mínima; promoção 2+ marmitas a R$ 19,00 aplicada pelo servidor.
