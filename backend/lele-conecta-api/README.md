# Lelé Conecta API (back-end)

API REST em Java 21 + Spring Boot 3.5 + PostgreSQL, usada pelo **Web Site App** (clientes) e pelo **Sistema da Loja** (administração).
Segue a estrutura por módulo do guia técnico: `entity`, `repository`, `service`, `controller`, `dto` e `mapper`.

## Como rodar

1. Banco: `lele_da_cuca_db` no PostgreSQL (porta 5433), com o schema `public` vazio.
2. Migrações: os scripts oficiais ficam em `database/migrations` (V001–V015). O Maven copia esses arquivos para `db/migration`, e o Flyway os aplica sozinho ao iniciar a API.
3. Variáveis: veja `.env.example`. Para rodar em dev, basta `DB_PASSWORD`, `ADMIN_EMAIL` e `ADMIN_SENHA`. O segredo HMAC tem um valor de desenvolvimento no perfil `dev`.
4. Execução: `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
5. Testes: `./mvnw test`. Os testes unitários não precisam de banco. O `LeleConectaApiApplicationTests` só roda quando `DB_PASSWORD` está definida.

Na primeira inicialização, a API cria a conta administrativa única (id = 1) a partir de `ADMIN_EMAIL` e `ADMIN_SENHA`. Depois disso, remova `ADMIN_SENHA` das variáveis.
No perfil `dev`, os códigos de verificação e de recuperação (6 dígitos) aparecem no log, porque ainda não existe provedor de e-mail.

## Como os front-ends devem chamar a API

- Use `fetch(url, { credentials: 'include' })`. A sessão fica num cookie HttpOnly (`LELE_SESSAO`).
- **CSRF**: chame `GET /api/auth/csrf` uma vez e envie o token no cabeçalho `X-XSRF-TOKEN` em todo POST, PUT, PATCH e DELETE.
- **Idempotency-Key** (UUID, `crypto.randomUUID()`): obrigatório no checkout do site (`POST /api/publico/pedidos`), em pagamentos e em estornos. Se precisar reenviar a mesma operação, use a mesma chave.
- O front-end **não define preço nem total**: a API recalcula tudo (promoção, desconto, taxa).
- Erros seguem sempre o mesmo formato: `{ status, erro, mensagem, caminho, campos }`. Códigos usados: 400 (validação), 401, 403, 404, 409 (conflito/lotado), 422 (regra de negócio), 423 (sessão bloqueada, peça o PIN) e 429 (muitas tentativas).
- Tempo real no Sistema da Loja: `new EventSource('/api/admin/pedidos/eventos', { withCredentials: true })` recebe o evento `pedido`. Ao reconectar, recarregue a lista pela API REST.

## Rotas principais

| Área | Rotas |
|---|---|
| Autenticação | `GET /api/auth/csrf`, `GET /api/auth/sessao`, `POST /api/auth/admin/login`, `POST /api/auth/cliente/login`, `POST /api/auth/logout`, `POST /api/auth/sessao/bloquear`, `POST /api/auth/sessao/desbloquear` (PIN) |
| Conta do cliente | `POST /api/auth/cliente/cadastro`, `/cliente/verificar-email`, `/cliente/reenviar-verificacao`, `/cliente/recuperacao/solicitar` e `/confirmar`, `/admin/recuperacao/solicitar` e `/confirmar` |
| Público | `GET /api/publico/loja`, `/cardapio?periodo=ALMOCO`, `/categorias`, `/produtos/{id}`, `/promocoes/marmita-do-dia`, `/horarios-funcionamento`, `/entregas/disponibilidade`, `/entregas/taxa?distanciaKm=`, `/formas-pagamento`, `POST /pedidos`, `GET /pedidos/acompanhamento` (cabeçalho `X-Acompanhamento-Token`) |
| Cliente logado | `/api/cliente/perfil` (GET/PUT/DELETE), `/perfil/senha`, `/enderecos` (CRUD + `/{id}/principal`), `/pedidos` (GET/POST), `/pedidos/{id}`, `/pedidos/{id}/cancelar` |
| Loja: pedidos | `/api/admin/pedidos` (GET filtros/POST), `/{id}`, `/{id}/status` (PATCH), `/{id}/cancelar`, `/{id}/itens`, `/{id}/horario-entrega`, `/{id}/endereco`, `/{id}/alteracoes`, `/eventos` (SSE) |
| Loja: cardápio | `/api/admin/categorias` (+ `/ordem`, `/{id}/ativo`), `/produtos` (+ `/acoes-em-massa`), `/categorias/{id}/produtos/ordem`, `/promocoes` |
| Loja: clientes | `/api/admin/clientes` (+ `/{id}/ativo`, `/{id}/enderecos`) |
| Loja: administração | `/api/admin/usuario` (+ `/senha`, `/pin`), `/configuracoes`, `/canais`, `/horarios-funcionamento`, `/excecoes-funcionamento` |
| Loja: entregas | `/api/admin/entregas?data=`, `/entregas/disponibilidade`, `/entregas/pedido/{id}/saida`, `/entregue`, `/nao-realizada`, `/horarios-entrega`, `/excecoes-horarios-entrega`, `/taxas-entrega` |
| Loja: financeiro | `/api/admin/pedidos/{id}/pagamentos` (GET situação / POST), `/pagamentos/{id}/confirmar`, `/cancelar`, `/pagamentos/{id}/estornos`, `/estornos/{id}/confirmar`, `/cancelar`, `/caixas` (+ `/atual`, `/atual/suprimentos`, `/atual/sangrias`, `/atual/fechamento`), `/repasses`, `/formas-pagamento` |
| Loja: painel | `GET /api/admin/dashboard?data=` |

## Arquivos além da estrutura original

Para não espalhar a mesma lógica em vários lugares, foram criados alguns arquivos de apoio que não estavam na lista:

- `shared/dominio/Periodo.java`: enum ALMOCO/JANTAR usado em vários módulos.
- `seguranca/entity/CodigoSeguranca.java`: interface comum aos códigos de 6 dígitos.
- `seguranca/auth/UsuarioAutenticado.java`, `SessaoFilter.java`, `AuditoriaSeguranca.java`, `AuthRequest.java` e `AuthResponse.java`.
- `pedido/service/CalculadoraPedido.java`: cálculo de valores e da Marmita do Dia, isolado e testado.
- `integracao/mensagem/EnvioMensagemGateway.java` e `LogEnvioMensagemGateway.java`: o envio de e-mail/SMS que hoje só grava no log.

DTOs auxiliares, como `PedidoRequest.AlterarStatus`, ficam como records aninhados dentro dos DTOs previstos.

## Decisões pendentes (marcadas com `TODO` no código)

| Item | O que foi feito agora |
|---|---|
| Taxas entre 4 km e 7,5 km | Só existe a faixa aprovada (0 a 4 km, grátis). Acima disso a entrega é recusada, e nenhuma taxa foi inventada. Cadastre as faixas em `/api/admin/taxas-entrega` quando forem aprovadas. |
| AT-06: snapshot da promoção | Na edição, os produtos que já estavam no pedido mantêm o preço histórico, e o cálculo usa a mesma promoção do pedido ou, se ele não tinha, a promoção vigente na data em que foi feito. |
| Nova tentativa de entrega | `ENTREGA_NAO_REALIZADA` é um estado final, e a vaga da faixa continua ocupada. |
| Distância de rota (mapas) | A distância chega na requisição e é validada contra os limites da loja. Deve passar a ser calculada no servidor quando houver integração de mapas. |
| Pagamento online, e-mail/SMS, iFood/99Food | Nada disso é simulado. A modalidade ONLINE é recusada, os pedidos de plataforma são registrados manualmente e o envio de mensagens só grava no log. |
| Persistência de sessões | As sessões ficam em memória: reiniciar a API desconecta todo mundo. |
| AJ07: importação histórica, regularização de caixa fechado, conciliação de repasses, retenção LGPD | Não implementados. O cliente pode encerrar a própria conta, e os dados pessoais são anonimizados. |

## O que já foi verificado e o que ainda falta

- **Banco**: as 15 migrações rodaram num PostgreSQL limpo e criaram 28 tabelas, 338 atributos e 29 FKs (21 RESTRICT, 4 CASCADE, 4 SET NULL), batendo com o guia. Também foram testados os códigos sequenciais, a view de ocupação, as restrições de sobreposição e caixa único, e o bloqueio de exclusão de pedidos e de alteração de históricos.
- **Java**: todo o código passou por uma checagem de tipos com `javac` e os 28 testes unitários passaram.
- **Ainda não verificado**: o build completo com o Maven e a subida da aplicação, porque o ambiente onde o código foi gerado não tinha acesso ao Maven Central. Rode `./mvnw test` e `./mvnw spring-boot:run` na sua máquina. Se o `ddl-auto=validate` acusar o tipo de alguma coluna (por exemplo `timestamptz`, `inet`, `jsonb` ou `char(2)`), anote a mensagem. Como contorno temporário, use `spring.jpa.hibernate.ddl-auto=none`.
