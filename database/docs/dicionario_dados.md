# Lelé Conecta — Dicionário de Dados

## 1. Introdução

Este documento apresenta o dicionário de dados do banco de dados relacional do Lelé Conecta, desenvolvido para o restaurante Lelé da Cuca.

O dicionário de dados descreve as entidades, os atributos, os tipos de dados, as restrições, os valores padrões e as responsabilidades de cada tabela prevista na modelagem.

Seu objetivo é estabelecer uma referência técnica para a implementação, integração, manutenção e evolução do banco de dados e do Back-end da aplicação.

## 2. Informações gerais

| Propriedade | Definição |
|---|---|
| Projeto | Lelé Conecta |
| Banco de dados | lele_da_cuca_db |
| SGBD | PostgreSQL 18 |
| Schema | public |
| Modelo | Relacional |
| Tabelas de negócio previstas | 28 |
| Chaves estrangeiras previstas | 29 |
| Gerenciamento de migrações | Flyway |
| Persistência | Spring Data JPA e Hibernate |
| Codificação | UTF-8 |
| Fuso horário operacional | America/Sao_Paulo |
| Situação | Modelagem definida e implementação física pendente |

A tabela técnica flyway_schema_history não faz parte das 28 tabelas de negócio documentadas.

## 3. Convenções utilizadas

### 3.1. Identificação das entidades

As entidades são identificadas pelos códigos TB-01 até TB-28.

Esses códigos possuem finalidade documental e não representam necessariamente a ordem de criação das tabelas no PostgreSQL.

### 3.2. Nomenclatura

- Nomes de tabelas e atributos em português.
- Utilização de letras minúsculas.
- Utilização do padrão snake_case.
- Ausência de espaços e acentos nos identificadores SQL.
- Nomes descritivos para tabelas, atributos e restrições.

### 3.3. Legenda das restrições

| Sigla | Significado |
|---|---|
| PK | Chave primária (Primary Key) |
| FK | Chave estrangeira (Foreign Key) |
| NN | Preenchimento obrigatório (NOT NULL) |
| UQ | Restrição de unicidade (UNIQUE) |
| CK | Restrição de validação (CHECK) |
| EX | Restrição de exclusão (EXCLUDE) |
| IDENTITY | Geração automática de identificadores |
| IDX | Índice destinado à otimização de consultas |
| UQ PARCIAL | Unicidade aplicada somente aos registros que atendem determinada condição |
| UQ FUNCIONAL | Unicidade baseada no resultado de uma expressão ou função |
| UQ FUNCIONAL PARCIAL | Unicidade baseada em expressão e aplicada somente aos registros que atendem determinada condição |
| UQ CONDICIONAL | Unicidade aplicada quando determinada condição é atendida |
| UQ COMPOSTA | Unicidade aplicada à combinação de dois ou mais atributos |
| UQ COMPOSTA CONDICIONAL | Unicidade composta aplicada aos registros que atendem determinada condição |
| — | Ausência de valor padrão ou restrição adicional, conforme a coluna |

A coluna Obrigatório indica se o atributo deverá possuir um valor não nulo no registro armazenado.

Atributos gerados automaticamente pelo PostgreSQL podem ser obrigatórios no banco de dados sem exigir preenchimento manual pelo usuário.

### 3.4. Identificadores

As chaves primárias utilizarão, como padrão, o tipo BIGINT com GENERATED ALWAYS AS IDENTITY.

As tabelas usuarios e configuracoes_loja serão exceções, utilizando identificador fixo igual a 1.

As chaves estrangeiras utilizarão o mesmo tipo de dado das respectivas chaves primárias.

### 3.5. Valores monetários

Os valores monetários utilizarão, como padrão, NUMERIC(10,2).

Os cálculos financeiros serão realizados pelo Back-end utilizando BigDecimal.

### 3.6. Datas e horários

| Tipo | Finalidade |
|---|---|
| DATE | Datas de referência |
| TIME | Horários comerciais e operacionais |
| TIMESTAMPTZ | Instantes de criação, alteração e eventos |

Os campos criado_em registrarão o instante de criação dos registros.

Os campos atualizado_em registrarão o instante da última alteração, quando aplicável.

A atualização automática desses campos será realizada por meio de funções e triggers do PostgreSQL.

### 3.7. Exclusão e atualização de registros

As políticas de integridade referencial serão definidas individualmente para cada chave estrangeira.

As ações previstas são:

| Ação | Comportamento |
|---|---|
| RESTRICT | Impede a operação quando existem registros dependentes |
| CASCADE | Propaga a exclusão aos registros dependentes |
| SET NULL | Remove a referência sem excluir o registro dependente |

As chaves estrangeiras utilizarão ON UPDATE RESTRICT.

A exclusão lógica será adotada nas entidades comerciais que necessitam preservar informações históricas.

### 3.8. Nomenclatura das restrições

| Prefixo | Finalidade |
|---|---|
| pk_ | Chaves primárias |
| fk_ | Chaves estrangeiras |
| uq_ | Restrições e índices de unicidade |
| ck_ | Restrições CHECK |
| ex_ | Restrições de exclusão |
| idx_ | Índices |
| fn_ | Funções |
| trg_ | Triggers |
| seq_ | Sequências |
| vw_ | Views |

## 4. Catálogo de entidades

| Identificação | Tabela | Módulo |
|---|---|---|
| TB-01 | usuarios | Segurança administrativa |
| TB-02 | recuperacoes_senha | Segurança administrativa |
| TB-03 | eventos_seguranca | Segurança |
| TB-04 | clientes | Clientes |
| TB-05 | enderecos | Clientes |
| TB-06 | recuperacoes_senha_clientes | Segurança dos clientes |
| TB-07 | verificacoes_email_clientes | Segurança dos clientes |
| TB-08 | categorias | Cardápio |
| TB-09 | produtos | Cardápio |
| TB-10 | promocoes | Promoções |
| TB-11 | pedidos | Pedidos |
| TB-12 | itens_pedido | Pedidos |
| TB-13 | historico_status_pedido | Pedidos |
| TB-14 | historico_alteracoes_pedido | Pedidos |
| TB-15 | horarios_entrega | Entregas |
| TB-16 | entregas | Entregas |
| TB-17 | taxas_entrega | Entregas |
| TB-18 | excecoes_horarios_entrega | Entregas |
| TB-19 | formas_pagamento | Financeiro |
| TB-20 | pagamentos | Financeiro |
| TB-21 | estornos_pagamento | Financeiro |
| TB-22 | repasses_plataformas | Financeiro |
| TB-23 | caixas | Financeiro |
| TB-24 | movimentacoes_caixa | Financeiro |
| TB-25 | canais_venda | Administração |
| TB-26 | configuracoes_loja | Administração |
| TB-27 | horarios_funcionamento | Administração |
| TB-28 | excecoes_funcionamento | Administração |

## 5. Usuários, clientes e segurança

Este módulo é responsável pelo gerenciamento da conta administrativa, dos clientes, dos endereços cadastrados e dos mecanismos de segurança da aplicação.

As sete tabelas deste módulo serão implementadas na migração V003__usuarios_clientes_seguranca.sql.

### 5.1. TB-01 — usuarios

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | usuarios |
| Identificação | TB-01 |
| Módulo | Segurança administrativa |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 12 |

#### Descrição

Armazena as informações da única conta administrativa responsável pelo acesso ao Sistema da Loja.

A tabela não representa um cadastro de funcionários e não possui uma estrutura de múltiplos perfis administrativos.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | — | PK, CK | Identificador fixo da conta administrativa |
| nome | VARCHAR(100) | Sim | — | NN | Nome do administrador |
| email | VARCHAR(150) | Sim | — | NN, UQ FUNCIONAL | E-mail administrativo |
| telefone | VARCHAR(20) | Não | — | — | Telefone administrativo |
| senha_hash | VARCHAR(255) | Sim | — | NN | Hash da senha administrativa |
| pin_hash | VARCHAR(255) | Não | — | — | Hash do PIN de desbloqueio rápido |
| email_verificado | BOOLEAN | Sim | FALSE | NN | Indica se o e-mail foi verificado |
| telefone_verificado | BOOLEAN | Sim | FALSE | NN | Indica se o telefone foi verificado |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se a conta está ativa |
| ultimo_acesso | TIMESTAMPTZ | Não | — | — | Instante do último acesso bem-sucedido |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da conta |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Restrições e regras complementares

- O identificador id deverá possuir obrigatoriamente o valor 1.
- A tabela permitirá a existência de, no máximo, uma conta administrativa.
- A criação inicial da conta deverá ocorrer por um procedimento autorizado.
- Não haverá cadastro administrativo público.
- O nome e o e-mail não poderão ser vazios.
- O e-mail deverá possuir unicidade sem diferenciação entre letras maiúsculas e minúsculas.
- A senha deverá ser armazenada exclusivamente em formato de hash seguro.
- O PIN deverá ser armazenado exclusivamente em formato de hash seguro.
- O PIN será utilizado somente para desbloquear uma sessão administrativa válida.
- O PIN não substituirá a senha principal nem os mecanismos de recuperação de acesso.
- O telefone não poderá ser considerado verificado quando estiver ausente.
- A alteração dos dados de contato deverá invalidar a verificação anterior do contato alterado.
- Contas desativadas não poderão realizar autenticação.
- A criação e a recuperação de acesso deverão respeitar os mecanismos de segurança definidos para o Back-end.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| recuperacoes_senha | 1:N |
| eventos_seguranca | 1:N |
| historico_status_pedido | 1:N |
| historico_alteracoes_pedido | 1:N |
| estornos_pagamento | 1:N |
| caixas | 1:N |

A existência da conta administrativa será garantida pelo procedimento autorizado de configuração inicial.

### 5.2. TB-02 — recuperacoes_senha

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | recuperacoes_senha |
| Identificação | TB-02 |
| Módulo | Segurança administrativa |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | usuario_id |
| Quantidade de atributos | 9 |

#### Descrição

Armazena as solicitações e os mecanismos temporários utilizados para a recuperação de acesso da conta administrativa.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da recuperação |
| usuario_id | BIGINT | Sim | — | FK, NN | Identificador da conta administrativa |
| token_hash | VARCHAR(255) | Sim | — | NN, UQ | Representação protegida do código de recuperação |
| canal_envio | VARCHAR(20) | Sim | — | NN, CK | Canal utilizado para envio do código |
| tentativas | INTEGER | Sim | 0 | NN, CK | Quantidade de tentativas de validação |
| expira_em | TIMESTAMPTZ | Sim | — | NN | Instante de expiração |
| utilizado_em | TIMESTAMPTZ | Não | — | — | Instante de utilização bem-sucedida |
| revogado_em | TIMESTAMPTZ | Não | — | — | Instante de revogação |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da solicitação |

#### Valores permitidos

| Atributo | Valor | Descrição |
|---|---|---|
| canal_envio | EMAIL | Recuperação por e-mail |
| canal_envio | SMS | Recuperação por mensagem SMS |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| usuario_id | usuarios(id) | CASCADE | RESTRICT |

#### Restrições e regras complementares

- O usuário administrativo deverá existir.
- O código de recuperação não deverá ser armazenado em texto puro.
- O token_hash deverá ser único.
- Códigos numéricos de baixa entropia deverão utilizar proteção criptográfica com segredo mantido fora do banco de dados.
- A quantidade de tentativas não poderá ser negativa.
- O instante de expiração deverá ser posterior ao instante de criação.
- A validade inicial do código será de 10 minutos.
- Serão permitidas, inicialmente, até cinco tentativas de validação.
- O intervalo mínimo inicial para reenvio será de 60 segundos.
- Códigos expirados, utilizados ou revogados não poderão ser reutilizados.
- Uma nova solicitação deverá invalidar os códigos anteriores aplicáveis.
- A recuperação deverá utilizar um canal de contato previamente verificado.
- A recuperação bem-sucedida deverá invalidar as sessões administrativas anteriores.
- O administrador deverá ser notificado após a alteração da senha.

### 5.3. TB-03 — eventos_seguranca

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | eventos_seguranca |
| Identificação | TB-03 |
| Módulo | Segurança |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | usuario_id, cliente_id |
| Quantidade de atributos | 8 |

#### Descrição

Registra eventos relevantes relacionados à segurança, autenticação, recuperação de acesso e demais operações protegidas da aplicação.

A tabela poderá registrar eventos administrativos, eventos de clientes e eventos sem identificação de uma conta conhecida.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do evento |
| usuario_id | BIGINT | Não | — | FK | Conta administrativa relacionada |
| cliente_id | BIGINT | Não | — | FK | Cliente relacionado |
| tipo_evento | VARCHAR(50) | Sim | — | NN | Classificação do evento |
| sucesso | BOOLEAN | Sim | — | NN | Resultado da operação |
| endereco_ip | INET | Não | — | — | Endereço IP relacionado ao evento |
| descricao | VARCHAR(255) | Não | — | — | Descrição complementar do evento |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de ocorrência do evento |

#### Exemplos de tipos de evento

| Valor | Descrição |
|---|---|
| LOGIN | Tentativa de autenticação |
| LOGOUT | Encerramento de sessão |
| RECUPERACAO_SENHA | Operação de recuperação de acesso |
| ALTERACAO_SENHA | Alteração de senha |
| VERIFICACAO_EMAIL | Operação de verificação de e-mail |
| DESBLOQUEIO_PIN | Tentativa de desbloqueio administrativo |
| BLOQUEIO_TEMPORARIO | Bloqueio decorrente de tentativas inválidas |

Os valores apresentados são exemplos de classificação. O catálogo definitivo de eventos será consolidado durante a implementação dos mecanismos de segurança.

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| usuario_id | usuarios(id) | SET NULL | RESTRICT |
| cliente_id | clientes(id) | SET NULL | RESTRICT |

#### Restrições e regras complementares

- Um evento não poderá estar associado simultaneamente a um usuário administrativo e a um cliente.
- Os dois identificadores poderão ser nulos quando não existir uma conta identificada.
- O tipo do evento deverá possuir um valor válido e não vazio.
- O resultado da operação deverá ser registrado no atributo sucesso.
- Não deverão ser armazenadas senhas, PINs, tokens ou códigos de recuperação.
- Não deverão ser armazenados conteúdos sensíveis de requisições.
- Os registros deverão ser protegidos contra alterações não autorizadas.
- Os endereços IP deverão ser tratados conforme os requisitos aplicáveis de proteção de dados.
- Os prazos de retenção serão definidos posteriormente.

### 5.4. TB-04 — clientes

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | clientes |
| Identificação | TB-04 |
| Módulo | Clientes |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 12 |

#### Descrição

Armazena os dados cadastrais dos clientes do restaurante.

O cadastro será opcional para a realização de pedidos, permitindo que clientes utilizem o Web Site App sem necessariamente possuir uma conta.

Os clientes cadastrados poderão acessar seus dados, endereços, pedidos e configurações de segurança.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do cliente |
| nome | VARCHAR(150) | Sim | — | NN | Nome do cliente |
| nome_busca | TEXT | Sim | — | NN, IDX | Nome normalizado para pesquisa |
| telefone | VARCHAR(20) | Não | — | — | Telefone de contato |
| email | VARCHAR(150) | Não | — | UQ FUNCIONAL PARCIAL | E-mail do cliente |
| senha_hash | VARCHAR(255) | Não | — | — | Hash da senha da conta |
| email_verificado | BOOLEAN | Sim | FALSE | NN | Indica se o e-mail foi verificado |
| telefone_verificado | BOOLEAN | Sim | FALSE | NN | Indica se o telefone foi verificado |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se o cadastro está ativo |
| ultimo_acesso | TIMESTAMPTZ | Não | — | — | Instante do último acesso bem-sucedido |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação do cadastro |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Restrições e regras complementares

- O nome do cliente será obrigatório e não poderá ser vazio.
- O atributo nome_busca será preenchido automaticamente por função e trigger.
- A pesquisa deverá considerar a normalização de letras maiúsculas, minúsculas e acentos.
- O e-mail deverá ser único quando informado, sem diferenciação entre letras maiúsculas e minúsculas.
- A existência de uma senha cadastrada exigirá a existência de um e-mail.
- Um e-mail ausente não poderá ser considerado verificado.
- Um telefone ausente não poderá ser considerado verificado.
- A alteração dos dados de contato deverá invalidar a verificação anterior do contato alterado.
- A criação de uma conta de acesso exigirá nome, e-mail e senha.
- A verificação do e-mail será obrigatória para a utilização autenticada da conta.
- A senha deverá ser armazenada exclusivamente em formato de hash seguro.
- O telefone será opcional no cadastro da conta.
- Os pedidos de entrega própria deverão possuir telefone de contato, independentemente da existência de uma conta.
- O cadastro de endereços não será obrigatório para a criação da conta.
- Não serão exigidos CPF, RG ou data de nascimento para a criação da conta.
- Clientes desativados não poderão realizar autenticação.
- A realização de pedidos como visitante não exigirá a criação automática de uma conta.
- Os dados históricos dos pedidos deverão ser preservados independentemente de alterações cadastrais posteriores.
- Cada cliente autenticado poderá acessar somente os dados e pedidos para os quais possuir autorização.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| enderecos | 1:N |
| recuperacoes_senha_clientes | 1:N |
| verificacoes_email_clientes | 1:N |
| eventos_seguranca | 1:N |
| pedidos | 1:N |

A associação entre um pedido e um cliente cadastrado será opcional.

### 5.5. TB-05 — enderecos

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | enderecos |
| Identificação | TB-05 |
| Módulo | Clientes |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | cliente_id |
| Quantidade de atributos | 15 |

#### Descrição

Armazena os endereços cadastrados pelos clientes, permitindo sua reutilização em pedidos futuros.

Os endereços cadastrados não substituirão as informações históricas armazenadas nos registros de entrega.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do endereço |
| cliente_id | BIGINT | Sim | — | FK, NN | Cliente proprietário do endereço |
| identificacao | VARCHAR(50) | Não | — | — | Identificação personalizada do endereço |
| cep | VARCHAR(8) | Não | — | CK | Código de Endereçamento Postal |
| logradouro | VARCHAR(150) | Sim | — | NN | Nome da rua, avenida ou logradouro |
| numero | VARCHAR(20) | Sim | — | NN | Número do endereço ou indicação S/N |
| complemento | VARCHAR(150) | Não | — | — | Informações complementares |
| bairro | VARCHAR(100) | Sim | — | NN | Bairro do endereço |
| cidade | VARCHAR(100) | Sim | — | NN | Cidade do endereço |
| estado | CHAR(2) | Sim | — | NN, CK | Sigla da unidade federativa |
| referencia | VARCHAR(255) | Não | — | — | Ponto de referência |
| principal | BOOLEAN | Sim | FALSE | NN | Indica o endereço principal |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se o endereço está ativo |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| cliente_id | clientes(id) | CASCADE | RESTRICT |

#### Restrições e regras complementares

- Todo endereço deverá pertencer a um cliente cadastrado.
- O CEP deverá possuir oito dígitos quando informado.
- O CEP será armazenado sem hífen.
- O número será armazenado como texto para permitir valores como S/N.
- Os campos obrigatórios de identificação do endereço não poderão ser vazios.
- O estado deverá corresponder a uma unidade federativa brasileira válida.
- Cada cliente poderá possuir vários endereços cadastrados.
- Cada cliente poderá possuir, no máximo, um endereço principal ativo.
- A unicidade do endereço principal ativo será garantida por índice único parcial.
- A alteração do endereço principal deverá ocorrer de forma transacional.
- Endereços desativados não deverão ser disponibilizados para novos pedidos.
- Um cliente não poderá acessar ou utilizar endereços pertencentes a outro cliente.
- A alteração de um endereço cadastrado não deverá modificar entregas anteriores.
- As informações utilizadas em uma entrega deverão ser preservadas na tabela entregas.
- A exclusão autorizada de um endereço não deverá excluir os registros históricos das entregas.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| clientes | N:1 |
| entregas | 1:N |

### 5.6. TB-06 — recuperacoes_senha_clientes

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | recuperacoes_senha_clientes |
| Identificação | TB-06 |
| Módulo | Segurança dos clientes |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | cliente_id |
| Quantidade de atributos | 9 |

#### Descrição

Armazena as solicitações e os mecanismos temporários utilizados para a recuperação de acesso das contas dos clientes.

Sua estrutura é independente da recuperação de acesso administrativo.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da recuperação |
| cliente_id | BIGINT | Sim | — | FK, NN | Cliente relacionado à solicitação |
| token_hash | VARCHAR(255) | Sim | — | NN, UQ | Representação protegida do código de recuperação |
| canal_envio | VARCHAR(20) | Sim | — | NN, CK | Canal utilizado para envio |
| tentativas | INTEGER | Sim | 0 | NN, CK | Quantidade de tentativas de validação |
| expira_em | TIMESTAMPTZ | Sim | — | NN | Instante de expiração |
| utilizado_em | TIMESTAMPTZ | Não | — | — | Instante de utilização bem-sucedida |
| revogado_em | TIMESTAMPTZ | Não | — | — | Instante de revogação |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da solicitação |

#### Valores permitidos

| Atributo | Valor | Descrição |
|---|---|---|
| canal_envio | EMAIL | Recuperação por e-mail |
| canal_envio | SMS | Recuperação por mensagem SMS |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| cliente_id | clientes(id) | CASCADE | RESTRICT |

#### Restrições e regras complementares

- A solicitação deverá estar associada a um cliente existente.
- O código de recuperação não deverá ser armazenado em texto puro.
- O token_hash deverá ser único.
- Códigos numéricos de baixa entropia deverão utilizar proteção criptográfica com segredo mantido fora do banco de dados.
- A quantidade de tentativas não poderá ser negativa.
- O instante de expiração deverá ser posterior ao instante de criação.
- A validade inicial do código será de 10 minutos.
- Serão permitidas, inicialmente, até cinco tentativas de validação.
- O intervalo mínimo inicial para reenvio será de 60 segundos.
- Códigos expirados, utilizados ou revogados não poderão ser reutilizados.
- Uma nova solicitação deverá invalidar os códigos anteriores aplicáveis.
- A recuperação deverá utilizar um canal de contato previamente verificado.
- A resposta inicial da recuperação não deverá revelar a existência ou inexistência de uma conta.
- A recuperação bem-sucedida deverá invalidar as sessões anteriores do cliente.
- O cliente deverá ser notificado após a alteração da senha.

### 5.7. TB-07 — verificacoes_email_clientes

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | verificacoes_email_clientes |
| Identificação | TB-07 |
| Módulo | Segurança dos clientes |
| Migração | V003 |
| Chave primária | id |
| Chaves estrangeiras | cliente_id |
| Quantidade de atributos | 8 |

#### Descrição

Armazena as solicitações e os mecanismos temporários utilizados para verificar os endereços de e-mail das contas dos clientes.

A verificação tem como finalidade confirmar que o cliente possui acesso ao endereço de e-mail informado.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da verificação |
| cliente_id | BIGINT | Sim | — | FK, NN | Cliente relacionado à verificação |
| token_hash | VARCHAR(255) | Sim | — | NN, UQ | Representação protegida do código de verificação |
| tentativas | INTEGER | Sim | 0 | NN, CK | Quantidade de tentativas de validação |
| expira_em | TIMESTAMPTZ | Sim | — | NN | Instante de expiração |
| utilizado_em | TIMESTAMPTZ | Não | — | — | Instante de utilização bem-sucedida |
| revogado_em | TIMESTAMPTZ | Não | — | — | Instante de revogação |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da verificação |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| cliente_id | clientes(id) | CASCADE | RESTRICT |

#### Restrições e regras complementares

- A verificação deverá estar associada a um cliente existente.
- O cliente deverá possuir um endereço de e-mail cadastrado.
- O código de verificação não deverá ser armazenado em texto puro.
- O token_hash deverá ser único.
- A quantidade de tentativas não poderá ser negativa.
- O instante de expiração deverá ser posterior ao instante de criação.
- Códigos expirados, utilizados ou revogados não poderão ser reutilizados.
- A verificação deverá respeitar os limites de tentativas e reenvios definidos pelo Back-end.
- A confirmação bem-sucedida deverá atualizar o atributo email_verificado da tabela clientes para TRUE.
- A utilização do código e a atualização da verificação deverão ocorrer na mesma transação.
- A alteração do e-mail deverá atualizar email_verificado para FALSE e revogar as verificações pendentes anteriores.
- A confirmação deverá corresponder ao endereço de e-mail atualmente associado à solicitação válida.
- A verificação do e-mail será obrigatória para a utilização autenticada da conta.
- A verificação de e-mail não substituirá a autenticação por senha.

### 5.8. Resumo do módulo

| Identificação | Tabela | Atributos | Chaves estrangeiras |
|---|---|---:|---:|
| TB-01 | usuarios | 12 | 0 |
| TB-02 | recuperacoes_senha | 9 | 1 |
| TB-03 | eventos_seguranca | 8 | 2 |
| TB-04 | clientes | 12 | 0 |
| TB-05 | enderecos | 15 | 1 |
| TB-06 | recuperacoes_senha_clientes | 9 | 1 |
| TB-07 | verificacoes_email_clientes | 8 | 1 |
| Total | 7 tabelas | 73 | 6 |

As tabelas usuarios e clientes deverão ser criadas antes das tabelas que dependem de suas respectivas chaves primárias.

As restrições de unicidade complementar, os índices e os triggers serão implementados nas migrações correspondentes.

Os mecanismos de verificação de telefone e de verificação dos contatos administrativos serão detalhados durante a implementação da segurança, podendo exigir estruturas técnicas complementares.

A estrutura apresentada corresponde à modelagem planejada e deverá ser validada durante a implementação física e os testes.

### 5.9. Complementações técnicas e funcionais

As complementações apresentadas nesta seção correspondem aos apontamentos AT-01, AT-02 e AT-03, aprovados durante a auditoria técnica e funcional da modelagem do banco de dados.

Essas definições complementam as regras anteriormente estabelecidas para usuários, clientes, recuperação de acesso, verificação de contatos, autenticação e segurança.

#### 5.9.1. Verificação dos contatos — AT-01

A verificação dos contatos deverá garantir que os endereços de e-mail e os números de telefone cadastrados estejam efetivamente associados às respectivas contas.

Os atributos email_verificado e telefone_verificado deverão representar o estado real de verificação dos contatos cadastrados.

| Tipo de conta | Contato | Regra de verificação |
|---|---|---|
| Administrativa | E-mail | Necessária para recuperação de acesso por e-mail |
| Administrativa | Telefone | Necessária para recuperação de acesso por SMS |
| Cliente | E-mail | Obrigatória para utilização da conta |
| Cliente | Telefone | Realizada quando exigida pela funcionalidade correspondente |

A obrigatoriedade de verificação do e-mail dos clientes não impedirá a realização de pedidos sem conta.

O fornecimento de um telefone para contato durante uma entrega não exigirá, por si só, a criação de uma conta ou a verificação desse número.

A tabela verificacoes_email_clientes será responsável pelo controle das solicitações de verificação do e-mail dos clientes.

Os mecanismos complementares de verificação dos contatos administrativos e dos números de telefone serão definidos durante a implementação do módulo de segurança.

##### Alteração dos contatos

Quando um endereço de e-mail ou número de telefone for alterado, o respectivo estado de verificação deverá retornar para FALSE.

Os códigos temporários relacionados ao contato anterior deverão ser invalidados.

O novo contato somente poderá ser considerado verificado após a conclusão do procedimento de verificação correspondente.

A atualização dos contatos deverá exigir autorização adequada e confirmação de identidade, especialmente quando envolver a conta administrativa.

A alteração dos contatos não deverá modificar os dados históricos registrados nos pedidos e nas entregas.

##### Separação das finalidades

Os procedimentos de verificação de contatos e recuperação de senha deverão possuir finalidades distintas.

Um código emitido para recuperação de senha não poderá ser utilizado para verificar um contato.

Um código emitido para verificar um contato não poderá ser utilizado para recuperar ou alterar uma senha.

Os mecanismos técnicos necessários para essas operações deverão ser definidos durante a implementação da segurança, sem reutilização indevida das estruturas existentes.

#### 5.9.2. Proteção dos códigos temporários — AT-02

Os códigos temporários utilizados para recuperação de acesso e verificação de contatos deverão possuir mecanismos de proteção contra utilização indevida, reutilização, adivinhação e solicitações automatizadas.

As regras desta seção serão aplicáveis às tabelas:

- recuperacoes_senha.
- recuperacoes_senha_clientes.
- verificacoes_email_clientes.

Também serão aplicáveis às eventuais estruturas técnicas complementares de verificação de contatos.

##### Armazenamento protegido

Os códigos temporários não deverão ser armazenados em texto puro no banco de dados.

Códigos numéricos de baixa entropia deverão ser protegidos por um mecanismo criptográfico baseado em HMAC, utilizando um segredo mantido exclusivamente no ambiente seguro do Back-end.

O algoritmo inicialmente previsto será HMAC-SHA-256.

O segredo criptográfico não deverá ser armazenado nas tabelas do banco de dados, disponibilizado ao Front-end ou incluído nos arquivos versionados do projeto.

O atributo token_hash deverá armazenar a representação criptográfica correspondente ao código emitido.

A geração e a validação dos códigos deverão ocorrer exclusivamente no Back-end.

Os códigos deverão ser gerados por um mecanismo de geração de números aleatórios criptograficamente seguro.

##### Vinculação dos códigos

Cada código deverá estar vinculado ao contexto específico da operação para a qual foi emitido.

A vinculação deverá considerar:

- A conta correspondente.
- O contato de destino.
- A finalidade da operação.
- A solicitação individual de emissão do código.

O mecanismo de vinculação deverá impedir que códigos emitidos para uma conta, contato ou finalidade sejam utilizados em outro contexto.

A implementação deverá garantir essa associação sem depender exclusivamente do valor numérico do código.

##### Validade e utilização

Os códigos temporários deverão possuir prazo de validade limitado.

A configuração inicial prevista para recuperação de acesso será:

| Configuração | Valor inicial |
|---|---|
| Quantidade de dígitos | 6 |
| Prazo de validade | 10 minutos |
| Quantidade máxima de tentativas | 5 |
| Intervalo mínimo para reenvio | 60 segundos |
| Quantidade de utilizações permitidas | 1 |

Os mecanismos de verificação de contatos deverão possuir controles equivalentes de segurança, com parâmetros definidos conforme a finalidade da operação.

Um código expirado, utilizado, revogado ou com o limite de tentativas atingido não poderá ser aceito.

A emissão de um novo código deverá invalidar os códigos anteriores ainda válidos para a mesma conta e finalidade.

A alteração do contato correspondente também deverá invalidar os códigos anteriormente emitidos para aquele contato.

##### Controle transacional

A validação e a utilização de códigos temporários deverão ocorrer de maneira transacional.

O Back-end deverá utilizar mecanismos de bloqueio ou atualização atômica para impedir que duas solicitações simultâneas utilizem o mesmo código com sucesso.

A atualização da quantidade de tentativas deverá ser persistida corretamente, inclusive quando o código informado for inválido.

A utilização bem-sucedida deverá registrar o instante correspondente no atributo utilizado_em.

A invalidação de um código deverá registrar o instante correspondente no atributo revogado_em, quando aplicável.

Um código utilizado ou revogado não poderá retornar ao estado válido.

##### Proteção contra abuso

O Back-end deverá limitar as solicitações de emissão, reenvio e validação de códigos temporários.

Os controles deverão considerar a conta, o endereço IP e outros critérios técnicos adequados.

As respostas públicas não deverão revelar indevidamente a existência ou inexistência de uma conta cadastrada.

Os códigos temporários, os segredos criptográficos e as senhas não deverão ser registrados em logs ou na tabela eventos_seguranca.

Os eventos relevantes deverão ser registrados sem exposição de informações confidenciais.

#### 5.9.3. Gerenciamento das sessões — AT-03

O Lelé Conecta utilizará autenticação baseada em sessões mantidas no servidor.

O gerenciamento da autenticação e da autorização será implementado no Back-end Java Spring Boot, utilizando Spring Security.

As aplicações Front-end não deverão possuir acesso direto às credenciais armazenadas no banco de dados.

##### Responsabilidades dos componentes

| Componente | Responsabilidade |
|---|---|
| Sistema da Loja | Interface administrativa e envio das solicitações autenticadas |
| Web Site App | Interface dos clientes e envio das solicitações autenticadas |
| Spring Security | Autenticação, autorização e proteção das operações |
| Gerenciador de sessões | Criação, validação, expiração e invalidação das sessões |
| PostgreSQL | Persistência dos dados das contas e, quando necessário, das sessões |

##### Proteção dos cookies

Os identificadores de sessão deverão ser transmitidos por cookies protegidos.

Os cookies de autenticação deverão utilizar os atributos HttpOnly e SameSite adequados à arquitetura das aplicações.

Em produção, deverão utilizar o atributo Secure e ser transmitidos exclusivamente por conexões HTTPS.

O Back-end deverá implementar proteção contra ataques CSRF nas operações que modificam dados.

Os identificadores de sessão não deverão ser armazenados em localStorage ou sessionStorage.

Os identificadores de sessão deverão ser renovados após a autenticação e em outras situações que exijam proteção contra fixação de sessão.

##### Validade das sessões

A configuração inicial prevista será:

| Tipo de conta | Inatividade máxima | Duração máxima da sessão |
|---|---|---|
| Administrativa | 30 minutos | 12 horas |
| Cliente | 60 minutos | 24 horas |

A duração máxima deverá ser respeitada mesmo quando houver atividade contínua.

A expiração por inatividade deverá considerar as interações válidas do usuário, evitando que conexões automáticas ou consultas periódicas mantenham indefinidamente uma sessão ativa.

O encerramento da sessão deverá impedir novas operações autenticadas com o identificador anteriormente utilizado.

##### Desbloqueio administrativo por PIN

O PIN administrativo será utilizado exclusivamente para desbloqueio rápido de uma sessão administrativa previamente autenticada e ainda válida.

O PIN não substituirá a senha principal da conta.

O PIN não poderá ser utilizado para iniciar uma nova sessão ou recuperar o acesso à conta.

A condição de bloqueio e desbloqueio deverá ser validada pelo Back-end, não sendo suficiente ocultar a interface administrativa no Front-end.

As operações protegidas deverão permanecer indisponíveis enquanto a sessão administrativa estiver bloqueada.

As tentativas de desbloqueio deverão possuir limites de segurança.

Caso a sessão esteja expirada ou invalidada, será necessária uma nova autenticação com a senha administrativa.

##### Invalidação das sessões

As sessões deverão ser invalidadas nas situações aplicáveis de:

- Encerramento voluntário da sessão.
- Expiração por inatividade.
- Atingimento da duração máxima.
- Alteração ou recuperação da senha.
- Desativação da conta.
- Identificação de comprometimento da sessão.
- Outras situações de segurança determinadas pelo Back-end.

A alteração ou recuperação da senha deverá invalidar as sessões anteriormente autenticadas da respectiva conta.

As conexões autenticadas de atualização em tempo real também deverão respeitar a expiração e a invalidação das sessões.

##### Persistência das sessões

A necessidade de persistência das sessões no PostgreSQL será avaliada durante a implementação do módulo de segurança.

Caso seja necessário manter sessões entre reinicializações da aplicação ou compartilhar sessões entre diferentes instâncias do Back-end, poderá ser utilizado Spring Session com suporte ao PostgreSQL.

As eventuais tabelas de persistência das sessões serão classificadas como estruturas técnicas de infraestrutura.

Essas tabelas não deverão ser confundidas com as tabelas de negócio da modelagem inicial.

Sua criação deverá ocorrer por meio de migrações versionadas, após a definição da estratégia de autenticação e implantação.

##### Autorização das operações

O Back-end deverá validar as permissões de acesso em todas as operações protegidas.

A existência de uma sessão autenticada não deverá conceder automaticamente acesso a todos os recursos do sistema.

As operações administrativas deverão ser restritas à conta administrativa.

Os clientes autenticados somente poderão acessar e modificar os recursos pertencentes às suas próprias contas, respeitando as regras de negócio aplicáveis.

Os pedidos realizados sem conta deverão utilizar mecanismos específicos de identificação e acompanhamento, sem conceder acesso a informações de outros clientes.

#### 5.9.4. Responsabilidades de implementação

| Camada | Responsabilidade |
|---|---|
| PostgreSQL | Integridade dos registros, restrições, unicidade e persistência |
| Back-end | Autenticação, autorização, criptografia, validação e controle transacional |
| Front-end | Interface, apresentação dos estados e envio das solicitações |
| Serviços externos | Envio de e-mails e mensagens SMS, conforme integração autorizada |

Os serviços externos de comunicação deverão ser definidos posteriormente.

As credenciais desses serviços deverão ser mantidas fora do código-fonte e das tabelas de negócio.

#### 5.9.5. Impacto na modelagem

As complementações desta seção não modificam a quantidade de tabelas, atributos, chaves primárias ou chaves estrangeiras do módulo.

| Elemento | Quantidade |
|---|---:|
| Tabelas de negócio | 7 |
| Atributos | 73 |
| Chaves primárias | 7 |
| Chaves estrangeiras | 6 |

As estruturas técnicas complementares serão avaliadas durante a implementação da segurança e deverão ser documentadas e versionadas quando forem efetivamente definidas.

As definições desta seção deverão ser consideradas durante a elaboração dos scripts SQL, a implementação do Back-end e os testes de segurança.

## 6. Cardápio e promoções

Este módulo é responsável pelo gerenciamento das categorias, dos produtos comercializados pelo restaurante e das regras promocionais aplicadas às operações comerciais do Lelé Conecta.

As informações serão administradas pelo Sistema da Loja e disponibilizadas ao Web Site App por meio do Back-end da aplicação.

As três tabelas deste módulo serão implementadas na migração V004__cardapio_promocoes.sql.

### 6.1. TB-08 — categorias

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | categorias |
| Identificação | TB-08 |
| Módulo | Cardápio |
| Migração | V004 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 8 |

#### Descrição

Armazena as categorias utilizadas para organizar e classificar os produtos comercializados pelo restaurante.

As categorias permitirão estruturar a apresentação do cardápio, facilitar a localização dos produtos e controlar sua organização no Sistema da Loja e no Web Site App.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da categoria |
| nome | VARCHAR(100) | Sim | — | NN, UQ | Nome da categoria |
| descricao | VARCHAR(255) | Não | — | — | Descrição complementar da categoria |
| imagem_url | VARCHAR(500) | Não | — | — | Referência da imagem representativa da categoria |
| ordem_exibicao | INTEGER | Sim | 0 | NN, CK | Posição da categoria na organização do cardápio |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se a categoria está ativa |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da categoria |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Restrições e regras complementares

- O nome da categoria será obrigatório e não poderá ser vazio.
- O nome da categoria deverá ser único.
- A descrição será opcional.
- A imagem representativa será opcional.
- A ordem de exibição não poderá ser negativa.
- As categorias serão organizadas pela ordem de exibição definida administrativamente.
- Em caso de igualdade na ordem de exibição, o identificador poderá ser utilizado como critério complementar de ordenação.
- Uma categoria poderá possuir nenhum, um ou vários produtos cadastrados.
- Cada produto deverá pertencer a uma categoria existente.
- A desativação de uma categoria impedirá a comercialização dos produtos vinculados a ela.
- A desativação da categoria não deverá alterar individualmente os indicadores de disponibilidade dos produtos.
- A reativação da categoria deverá preservar as configurações individuais dos produtos.
- A reativação da categoria não deverá tornar automaticamente disponíveis produtos anteriormente indisponíveis ou arquivados.
- A exclusão física de uma categoria que possui produtos relacionados deverá ser impedida.
- A desativação deverá ser utilizada como alternativa à exclusão física nas operações administrativas comuns.
- Alterações realizadas nas categorias não deverão modificar os registros históricos dos pedidos.
- As alterações deverão atualizar automaticamente o atributo atualizado_em.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| produtos | 1:N |

Uma categoria poderá possuir vários produtos, enquanto cada produto deverá estar associado a uma única categoria.

### 6.2. TB-09 — produtos

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | produtos |
| Identificação | TB-09 |
| Módulo | Cardápio |
| Migração | V004 |
| Chave primária | id |
| Chaves estrangeiras | categoria_id |
| Quantidade de atributos | 16 |

#### Descrição

Armazena as informações dos produtos comercializados pelo restaurante Lelé da Cuca.

A tabela será utilizada para controlar os preços, as descrições, as imagens, a disponibilidade, os destaques, os períodos de comercialização e a participação dos produtos nas regras promocionais.

Os produtos serão administrados pelo Sistema da Loja e disponibilizados ao Web Site App de acordo com as regras comerciais e operacionais estabelecidas.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do produto |
| categoria_id | BIGINT | Sim | — | FK, NN | Categoria à qual o produto pertence |
| codigo | VARCHAR(30) | Sim | — | NN, UQ | Código comercial do produto |
| nome | VARCHAR(150) | Sim | — | NN | Nome comercial do produto |
| nome_busca | TEXT | Sim | — | NN, IDX | Nome normalizado para pesquisa |
| descricao | TEXT | Não | — | — | Descrição e composição do produto |
| preco | NUMERIC(10,2) | Sim | — | NN, CK | Preço normal de comercialização |
| imagem_url | VARCHAR(500) | Não | — | — | Referência da imagem do produto |
| periodo_venda | VARCHAR(20) | Sim | — | NN, CK | Período em que o produto poderá ser comercializado |
| disponivel | BOOLEAN | Sim | TRUE | NN | Indica a disponibilidade comercial do produto |
| destaque | BOOLEAN | Sim | FALSE | NN | Indica se o produto está em destaque |
| participa_promocao_marmita | BOOLEAN | Sim | FALSE | NN | Indica se o produto é elegível para a promoção da Marmita do Dia |
| ordem_exibicao | INTEGER | Sim | 0 | NN, CK | Posição do produto dentro da categoria |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se o cadastro do produto está ativo |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação do produto |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos

| Atributo | Valor | Descrição |
|---|---|---|
| periodo_venda | ALMOCO | Produto comercializado durante o almoço |
| periodo_venda | JANTAR | Produto comercializado durante o jantar |
| periodo_venda | AMBOS | Produto comercializado durante o almoço e o jantar |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| categoria_id | categorias(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação e cadastro

- Todo produto deverá possuir um identificador único.
- O código comercial será obrigatório, único e não poderá ser vazio.
- O nome do produto será obrigatório e não poderá ser vazio.
- Todo produto deverá pertencer a uma categoria existente.
- A descrição poderá apresentar os ingredientes e as características do produto.
- A imagem do produto será opcional.
- Os produtos serão comercializados com os ingredientes definidos no cardápio.
- Não haverá uma estrutura específica de adicionais ou personalizações de ingredientes.

##### Pesquisa

- O atributo nome_busca será preenchido automaticamente por função e trigger.
- A normalização deverá considerar letras maiúsculas, minúsculas e acentos.
- O atributo nome_busca deverá ser atualizado quando o nome do produto for alterado.
- A pesquisa textual será auxiliada pelas extensões pg_trgm e unaccent.
- Os índices de pesquisa serão implementados nas migrações correspondentes.

##### Preços

- O preço normal do produto será obrigatório.
- O preço não poderá ser negativo.
- Os valores monetários utilizarão NUMERIC(10,2).
- O preço promocional não deverá substituir permanentemente o preço normal cadastrado.
- O Back-end será responsável pela validação dos valores comerciais.
- Alterações de preço não deverão modificar os valores dos pedidos anteriormente registrados.

##### Disponibilidade e situação cadastral

- O atributo disponivel controlará a disponibilidade comercial do produto.
- O atributo ativo controlará a situação cadastral do produto.
- Um produto poderá estar ativo e temporariamente indisponível.
- Um produto inativo não poderá permanecer disponível para comercialização.
- A desativação do produto deverá atualizar ativo e disponivel para FALSE.
- A reativação do cadastro deverá manter o produto inicialmente indisponível.
- A disponibilidade deverá ser habilitada explicitamente após a reativação.
- A comercialização dependerá também da situação da categoria relacionada.
- Produtos indisponíveis não poderão ser adicionados a novos pedidos.
- Produtos ativos e temporariamente indisponíveis poderão ser apresentados no cardápio com a respectiva indicação de indisponibilidade.
- Produtos arquivados não deverão ser disponibilizados no cardápio comercial.
- A indisponibilidade de um produto não deverá cancelar automaticamente pedidos já confirmados.
- A disponibilidade deverá ser revalidada pelo Back-end antes da confirmação de um novo pedido.

##### Períodos de comercialização

- Todo produto deverá possuir um período de comercialização definido.
- Os períodos permitidos serão ALMOCO, JANTAR e AMBOS.
- Produtos exclusivos do almoço não poderão ser comercializados em pedidos destinados ao jantar.
- Produtos exclusivos do jantar não poderão ser comercializados em pedidos destinados ao almoço.
- Produtos classificados como AMBOS poderão ser comercializados nos dois períodos.
- Um mesmo pedido não poderá combinar produtos exclusivos de períodos incompatíveis.
- A comercialização deverá respeitar os horários de funcionamento e recebimento de pedidos aplicáveis ao canal de venda.

##### Destaques

- O atributo destaque permitirá selecionar produtos para apresentação em uma área de destaques.
- A marcação de um produto como destaque não deverá alterar sua categoria original.
- O produto poderá continuar sendo apresentado dentro da sua categoria.
- A apresentação comercial dos destaques deverá respeitar a situação cadastral, a categoria e o período de comercialização.
- A marcação como destaque não deverá permitir a compra de um produto indisponível.

##### Ordenação

- A ordem de exibição não poderá ser negativa.
- A ordenação dos produtos será realizada dentro de suas respectivas categorias.
- O Sistema da Loja permitirá a alteração manual da ordem de exibição.
- A alteração da ordenação deverá ocorrer de forma transacional.
- Em caso de igualdade na ordem de exibição, o identificador será utilizado como critério complementar de ordenação.

##### Ações em massa

O Sistema da Loja permitirá operações administrativas simultâneas sobre vários produtos selecionados.

As operações previstas incluem:

- Alteração da disponibilidade.
- Marcação e remoção de destaque.
- Alteração de categoria.
- Alteração do período de comercialização.
- Arquivamento.
- Reativação.

As operações em massa deverão respeitar as mesmas validações aplicadas às operações individuais.

As alterações deverão ocorrer de forma transacional, evitando resultados parcialmente aplicados quando uma operação for inválida.

##### Participação na promoção da Marmita do Dia

- O atributo participa_promocao_marmita identificará os produtos elegíveis para a promoção.
- A participação na promoção não dependerá exclusivamente do nome ou da categoria do produto.
- A participação deverá ser configurada administrativamente.
- Somente produtos elegíveis serão considerados no cálculo da quantidade mínima promocional.
- A elegibilidade do produto não implicará necessariamente a aplicação de um desconto.
- A aplicação do desconto dependerá da existência de uma promoção ativa e válida.
- A aplicação da promoção também dependerá da quantidade de unidades elegíveis presentes no pedido.
- Produtos indisponíveis ou inativos não poderão ser comercializados para atingir a quantidade promocional.

##### Preservação do histórico

- A exclusão física de produtos relacionados a itens de pedidos deverá ser impedida.
- O arquivamento será utilizado como alternativa à exclusão física nas operações administrativas comuns.
- O nome e o preço aplicados no momento da compra serão preservados na tabela itens_pedido.
- Alterações cadastrais posteriores não deverão modificar os registros históricos dos pedidos.
- As alterações realizadas no cadastro deverão atualizar automaticamente o atributo atualizado_em.

#### Combinações de situação cadastral e disponibilidade

| ativo | disponivel | Interpretação |
|---|---|---|
| TRUE | TRUE | Produto ativo e disponível, sujeito às demais regras comerciais |
| TRUE | FALSE | Produto ativo e temporariamente indisponível |
| FALSE | FALSE | Produto arquivado |
| FALSE | TRUE | Combinação inválida |

A combinação inválida deverá ser impedida por uma restrição CHECK.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| categorias | N:1 |
| itens_pedido | 1:N |

A relação entre produtos e promoções da Marmita do Dia será estabelecida pelas regras de elegibilidade e aplicação promocional.

Não haverá uma chave estrangeira direta entre produtos e promocoes na modelagem inicial.

A promoção efetivamente aplicada será registrada na tabela itens_pedido.

### 6.3. TB-10 — promocoes

#### Integridade dos períodos promocionais

O PostgreSQL deverá impedir a existência de promoções ativas do mesmo tipo com períodos de validade sobrepostos.

A proteção será implementada por meio de uma restrição de exclusão (EXCLUDE), utilizando intervalos de datas e a extensão btree_gist.

As datas de início e término serão consideradas inclusivas. A ausência de uma dessas datas representará um intervalo sem limite naquela direção.

Promoções inativas não participarão da restrição de sobreposição.

A extensão btree_gist deverá ser instalada na migração V001__extensoes.sql.

A restrição complementar deverá ser implementada na migração V011__restricoes_complementares.sql.

O Back-end também deverá validar possíveis conflitos antes de confirmar o cadastro, a alteração ou a ativação de uma promoção.

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | promocoes |
| Identificação | TB-10 |
| Módulo | Promoções |
| Migração | V004 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 11 |

#### Descrição

Armazena as configurações das regras promocionais utilizadas pelo restaurante.

Inicialmente, a tabela será utilizada para controlar a promoção da Marmita do Dia, permitindo definir a quantidade mínima de unidades elegíveis, o preço promocional, o período de validade e a situação de ativação da promoção.

A promoção será aplicada pelo Back-end durante o cálculo dos pedidos originados pelos canais próprios de venda.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da promoção |
| nome | VARCHAR(150) | Sim | — | NN | Nome da promoção |
| descricao | TEXT | Não | — | — | Descrição das condições promocionais |
| tipo_promocao | VARCHAR(30) | Sim | — | NN, CK | Classificação da regra promocional |
| quantidade_minima | INTEGER | Sim | — | NN, CK | Quantidade mínima de unidades elegíveis |
| preco_promocional | NUMERIC(10,2) | Sim | — | NN, CK | Preço promocional por unidade |
| data_inicio | DATE | Não | — | CK | Data inicial de validade |
| data_fim | DATE | Não | — | CK | Data final de validade |
| ativo | BOOLEAN | Sim | FALSE | NN | Indica se a promoção está habilitada |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da promoção |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos

| Atributo | Valor | Descrição |
|---|---|---|
| tipo_promocao | MARMITA_QUANTIDADE | Promoção baseada na quantidade de marmitas elegíveis |

Novos tipos promocionais poderão ser acrescentados futuramente por meio de alterações versionadas na estrutura e nas regras de negócio.

#### Configuração inicial da promoção

| Propriedade | Definição |
|---|---|
| Nome | Marmita do Dia |
| Tipo de promoção | MARMITA_QUANTIDADE |
| Quantidade mínima | 2 unidades |
| Preço promocional unitário | R$ 19,00 |
| Data de início | Opcional |
| Data de término | Opcional |
| Ativação | Controlada administrativamente |
| Canais de aplicação | Sistema da Loja e Web Site App |

#### Restrições e regras complementares

##### Cadastro e configuração

- O nome da promoção será obrigatório e não poderá ser vazio.
- O tipo de promoção deverá possuir um valor permitido.
- A quantidade mínima deverá ser maior que zero.
- Para a promoção da Marmita do Dia, a quantidade mínima inicialmente definida será de duas unidades.
- O preço promocional não poderá ser negativo.
- A data de início será opcional.
- A data de término será opcional.
- Quando as duas datas forem informadas, a data de término não poderá ser anterior à data de início.
- A promoção será cadastrada inicialmente como inativa, salvo configuração inicial expressamente autorizada.
- A ativação e a desativação serão controladas pelo Sistema da Loja.
- A alteração da configuração promocional deverá atualizar automaticamente o atributo atualizado_em.

##### Validade

Uma promoção será considerada válida quando:

- Estiver ativa.
- A data operacional não for anterior à data de início, quando informada.
- A data operacional não for posterior à data de término, quando informada.
- O pedido atender às condições comerciais estabelecidas.
- O canal de venda permitir a aplicação da promoção.

As datas inicial e final serão consideradas inclusivas.

A ausência de data inicial representará a inexistência de uma data mínima de validade.

A ausência de data final representará a inexistência de uma data máxima de validade.

Uma promoção ativa poderá estar fora do seu período de validade.

O Back-end deverá verificar conjuntamente a situação de ativação e as condições de validade.

##### Aplicação da promoção da Marmita do Dia

- A promoção será aplicada exclusivamente aos produtos elegíveis.
- A elegibilidade será identificada pelo atributo participa_promocao_marmita da tabela produtos.
- A quantidade mínima será calculada considerando a soma das unidades elegíveis presentes no pedido.
- Não será necessário adquirir duas unidades do mesmo produto.
- Será permitido combinar diferentes marmitas elegíveis para atingir a quantidade mínima.
- Quando a quantidade mínima for atingida, o preço promocional será aplicado a todas as unidades elegíveis.
- Quando a quantidade mínima não for atingida, os produtos manterão seus preços normais.
- Quando a promoção estiver desativada ou inválida, os produtos manterão seus preços normais.
- Produtos não elegíveis não serão considerados no cálculo da quantidade mínima.
- Produtos não elegíveis não receberão o desconto da promoção.
- O preço promocional não deverá resultar em um valor superior ao preço normal do produto.
- A aplicação do desconto deverá considerar o menor valor entre o preço normal e o preço promocional.
- A promoção não deverá gerar descontos negativos.
- O cálculo será realizado automaticamente pelo Back-end.

##### Canais de venda

A promoção da Marmita do Dia será aplicada aos seguintes canais próprios:

| Canal | Aplicação automática |
|---|---|
| Sistema da Loja | Sim |
| Web Site App | Sim |
| iFood | Não |
| 99Food | Não |

As condições comerciais dos canais externos deverão respeitar as informações fornecidas pelas respectivas plataformas.

A promoção interna não deverá ser aplicada automaticamente sobre pedidos externos.

##### Cálculo dos descontos

O desconto unitário será calculado pela diferença entre o preço normal e o preço efetivamente aplicado ao produto.

Quando o preço normal for inferior ao preço promocional, o preço normal deverá ser mantido.

O valor total do item será calculado considerando a quantidade de unidades e o preço unitário após a aplicação do desconto.

Os valores serão registrados na tabela itens_pedido, preservando o preço normal, o desconto unitário e o valor total aplicado.

##### Concorrência entre promoções

- Não deverão existir promoções concorrentes do mesmo tipo com períodos de validade sobrepostos e ativação simultânea.
- A ativação e a alteração de promoções deverão ser validadas pelo Back-end.
- As operações que possam gerar conflitos deverão utilizar mecanismos transacionais adequados.
- A modelagem inicial não prevê a acumulação automática de diferentes promoções sobre o mesmo item.

##### Alterações nos pedidos

- A promoção deverá ser reavaliada antes da confirmação de um novo pedido.
- Alterações permitidas nos itens e nas quantidades de um pedido deverão respeitar as regras de edição e recálculo.
- A alteração de preços ou condições promocionais durante a montagem do carrinho deverá exigir a revisão dos valores pelo cliente antes da confirmação.
- A desativação posterior da promoção não deverá modificar automaticamente pedidos já confirmados.
- Alterações autorizadas em pedidos existentes deverão ser registradas no histórico correspondente.

##### Preservação do histórico

- A promoção aplicada deverá ser identificada na tabela itens_pedido quando efetivamente utilizada.
- Os valores promocionais aplicados deverão permanecer registrados nos itens do pedido.
- Alterações posteriores na configuração da promoção não deverão modificar automaticamente os valores históricos.
- A exclusão física de promoções relacionadas a itens de pedidos deverá ser impedida.
- A desativação será utilizada para interromper a aplicação da promoção sem eliminar seu histórico.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| itens_pedido | 1:N |

A associação de um item de pedido a uma promoção será opcional.

Um item que não receber desconto promocional poderá possuir o atributo promocao_id nulo.

### 6.4. Exemplos de aplicação da promoção

Os exemplos desta seção utilizam valores normais fictícios exclusivamente para demonstrar o funcionamento das regras promocionais.

Os valores não representam necessariamente os preços oficiais do cardápio.

#### Exemplo 1 — Uma marmita elegível

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 24,00 | R$ 24,00 |

Quantidade elegível: 1 unidade.

Resultado: promoção não aplicada.

#### Exemplo 2 — Duas marmitas iguais

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 2 | R$ 24,00 | R$ 19,00 | R$ 38,00 |

Quantidade elegível: 2 unidades.

Resultado: promoção aplicada a todas as unidades.

Economia total: R$ 10,00.

#### Exemplo 3 — Duas marmitas diferentes

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 19,00 | R$ 19,00 |
| Marmita B | 1 | R$ 26,00 | R$ 19,00 | R$ 19,00 |
| Total | 2 | R$ 50,00 | — | R$ 38,00 |

Quantidade elegível: 2 unidades.

Resultado: promoção aplicada às duas marmitas.

Economia total: R$ 12,00.

#### Exemplo 4 — Uma marmita e um produto não elegível

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 24,00 | R$ 24,00 |
| Bebida | 1 | R$ 6,00 | R$ 6,00 | R$ 6,00 |
| Total | 2 | R$ 30,00 | — | R$ 30,00 |

Quantidade elegível: 1 unidade.

Resultado: promoção não aplicada.

#### Exemplo 5 — Duas marmitas e uma bebida

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 19,00 | R$ 19,00 |
| Marmita B | 1 | R$ 26,00 | R$ 19,00 | R$ 19,00 |
| Bebida | 1 | R$ 6,00 | R$ 6,00 | R$ 6,00 |
| Total | 3 | R$ 56,00 | — | R$ 44,00 |

Quantidade elegível: 2 unidades.

Resultado: promoção aplicada somente às marmitas.

Economia total: R$ 12,00.

#### Exemplo 6 — Promoção desativada

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 24,00 | R$ 24,00 |
| Marmita B | 1 | R$ 26,00 | R$ 26,00 | R$ 26,00 |
| Total | 2 | R$ 50,00 | — | R$ 50,00 |

Quantidade elegível: 2 unidades.

Resultado: promoção não aplicada, pois está desativada.

#### Exemplo 7 — Preço normal inferior ao promocional

| Produto | Quantidade | Preço normal | Preço aplicado | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 18,00 | R$ 18,00 | R$ 18,00 |
| Marmita B | 1 | R$ 26,00 | R$ 19,00 | R$ 19,00 |
| Total | 2 | R$ 44,00 | — | R$ 37,00 |

Quantidade elegível: 2 unidades.

Resultado: aplicação das condições promocionais sem aumentar o preço normal de nenhum produto.

Economia total: R$ 7,00.

### 6.5. Resumo do módulo

| Identificação | Tabela | Atributos | Chaves estrangeiras |
|---|---|---:|---:|
| TB-08 | categorias | 8 | 0 |
| TB-09 | produtos | 16 | 1 |
| TB-10 | promocoes | 11 | 0 |
| Total | 3 tabelas | 35 | 1 |

A tabela categorias deverá ser criada antes da tabela produtos.

A tabela promocoes não possui dependências diretas de outras tabelas neste módulo.

As tabelas produtos e promocoes serão referenciadas posteriormente pela tabela itens_pedido.

As restrições complementares, os índices e os triggers serão implementados nas migrações correspondentes.

A estrutura apresentada corresponde à modelagem planejada e deverá ser validada durante a implementação física e os testes.

### 6.6. Complementações técnicas e funcionais

As complementações apresentadas nesta seção correspondem ao apontamento AT-04, aprovado durante a auditoria técnica e funcional da modelagem do banco de dados.

Essas definições reforçam a integridade das promoções, a consistência dos períodos de validade e a aplicação das regras comerciais nos pedidos do Lelé Conecta.

#### 6.6.1. Integridade e concorrência das promoções — AT-04

O sistema deverá impedir a existência de promoções ativas do mesmo tipo com períodos de validade sobrepostos.

Essa proteção deverá ser implementada tanto no Back-end quanto no PostgreSQL.

A validação realizada pelo Back-end deverá permitir a identificação antecipada de conflitos e a apresentação de mensagens adequadas ao administrador.

A restrição implementada no PostgreSQL deverá garantir a integridade dos registros, inclusive quando houver operações simultâneas.

##### Condições de conflito

Duas promoções serão consideradas conflitantes quando atenderem simultaneamente às seguintes condições:

- Possuírem o mesmo tipo de promoção.
- Estiverem configuradas como ativas.
- Possuírem períodos de validade sobrepostos.

Promoções inativas não participarão da restrição de sobreposição.

A existência de promoções cadastradas para períodos futuros será permitida, desde que não existam conflitos entre os intervalos das promoções ativas do mesmo tipo.

##### Períodos de validade

Os atributos data_inicio e data_fim deverão determinar o intervalo de validade da promoção.

As datas inicial e final serão consideradas inclusivas.

| Configuração | Comportamento |
|---|---|
| data_inicio e data_fim preenchidas | Validade limitada ao intervalo informado |
| Somente data_inicio preenchida | Validade a partir da data informada, sem término definido |
| Somente data_fim preenchida | Validade até a data informada, sem início definido |
| Ambas as datas nulas | Validade sem limites de datas definidos |

Quando ambas as datas estiverem preenchidas, data_fim deverá ser igual ou posterior a data_inicio.

A ausência de limites de datas não eliminará a necessidade de verificar o atributo ativo.

A data de referência para aplicação das promoções deverá considerar o fuso horário operacional definido nas configurações da loja.

##### Exemplos de sobreposição

| Promoção A | Promoção B | Resultado |
|---|---|---|
| Dia 01 ao dia 15 | Dia 16 ao dia 30 | Permitido |
| Dia 01 ao dia 15 | Dia 15 ao dia 30 | Conflito |
| Dia 01 ao dia 20 | Dia 10 ao dia 30 | Conflito |
| Sem limites de datas | Dia 10 ao dia 30 | Conflito |
| Dia 01 ao dia 15, inativa | Dia 10 ao dia 30, ativa | Permitido |

Os exemplos consideram promoções do mesmo tipo, no mesmo mês e ano, e ambas ativas, exceto quando indicado de outra maneira.

#### 6.6.2. Proteção da integridade no PostgreSQL

A proteção contra sobreposição deverá utilizar uma restrição de exclusão (EXCLUDE), combinando o tipo da promoção com seu intervalo de validade.

A restrição deverá considerar exclusivamente os registros cujo atributo ativo seja igual a TRUE.

A extensão btree_gist deverá permitir a combinação da comparação por igualdade do tipo da promoção com a comparação de sobreposição dos intervalos de datas.

Os intervalos deverão ser representados por meio do tipo daterange do PostgreSQL.

Os limites nulos deverão ser tratados como intervalos sem limite na direção correspondente.

##### Organização das migrações

| Migração | Responsabilidade |
|---|---|
| V001__extensoes.sql | Instalação da extensão btree_gist |
| V004__cardapio_promocoes.sql | Criação das tabelas do módulo e das restrições básicas |
| V011__restricoes_complementares.sql | Criação da restrição de exclusão dos períodos promocionais |

A nomenclatura prevista para a restrição será:

ex_promocoes_tipo_periodo_ativo

A definição SQL definitiva deverá ser elaborada e validada durante a implementação física do banco de dados.

#### 6.6.3. Cadastro, alteração e ativação das promoções

O cadastro e a alteração de uma promoção deverão respeitar as regras de integridade dos atributos e dos períodos de validade.

A ativação de uma promoção deverá exigir a verificação de possíveis conflitos com outras promoções ativas do mesmo tipo.

A alteração das datas de validade de uma promoção ativa também deverá exigir essa verificação.

A alteração do tipo de uma promoção ativa deverá respeitar as mesmas condições de integridade.

##### Substituição de uma promoção ativa

Quando for necessário substituir uma promoção ativa por outra com período de validade conflitante, o administrador deverá desativar a promoção anterior ou ajustar seu período de validade.

Caso a substituição seja realizada como uma única operação administrativa, as alterações deverão ocorrer dentro da mesma transação.

Se a nova promoção não puder ser ativada, a transação deverá ser desfeita, preservando a configuração anterior.

O sistema não deverá desativar automaticamente outras promoções sem autorização administrativa.

##### Desativação das promoções

A desativação de uma promoção deverá impedir sua aplicação em novos pedidos.

Os registros históricos da promoção deverão ser preservados.

A desativação não deverá modificar automaticamente os valores de pedidos anteriormente confirmados.

O encerramento do período de validade deverá impedir a aplicação comercial da promoção, mesmo que o atributo ativo permaneça igual a TRUE.

Não será necessário alterar automaticamente o atributo ativo apenas porque a data final foi atingida.

#### 6.6.4. Controle de operações simultâneas

O Back-end deverá considerar a possibilidade de operações administrativas simultâneas envolvendo promoções.

Uma consulta prévia para identificar conflitos não será suficiente para garantir a integridade dos registros em situações de concorrência.

A restrição de exclusão do PostgreSQL deverá atuar como proteção definitiva contra a persistência de promoções conflitantes.

Caso duas operações tentem ativar promoções incompatíveis simultaneamente, o banco de dados deverá impedir que ambas sejam confirmadas.

O Back-end deverá tratar a violação da restrição de maneira adequada, desfazendo a transação correspondente e apresentando uma mensagem compreensível ao administrador.

Os detalhes internos da exceção do banco de dados não deverão ser expostos diretamente ao Front-end.

#### 6.6.5. Aplicação da promoção Marmita do Dia

A promoção do tipo MARMITA_QUANTIDADE deverá respeitar as regras comerciais anteriormente aprovadas.

A configuração inicial prevista será:

| Configuração | Valor |
|---|---|
| Tipo de promoção | MARMITA_QUANTIDADE |
| Quantidade mínima | 2 unidades |
| Preço promocional unitário | R$ 19,00 |
| Canais próprios | Sistema da Loja e Web Site App |
| Combinação de marmitas elegíveis diferentes | Permitida |

A quantidade mínima deverá considerar a soma das unidades dos produtos elegíveis presentes no pedido.

Os produtos não participantes da promoção não deverão contribuir para o atingimento da quantidade mínima.

A promoção somente poderá ser aplicada quando estiver ativa, dentro do período de validade e quando todas as demais condições comerciais forem atendidas.

##### Elegibilidade dos produtos

Para participar da promoção, o produto deverá:

- Estar marcado como participante da promoção de marmitas.
- Estar ativo.
- Estar disponível para comercialização.
- Pertencer a uma categoria ativa.
- Ser compatível com o período de atendimento do pedido.

Essas condições deverão ser verificadas durante a criação de novos pedidos.

A indisponibilidade posterior de um produto não deverá alterar automaticamente os pedidos anteriormente confirmados.

##### Cálculo do preço promocional

Quando a quantidade mínima for atingida, todas as unidades elegíveis deverão receber o preço promocional aplicável.

Caso o preço normal de um produto seja inferior ao preço promocional, deverá ser preservado o menor valor.

O desconto unitário deverá corresponder à diferença entre o preço normal registrado e o preço efetivamente aplicado.

O desconto não poderá ser negativo.

Os cálculos financeiros deverão utilizar BigDecimal no Back-end e os tipos numéricos de precisão definidos no PostgreSQL.

##### Canais externos

A promoção própria não deverá ser aplicada automaticamente aos pedidos recebidos do iFood ou da 99Food.

Os pedidos externos deverão respeitar os valores e as condições comerciais recebidos das respectivas plataformas, conforme as regras de integração.

#### 6.6.6. Validação das promoções durante a confirmação dos pedidos

A inclusão de produtos no carrinho não deverá garantir permanentemente a disponibilidade ou o preço promocional apresentado.

O Back-end deverá validar novamente os produtos, os preços e as condições promocionais antes da confirmação do pedido.

Caso uma promoção seja alterada, desativada ou encerrada antes da confirmação, o sistema deverá recalcular os valores aplicáveis.

Quando houver alteração dos valores apresentados anteriormente ao cliente, o pedido deverá ser submetido à revisão e à nova confirmação.

A validação comercial e a persistência do pedido deverão utilizar uma estratégia transacional que impeça inconsistências decorrentes de alterações simultâneas nas configurações promocionais.

Os valores calculados pelo Front-end deverão ser considerados informativos.

O Back-end será responsável pelo cálculo definitivo dos valores comerciais.

#### 6.6.7. Preservação do histórico promocional

Os pedidos confirmados deverão preservar os valores comerciais aplicados no momento de sua confirmação.

A tabela itens_pedido deverá manter os registros correspondentes ao nome do produto, à quantidade, ao preço unitário normal, ao desconto unitário e ao valor total do item.

Quando houver aplicação de uma promoção, o atributo promocao_id deverá identificar a promoção correspondente.

A alteração posterior do preço promocional, da quantidade mínima ou do período de validade não deverá modificar automaticamente os valores históricos.

O vínculo com a promoção deverá ser preservado para fins de identificação e rastreabilidade.

As alterações autorizadas na composição de pedidos confirmados deverão respeitar as regras específicas do módulo de pedidos.

A preservação das condições promocionais originais necessárias ao recálculo desses pedidos deverá ser avaliada no tratamento do apontamento AT-06.

A referência promocao_id, isoladamente, não deverá ser considerada suficiente para reconstruir condições promocionais que tenham sido modificadas posteriormente.

#### 6.6.8. Responsabilidades de implementação

| Camada | Responsabilidade |
|---|---|
| PostgreSQL | Integridade dos registros, validação dos intervalos e proteção contra sobreposição |
| Back-end | Validação comercial, elegibilidade, cálculo dos descontos e controle transacional |
| Sistema da Loja | Administração das promoções e apresentação dos resultados comerciais |
| Web Site App | Apresentação das promoções disponíveis e confirmação dos pedidos |

O Back-end deverá centralizar as regras promocionais utilizadas pelos canais próprios.

As aplicações Front-end não deverão possuir regras comerciais independentes capazes de produzir valores definitivos diferentes para a mesma operação.

#### 6.6.9. Testes previstos

A implementação das complementações deverá contemplar, entre outros, os seguintes cenários de teste:

- Cadastro de promoções com períodos não sobrepostos.
- Tentativa de ativação de promoções com períodos sobrepostos.
- Sobreposição nas datas inicial e final.
- Promoções com intervalos sem limites de datas.
- Promoções inativas com períodos sobrepostos.
- Ativação simultânea de promoções conflitantes.
- Substituição transacional de uma promoção ativa.
- Aplicação da promoção com uma única marmita.
- Aplicação da promoção com duas ou mais marmitas elegíveis.
- Combinação de marmitas elegíveis diferentes.
- Inclusão de produtos não participantes da promoção.
- Produto com preço normal inferior ao preço promocional.
- Promoção expirada ou desativada.
- Alteração da promoção antes da confirmação do pedido.
- Preservação dos valores de pedidos anteriormente confirmados.

Os testes deverão ser distribuídos entre os scripts de validação do banco de dados e os testes de integração do Back-end, conforme a responsabilidade de cada camada.

#### 6.6.10. Impacto na modelagem

As complementações desta seção não modificam a quantidade de tabelas, atributos, chaves primárias ou chaves estrangeiras do módulo.

| Elemento | Quantidade |
|---|---:|
| Tabelas de negócio | 3 |
| Atributos | 35 |
| Chaves primárias | 3 |
| Chaves estrangeiras | 1 |

A extensão btree_gist e a restrição de exclusão dos períodos promocionais deverão integrar as migrações iniciais do banco de dados.

As definições desta seção deverão ser consideradas durante a elaboração dos scripts SQL, a implementação do Back-end e os testes de integridade comercial.

## 7. Pedidos

Este módulo é responsável pelo gerenciamento dos pedidos recebidos pelos diferentes canais de venda do restaurante Lelé da Cuca.

A estrutura permite registrar informações comerciais, identificar os clientes, controlar os produtos adquiridos, aplicar promoções, acompanhar os status e preservar o histórico das operações.

As quatro tabelas deste módulo serão implementadas na migração V007__pedidos.sql.

### 7.1. TB-11 — pedidos

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | pedidos |
| Identificação | TB-11 |
| Módulo | Pedidos |
| Migração | V007 |
| Chave primária | id |
| Chaves estrangeiras | cliente_id, canal_venda_id, horario_entrega_id |
| Quantidade de atributos | 26 |

#### Descrição

Armazena as informações principais dos pedidos realizados pelos clientes do restaurante.

A tabela representa a entidade central das operações comerciais do Lelé Conecta, relacionando os canais de venda, clientes, horários de entrega, itens, históricos, entregas e pagamentos.

Os pedidos poderão ser cadastrados manualmente pelo Sistema da Loja, recebidos pelo Web Site App ou importados das plataformas externas mediante integração autorizada.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador interno do pedido |
| codigo | VARCHAR(30) | Sim | — | NN, UQ | Código comercial do pedido |
| cliente_id | BIGINT | Não | — | FK | Cliente cadastrado relacionado ao pedido |
| canal_venda_id | BIGINT | Sim | — | FK, NN | Canal de venda responsável pelo pedido |
| horario_entrega_id | BIGINT | Não | — | FK | Horário reservado para entrega própria |
| codigo_externo | VARCHAR(100) | Não | — | UQ COMPOSTA | Identificador do pedido na plataforma externa |
| nome_cliente | VARCHAR(150) | Sim | — | NN | Nome do cliente no momento do pedido |
| telefone_cliente | VARCHAR(20) | Não | — | — | Telefone de contato utilizado no pedido |
| tipo_atendimento | VARCHAR(30) | Sim | — | NN, CK | Modalidade de atendimento |
| periodo_atendimento | VARCHAR(20) | Sim | — | NN, CK | Período operacional do pedido |
| status | VARCHAR(30) | Sim | — | NN, CK | Situação operacional atual do pedido |
| subtotal | NUMERIC(10,2) | Sim | — | NN, CK | Soma dos valores dos itens após descontos unitários |
| desconto | NUMERIC(10,2) | Sim | 0 | NN, CK | Desconto adicional aplicado ao pedido |
| taxa_entrega | NUMERIC(10,2) | Sim | 0 | NN, CK | Taxa de entrega aplicada ao pedido |
| valor_total | NUMERIC(10,2) | Sim | — | NN, CK | Valor final do pedido |
| observacoes | TEXT | Não | — | — | Observações gerais do pedido |
| motivo_cancelamento | TEXT | Não | — | — | Justificativa do cancelamento |
| data_entrega | DATE | Não | — | — | Data prevista para a entrega |
| chave_idempotencia | UUID | Não | — | UQ | Identificador para prevenção de pedidos duplicados |
| requisicao_hash | VARCHAR(64) | Condicional | — | CK | Hash SHA-256 da requisição original associada à chave de idempotência |
| token_acompanhamento_hash | VARCHAR(255) | Não | — | UQ | Representação protegida do token de acompanhamento |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação do pedido |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |
| finalizado_em | TIMESTAMPTZ | Não | — | — | Instante de conclusão do pedido |
| cancelado_em | TIMESTAMPTZ | Não | — | — | Instante de cancelamento do pedido |
| contexto_promocional | JSONB | Não | — | — | Condições promocionais originais do pedido |


#### Valores permitidos — Tipo de atendimento

| Valor | Descrição |
|---|---|
| CONSUMO_LOCAL | Pedido destinado ao consumo no restaurante |
| RETIRADA | Pedido destinado à retirada pelo cliente |
| ENTREGA | Pedido destinado à entrega em um endereço |

#### Valores permitidos — Período de atendimento

| Valor | Descrição |
|---|---|
| ALMOCO | Pedido destinado ao período de almoço |
| JANTAR | Pedido destinado ao período de jantar |

#### Valores permitidos — Status

| Valor | Descrição |
|---|---|
| PENDENTE | Pedido recebido e aguardando preparação |
| EM_PREPARO | Pedido em processo de preparação |
| PRONTO | Pedido preparado e aguardando atendimento |
| SAIU_PARA_ENTREGA | Pedido encaminhado para entrega |
| CONCLUIDO | Pedido entregue, retirado ou consumido |
| CANCELADO | Pedido cancelado |
| ENTREGA_NAO_REALIZADA | Pedido cuja tentativa de entrega não foi concluída |

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| cliente_id | clientes(id) | SET NULL | RESTRICT |
| canal_venda_id | canais_venda(id) | RESTRICT | RESTRICT |
| horario_entrega_id | horarios_entrega(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação do pedido

- Todo pedido deverá possuir um identificador interno único.
- Todo pedido deverá possuir um código comercial único.
- O código comercial não poderá ser vazio.
- A numeração comercial será independente para cada canal de venda.
- Os códigos comerciais serão gerados pelo Back-end com auxílio de sequências do PostgreSQL.
- A numeração não deverá ser reiniciada diariamente.
- A existência de intervalos na numeração será permitida.
- O identificador interno será independente do código comercial.
- O código comercial não deverá ser utilizado como mecanismo de autenticação ou autorização.

##### Numeração por canal de venda

| Canal | Prefixo | Exemplo | Sequência |
|---|---|---|---|
| Sistema da Loja | LOJ | LOJ-001 | seq_pedidos_loja |
| Web Site App | WEB | WEB-001 | seq_pedidos_web |
| iFood | IFO | IFO-001 | seq_pedidos_ifood |
| 99Food | 99F | 99F-001 | seq_pedidos_99food |

As sequências serão implementadas na migração V010__sequencias_comerciais.sql.

Os exemplos apresentam a formatação inicial dos códigos comerciais. A quantidade de dígitos poderá aumentar conforme a evolução da numeração.

##### Identificação do cliente

- O nome do cliente será obrigatório em todos os pedidos.
- O nome do cliente não poderá ser vazio.
- A associação com um cliente cadastrado será opcional.
- A realização de um pedido não exigirá necessariamente uma conta de acesso.
- O cadastro manual de um pedido não deverá criar automaticamente uma conta de cliente.
- O nome utilizado no pedido deverá ser preservado independentemente de alterações cadastrais posteriores.
- O telefone será obrigatório nas entregas próprias.
- O telefone poderá ser opcional nos pedidos de retirada e consumo no local.
- Os pedidos externos poderão possuir informações limitadas conforme os dados disponibilizados pelas plataformas.
- A exclusão autorizada de um cadastro de cliente não deverá excluir seus pedidos históricos.

##### Canais de venda

Todo pedido deverá estar associado a um canal de venda existente.

Os canais iniciais serão:

| Código | Canal | Classificação |
|---|---|---|
| LOJ | Sistema da Loja | INTERNO |
| WEB | Web Site App | PROPRIO_DIGITAL |
| IFO | iFood | EXTERNO |
| 99F | 99Food | EXTERNO |

Os pedidos cadastrados manualmente serão associados ao canal Sistema da Loja.

Não será exigida uma classificação adicional de origem, como WhatsApp ou atendimento presencial.

Os pedidos externos deverão preservar o identificador fornecido pela respectiva plataforma.

A combinação entre canal_venda_id e codigo_externo deverá ser única quando o código externo estiver informado.

Essa restrição impedirá a importação duplicada de um mesmo pedido da mesma plataforma.

A disponibilidade das integrações automáticas dependerá das condições de acesso e autorização das APIs externas.

##### Tipos de atendimento

| Canal | Consumo local | Retirada | Entrega |
|---|---|---|---|
| Sistema da Loja | Sim | Sim | Sim |
| Web Site App | Sim | Sim | Sim |
| iFood | Não | Não | Sim |
| 99Food | Não | Não | Sim |

A tabela representa os tipos de atendimento previstos na configuração inicial do Lelé Conecta.

A disponibilização de cada modalidade dependerá também das configurações administrativas e operacionais da loja.

##### Consumo no local

- O pedido será identificado pelo nome do cliente.
- Não será utilizado número de mesa.
- Não será exigido endereço de entrega.
- Não será exigida reserva de horário de entrega.
- Não deverá ser aplicada taxa de entrega.
- O pedido poderá ser registrado pelo Sistema da Loja ou pelo Web Site App.

##### Retirada

- O pedido será identificado pelo nome do cliente.
- O cliente realizará a retirada no restaurante.
- Não será exigido endereço de entrega.
- Não será utilizada a capacidade dos horários de entrega própria.
- Não deverá ser aplicada taxa de entrega.
- O pedido deverá respeitar as condições operacionais do período de atendimento.

##### Entrega própria

- O pedido deverá possuir telefone de contato.
- O pedido deverá possuir informações válidas de endereço.
- O pedido deverá possuir um horário de entrega reservado.
- O pedido deverá possuir uma data de entrega.
- O horário selecionado deverá pertencer ao período de atendimento.
- A entrega deverá respeitar a antecedência mínima configurada.
- A entrega deverá respeitar a capacidade disponível.
- A entrega deverá respeitar os limites de distância definidos pelo restaurante.
- A taxa de entrega deverá ser calculada pelo Back-end.
- As informações específicas da entrega serão armazenadas na tabela entregas.

##### Entrega por plataforma externa

- Os pedidos externos não deverão ocupar vagas destinadas às entregas próprias.
- O atributo horario_entrega_id deverá permanecer nulo quando a entrega for realizada pela plataforma.
- Os dados de entrega deverão respeitar as informações disponibilizadas pela plataforma.
- A taxa de entrega deverá preservar o valor comercial informado pela plataforma, quando aplicável.
- As regras internas de distância e capacidade não deverão ser aplicadas automaticamente às entregas realizadas pelas plataformas.

##### Período de atendimento

- Todo pedido deverá pertencer ao período de almoço ou jantar.
- Os produtos deverão ser compatíveis com o período selecionado.
- Não será permitido combinar produtos exclusivos de períodos incompatíveis.
- Os horários de entrega própria deverão corresponder ao período do pedido.
- O período deverá ser determinado considerando o fuso horário operacional da loja.
- Os pedidos próprios deverão respeitar os horários de funcionamento, as configurações administrativas e as exceções aplicáveis.
- O cadastro manual poderá antecipar pedidos do mesmo dia antes do início do recebimento de pedidos pelo Web Site App.
- O cadastro manual não deverá permitir pedidos para períodos encerrados ou fechados por exceção.
- A importação histórica de pedidos externos poderá ocorrer posteriormente, respeitando as validações aplicáveis.

##### Capacidade de entrega

- A capacidade dos horários será compartilhada entre os canais próprios.
- A capacidade inicial será de cinco pedidos por horário.
- A disponibilidade deverá ser calculada por data e horário.
- A reserva deverá ocorrer dentro de uma transação.
- O registro do horário deverá ser bloqueado durante a verificação e a reserva da capacidade.
- A criação simultânea de pedidos não poderá ultrapassar a capacidade disponível.
- O carrinho de compras não representará uma reserva definitiva de horário.
- O horário deverá ser revalidado antes da confirmação do pedido.
- Pedidos concluídos continuarão contabilizados na capacidade utilizada.
- Cancelamentos poderão liberar vagas quando a capacidade ainda não tiver sido utilizada e o horário permanecer válido.
- Uma tentativa de entrega não realizada não deverá liberar automaticamente uma vaga já utilizada.
- Alterações de horário deverão respeitar as mesmas regras de concorrência e disponibilidade.

##### Valores comerciais

- Os valores monetários utilizarão NUMERIC(10,2).
- O subtotal não poderá ser negativo.
- O desconto não poderá ser negativo.
- A taxa de entrega não poderá ser negativa.
- O valor total não poderá ser negativo.
- O desconto geral não poderá ser superior ao subtotal.
- Os valores deverão ser calculados e validados pelo Back-end.
- O subtotal corresponderá à soma dos valores totais dos itens.
- Os descontos unitários dos itens já estarão considerados no subtotal.
- O desconto geral representará somente descontos adicionais aplicáveis ao pedido.
- Não serão permitidos descontos manuais.
- Os descontos deverão ser provenientes de regras promocionais autorizadas ou de informações comerciais externas.
- A taxa de entrega deverá ser adicionada somente quando aplicável.
- Os valores comerciais deverão ser preservados após a confirmação do pedido, exceto em alterações expressamente autorizadas.
- Alterações de preços no cardápio não deverão modificar automaticamente pedidos existentes.

##### Fórmula do valor total

subtotal = soma dos valores totais dos itens

valor_total = subtotal - desconto + taxa_entrega

Os descontos unitários não deverão ser descontados novamente do subtotal.

##### Controle de status

- Todo pedido deverá possuir um status operacional válido.
- Os pedidos próprios deverão iniciar normalmente com o status PENDENTE.
- Os pedidos importados poderão possuir um status inicial correspondente à situação informada pela plataforma.
- Toda criação deverá gerar um registro inicial no histórico de status.
- Toda alteração de status deverá gerar um novo registro no histórico.
- A atualização do status e o registro do histórico deverão ocorrer na mesma transação.
- As transições deverão respeitar o tipo de atendimento.
- Pedidos de consumo local e retirada não deverão utilizar o status SAIU_PARA_ENTREGA.
- O status ENTREGA_NAO_REALIZADA será exclusivo de pedidos de entrega.
- A situação operacional do pedido será independente da situação financeira dos pagamentos.

##### Fluxo de consumo local e retirada

```mermaid
flowchart LR
    A[PENDENTE] --> B[EM_PREPARO]
    B --> C[PRONTO]
    C --> D[CONCLUIDO]
```

##### Fluxo de entrega

```mermaid
flowchart TD
    A[PENDENTE] --> B[EM_PREPARO]
    B --> C[PRONTO]
    C --> D[SAIU_PARA_ENTREGA]
    D --> E[CONCLUIDO]
    D --> F[ENTREGA_NAO_REALIZADA]
    F -->|Nova tentativa autorizada| D
    F -->|Cancelamento autorizado| G[CANCELADO]
```

##### Cancelamento

- O cancelamento deverá possuir uma justificativa obrigatória.
- O motivo deverá ser registrado no atributo motivo_cancelamento.
- O instante do cancelamento deverá ser registrado no atributo cancelado_em.
- O status deverá ser atualizado para CANCELADO.
- A alteração deverá ser registrada no histórico de status.
- O cancelamento normal será permitido nos status PENDENTE, EM_PREPARO e PRONTO.
- Pedidos com entrega não realizada poderão ser cancelados mediante autorização e justificativa.
- Pedidos em processo de entrega não deverão ser cancelados pelo fluxo normal sem o tratamento operacional correspondente.
- Pedidos concluídos não deverão ser cancelados pelo fluxo comercial comum.
- Pedidos cancelados não deverão ser excluídos fisicamente como parte das operações comerciais comuns.
- O cancelamento não deverá confirmar automaticamente um estorno financeiro.
- A liberação de capacidade deverá considerar se a vaga ainda pode ser reutilizada.
- A atualização do pedido e os registros correspondentes deverão ocorrer de forma transacional.

##### Entrega não realizada

- O status ENTREGA_NAO_REALIZADA deverá representar uma tentativa de entrega sem conclusão.
- A ocorrência deverá possuir uma justificativa registrada no histórico de status.
- O pedido poderá ser encaminhado para uma nova tentativa de entrega mediante autorização.
- O pedido poderá ser cancelado mediante autorização e justificativa.
- A capacidade anteriormente utilizada não deverá ser liberada automaticamente.
- A ocorrência não deverá gerar automaticamente um estorno financeiro.
- As decisões operacionais deverão ser registradas no histórico correspondente.

##### Finalização

- A conclusão deverá atualizar o status para CONCLUIDO.
- O instante da conclusão deverá ser registrado em finalizado_em.
- O instante da conclusão deverá ser compatível com a evolução do pedido.
- O pedido concluído deverá permanecer disponível para consultas históricas.
- A conclusão operacional não deverá confirmar automaticamente pagamentos pendentes.
- Os registros financeiros deverão manter seus próprios mecanismos de confirmação.

##### Alteração de pedidos

| Operação | PENDENTE | EM_PREPARO | PRONTO |
|---|---|---|---|
| Adicionar produtos | Sim | Sim | Não |
| Remover produtos | Sim | Sim | Não |
| Alterar quantidades | Sim | Sim | Não |
| Alterar observações | Sim | Sim | Sim |
| Alterar endereço de entrega | Sim | Sim | Sim |
| Alterar horário de entrega | Sim | Sim | Sim |

As permissões apresentadas dependerão também das condições operacionais, financeiras e do canal de venda.

As alterações deverão respeitar as seguintes regras:

- O pedido deverá permanecer com pelo menos um item.
- Os novos produtos deverão estar disponíveis.
- Os produtos deverão ser compatíveis com o período de atendimento.
- Os valores e as promoções deverão ser reavaliados conforme as regras de edição.
- Alterações de endereço deverão revalidar distância, área de atendimento e taxa de entrega.
- Alterações de horário deverão revalidar capacidade e antecedência.
- Diferenças financeiras deverão ser tratadas pelos mecanismos de pagamento e estorno.
- As alterações deverão possuir justificativa.
- As alterações deverão ser registradas na tabela historico_alteracoes_pedido.
- As operações deverão ocorrer de forma transacional.
- Pedidos concluídos ou cancelados não deverão permitir alterações comerciais comuns.
- Pedidos externos deverão respeitar as permissões e limitações das respectivas plataformas.

##### Idempotência

O atributo chave_idempotencia será utilizado para evitar a criação duplicada de pedidos em decorrência de reenvios ou falhas de comunicação.

- A chave deverá ser única quando informada.
- A chave será representada pelo tipo UUID.
- A criação de pedidos pelo Web Site App deverá utilizar uma chave de idempotência.
- A repetição de uma solicitação válida com a mesma chave e o mesmo conteúdo não deverá criar um novo pedido.
- O atributo requisicao_hash deverá representar o conteúdo original da solicitação.
- O hash será calculado utilizando SHA-256 e representado por 64 caracteres hexadecimais.
- A reutilização da mesma chave com conteúdo diferente deverá ser rejeitada.
- A chave e o hash deverão ser registrados conjuntamente nas operações que utilizarem idempotência.
- A representação da requisição utilizada para gerar o hash deverá ser consistente.
- A idempotência não substituirá os mecanismos de autenticação e autorização.
- A importação de pedidos externos também deverá utilizar a identificação única fornecida pela plataforma.

##### Acompanhamento do pedido

- Clientes autenticados poderão acompanhar seus pedidos mediante autorização.
- Clientes sem conta poderão utilizar um token de acompanhamento.
- O token deverá ser gerado de forma segura e imprevisível.
- O token original não deverá ser armazenado diretamente no banco de dados.
- O atributo token_acompanhamento_hash deverá ser único quando informado.
- O código comercial do pedido não deverá permitir acesso isolado às informações privadas.
- O acompanhamento deverá apresentar somente as informações autorizadas.
- O acompanhamento inicial será baseado nos status operacionais do pedido.
- A modelagem inicial não prevê rastreamento geográfico em tempo real do entregador.

##### Atualização das informações

A comunicação entre os sistemas utilizará inicialmente uma API REST.

As atualizações operacionais dos pedidos poderão ser disponibilizadas por meio de Server-Sent Events (SSE).

Os eventos deverão ser disponibilizados somente após a confirmação das transações correspondentes.

Em caso de reconexão, o Front-end deverá consultar novamente as informações atualizadas pela API REST.

A consulta periódica poderá ser utilizada como alternativa quando a comunicação por SSE estiver indisponível.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| clientes | N:0..1 |
| canais_venda | N:1 |
| horarios_entrega | N:0..1 |
| itens_pedido | 1:1..N |
| historico_status_pedido | 1:1..N |
| historico_alteracoes_pedido | 1:0..N |
| entregas | 1:0..1 |
| pagamentos | 1:0..N |

A existência de pelo menos um item e um registro inicial de histórico deverá ser garantida pelo Back-end durante a criação transacional do pedido.

### 7.2. TB-12 — itens_pedido

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | itens_pedido |
| Identificação | TB-12 |
| Módulo | Pedidos |
| Migração | V007 |
| Chave primária | id |
| Chaves estrangeiras | pedido_id, produto_id, promocao_id |
| Quantidade de atributos | 12 |

#### Descrição

Armazena individualmente os produtos que compõem cada pedido.

A tabela preservará as quantidades, os nomes dos produtos, os preços normais, os descontos unitários, as promoções aplicadas e os valores totais dos itens.

Essa estrutura permitirá que um pedido possua vários produtos sem duplicar as informações principais da tabela pedidos.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do item |
| pedido_id | BIGINT | Sim | — | FK, NN | Pedido ao qual o item pertence |
| produto_id | BIGINT | Sim | — | FK, NN | Produto comercializado |
| promocao_id | BIGINT | Não | — | FK | Promoção efetivamente aplicada |
| nome_produto | VARCHAR(150) | Sim | — | NN | Nome do produto no momento da compra |
| quantidade | INTEGER | Sim | — | NN, CK | Quantidade de unidades adquiridas |
| preco_unitario | NUMERIC(10,2) | Sim | — | NN, CK | Preço unitário antes do desconto |
| desconto_unitario | NUMERIC(10,2) | Sim | 0 | NN, CK | Desconto aplicado por unidade |
| valor_total | NUMERIC(10,2) | Sim | — | NN, CK | Valor total do item após descontos |
| observacoes | TEXT | Não | — | — | Observações específicas do item |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de inclusão do item |
| elegivel_promocao_marmita | BOOLEAN | Sim | FALSE | NN | Elegibilidade original do item |


#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| pedido_id | pedidos(id) | RESTRICT | RESTRICT |
| produto_id | produtos(id) | RESTRICT | RESTRICT |
| promocao_id | promocoes(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Composição do pedido

- Todo item deverá pertencer a um pedido existente.
- Todo item deverá estar associado a um produto existente.
- A quantidade deverá ser maior que zero.
- O nome do produto será obrigatório e não poderá ser vazio.
- Todo pedido deverá possuir pelo menos um item.
- A criação dos itens deverá ocorrer na mesma transação de criação do pedido.
- A remoção autorizada de itens não deverá deixar o pedido sem produtos.
- As observações não deverão representar uma estrutura de adicionais ou personalizações não previstas no cardápio.

##### Disponibilidade dos produtos

- Os produtos deverão estar ativos e disponíveis para inclusão em novos pedidos próprios.
- A categoria relacionada deverá estar ativa.
- O produto deverá ser compatível com o período de atendimento.
- A disponibilidade deverá ser revalidada antes da confirmação do pedido.
- A indisponibilidade posterior não deverá modificar automaticamente os itens já confirmados.
- Pedidos externos deverão preservar as informações comerciais fornecidas pela plataforma.
- O tratamento de produtos externos sem correspondência no cardápio interno deverá ser definido durante a implementação das integrações.

##### Valores monetários

- O preço unitário não poderá ser negativo.
- O desconto unitário não poderá ser negativo.
- O desconto unitário não poderá ser superior ao preço unitário.
- O valor total não poderá ser negativo.
- Os cálculos deverão ser realizados pelo Back-end utilizando BigDecimal.
- O valor total deverá corresponder à quantidade multiplicada pelo preço unitário após o desconto.

##### Fórmula do valor total do item

valor_total = quantidade × (preco_unitario - desconto_unitario)

O valor total de cada item será utilizado na composição do subtotal da tabela pedidos.

##### Aplicação de promoções

- A associação com uma promoção será opcional.
- A promoção deverá existir quando promocao_id estiver informado.
- O Back-end deverá verificar a validade e as condições da promoção.
- A promoção da Marmita do Dia deverá considerar a soma das unidades elegíveis de todo o pedido.
- A quantidade mínima inicial será de duas marmitas elegíveis.
- A aquisição de marmitas diferentes poderá atender à quantidade mínima.
- Quando as condições forem atendidas, todas as unidades elegíveis receberão o preço promocional aplicável.
- O preço efetivamente aplicado não poderá ser superior ao preço normal.
- Os produtos não elegíveis não receberão o desconto da Marmita do Dia.
- Os descontos promocionais deverão ser registrados em desconto_unitario.
- A promoção aplicada deverá ser identificada em promocao_id.
- Descontos externos poderão existir sem associação com uma promoção interna.
- O preço normal deverá permanecer registrado em preco_unitario.

##### Preservação das informações históricas

- O nome do produto deverá representar a informação comercial utilizada no momento da compra.
- O preço unitário deverá representar o preço utilizado no cálculo original ou em alteração comercial autorizada.
- Alterações posteriores no cadastro do produto não deverão modificar automaticamente os itens existentes.
- Alterações posteriores nas promoções não deverão modificar automaticamente os descontos registrados.
- A exclusão física de produtos relacionados a itens de pedidos deverá ser impedida.
- A exclusão física de promoções relacionadas a itens de pedidos deverá ser impedida.
- As alterações autorizadas nos itens deverão ser registradas no histórico do pedido.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | N:1 |
| produtos | N:1 |
| promocoes | N:0..1 |

### 7.3. TB-13 — historico_status_pedido

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | historico_status_pedido |
| Identificação | TB-13 |
| Módulo | Pedidos |
| Migração | V007 |
| Chave primária | id |
| Chaves estrangeiras | pedido_id, usuario_id |
| Quantidade de atributos | 8 |

#### Descrição

Armazena os registros relacionados à evolução dos status dos pedidos.

A tabela permitirá acompanhar a sequência de acontecimentos desde a criação até a conclusão, o cancelamento ou outras ocorrências operacionais.

O histórico será utilizado pelo Sistema da Loja e poderá disponibilizar informações autorizadas para o acompanhamento dos pedidos pelo Web Site App.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do registro de histórico |
| pedido_id | BIGINT | Sim | — | FK, NN | Pedido relacionado ao histórico |
| usuario_id | BIGINT | Não | — | FK | Administrador responsável pela alteração |
| status_anterior | VARCHAR(30) | Não | — | CK | Status anterior do pedido |
| status_novo | VARCHAR(30) | Sim | — | NN, CK | Novo status do pedido |
| origem_alteracao | VARCHAR(30) | Sim | — | NN, CK | Origem responsável pela alteração |
| observacao | TEXT | Não | — | — | Informações complementares ou justificativa |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de registro da alteração |

#### Valores permitidos — Status

Os atributos status_anterior e status_novo utilizarão o mesmo conjunto de status operacionais definido na tabela pedidos.

| Valor |
|---|
| PENDENTE |
| EM_PREPARO |
| PRONTO |
| SAIU_PARA_ENTREGA |
| CONCLUIDO |
| CANCELADO |
| ENTREGA_NAO_REALIZADA |

O atributo status_anterior poderá ser nulo no registro inicial do pedido.

#### Valores permitidos — Origem da alteração

| Valor | Descrição |
|---|---|
| ADMINISTRADOR | Alteração realizada pela conta administrativa |
| CLIENTE | Alteração decorrente de ação autorizada do cliente |
| SISTEMA | Alteração automática realizada pelo Back-end |
| PLATAFORMA | Alteração recebida de uma plataforma externa |

A origem da alteração representa o responsável ou mecanismo que provocou a mudança de status.

Ela não representa necessariamente o canal de venda do pedido.

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| pedido_id | pedidos(id) | RESTRICT | RESTRICT |
| usuario_id | usuarios(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Registro inicial

- Todo pedido deverá possuir um registro inicial de histórico.
- O registro inicial deverá possuir status_anterior nulo.
- O atributo status_novo deverá corresponder ao status inicial do pedido.
- A origem deverá representar o responsável ou mecanismo de criação.
- O registro inicial deverá ser criado na mesma transação do pedido.
- Não deverá existir mais de um registro inicial válido para o mesmo pedido.

##### Alterações de status

- Toda alteração deverá estar associada a um pedido existente.
- O status anterior deverá corresponder à situação do pedido antes da alteração.
- O novo status deverá possuir um valor permitido.
- O status anterior e o novo status deverão ser diferentes nas transições posteriores à criação.
- A transição deverá respeitar o fluxo operacional do pedido.
- A transição deverá respeitar o tipo de atendimento.
- O registro deverá ser criado na mesma transação da atualização do pedido.
- O último registro de histórico deverá corresponder ao status operacional atual do pedido.
- Alterações duplicadas não deverão gerar registros de transição indevidos.

##### Identificação da origem

- Alterações administrativas deverão identificar o usuário responsável.
- Quando origem_alteracao for ADMINISTRADOR, usuario_id deverá estar informado.
- Alterações automáticas poderão possuir usuario_id nulo.
- Alterações realizadas por clientes poderão possuir usuario_id nulo.
- Alterações recebidas de plataformas externas poderão possuir usuario_id nulo.
- A origem CLIENTE não deverá ser utilizada como substituição do identificador da conta administrativa.
- As ações dos clientes deverão respeitar as permissões disponibilizadas pelo Back-end.

##### Observações e justificativas

- O atributo observacao poderá armazenar informações complementares.
- Cancelamentos deverão possuir justificativa.
- Ocorrências de entrega não realizada deverão possuir justificativa.
- A justificativa deverá permitir a compreensão da ocorrência operacional.
- Não deverão ser armazenadas senhas, tokens ou informações financeiras sensíveis.

##### Preservação do histórico

- Os registros deverão ser acrescentados ao histórico conforme a evolução do pedido.
- Os registros existentes não deverão ser sobrescritos durante alterações normais de status.
- Os registros não deverão ser excluídos como parte das operações comerciais comuns.
- O histórico deverá ser ordenado cronologicamente.
- Em caso de igualdade no instante de criação, o identificador será utilizado como critério complementar de ordenação.
- O acesso ao histórico deverá respeitar as permissões do administrador e dos clientes.
- Informações internas não deverão ser disponibilizadas indiscriminadamente no acompanhamento público.

#### Exemplo de histórico

| Status anterior | Status novo | Origem |
|---|---|---|
| NULL | PENDENTE | CLIENTE |
| PENDENTE | EM_PREPARO | ADMINISTRADOR |
| EM_PREPARO | PRONTO | ADMINISTRADOR |
| PRONTO | SAIU_PARA_ENTREGA | ADMINISTRADOR |
| SAIU_PARA_ENTREGA | CONCLUIDO | ADMINISTRADOR |

O exemplo representa um pedido de entrega própria realizado pelo Web Site App.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | N:1 |
| usuarios | N:0..1 |

### 7.4. TB-14 — historico_alteracoes_pedido

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | historico_alteracoes_pedido |
| Identificação | TB-14 |
| Módulo | Pedidos |
| Migração | V007 |
| Chave primária | id |
| Chaves estrangeiras | pedido_id, usuario_id |
| Quantidade de atributos | 8 |

#### Descrição

Armazena as alterações realizadas nas informações comerciais e operacionais dos pedidos.

Diferentemente da tabela historico_status_pedido, esta estrutura registra modificações relacionadas aos produtos, quantidades, observações, endereços, horários e valores.

Sua finalidade é permitir a rastreabilidade das alterações autorizadas, preservando informações anteriores e posteriores à operação.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da alteração |
| pedido_id | BIGINT | Sim | — | FK, NN | Pedido relacionado à alteração |
| usuario_id | BIGINT | Não | — | FK | Administrador responsável pela alteração |
| tipo_alteracao | VARCHAR(50) | Sim | — | NN, CK | Classificação da alteração realizada |
| dados_anteriores | JSONB | Não | — | — | Informações relevantes anteriores à alteração |
| dados_novos | JSONB | Não | — | — | Informações relevantes posteriores à alteração |
| motivo | VARCHAR(255) | Sim | — | NN | Justificativa da alteração |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de registro da alteração |

#### Valores permitidos — Tipo de alteração

| Valor | Descrição |
|---|---|
| ADICAO_ITEM | Inclusão de um produto no pedido |
| REMOCAO_ITEM | Remoção de um produto do pedido |
| ALTERACAO_QUANTIDADE | Alteração da quantidade de um item |
| ALTERACAO_OBSERVACAO | Alteração das observações do pedido ou item |
| ALTERACAO_ENDERECO | Alteração das informações de entrega |
| ALTERACAO_HORARIO | Alteração do horário reservado |
| RECALCULO_VALORES | Atualização autorizada dos valores comerciais |

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| pedido_id | pedidos(id) | RESTRICT | RESTRICT |
| usuario_id | usuarios(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Registro das alterações

- Toda alteração deverá estar associada a um pedido existente.
- O tipo de alteração deverá possuir um valor permitido.
- A justificativa será obrigatória e não poderá ser vazia.
- Alterações administrativas deverão identificar o usuário responsável.
- Operações automáticas poderão possuir usuario_id nulo.
- Os dados anteriores e posteriores deverão representar as informações relevantes da operação.
- Pelo menos um dos campos de dados deverá possuir conteúdo quando necessário para representar a alteração.
- O registro deverá ocorrer na mesma transação da alteração correspondente.
- Uma alteração que não for confirmada não deverá gerar um histórico definitivo.
- Operações que envolvam diferentes tipos de alteração poderão gerar registros distintos.

##### Utilização do tipo JSONB

Os atributos dados_anteriores e dados_novos utilizarão JSONB para armazenar informações estruturadas relacionadas às alterações.

A utilização desse tipo permitirá representar diferentes estruturas de dados conforme a natureza da operação.

Os documentos JSON deverão conter somente as informações necessárias para compreender e auditar a alteração.

O tipo JSONB não substituirá as tabelas relacionais responsáveis pelo armazenamento principal dos pedidos.

##### Adição de itens

- O produto deverá existir e estar disponível.
- O produto deverá ser compatível com o período de atendimento.
- A operação deverá respeitar o status atual do pedido.
- O histórico deverá identificar o produto e as informações comerciais relevantes.
- Os valores deverão ser recalculados conforme as regras aplicáveis.

##### Remoção de itens

- O item deverá pertencer ao pedido.
- A operação deverá respeitar o status atual.
- O pedido deverá permanecer com pelo menos um item.
- As informações relevantes do item removido deverão ser preservadas no histórico.
- Os valores deverão ser recalculados.

##### Alteração de quantidades

- A nova quantidade deverá ser maior que zero.
- A operação deverá respeitar o status atual.
- A quantidade anterior e a nova quantidade deverão ser registradas.
- As condições promocionais deverão ser reavaliadas quando aplicável.
- Os valores deverão ser recalculados.

##### Alteração de observações

- A operação deverá respeitar as permissões de edição do pedido.
- As informações relevantes anteriores e posteriores deverão ser registradas.
- As observações não deverão incluir informações sensíveis desnecessárias.

##### Alteração de endereço

- A operação será aplicável somente aos pedidos de entrega.
- O novo endereço deverá ser validado.
- A distância deverá ser recalculada quando aplicável.
- A área de atendimento deverá ser revalidada.
- A taxa de entrega deverá ser recalculada quando necessário.
- O horário reservado deverá permanecer operacionalmente válido.
- As informações pessoais armazenadas no histórico deverão ser limitadas ao necessário.

##### Alteração de horário

- A operação será aplicável às entregas próprias.
- O novo horário deverá pertencer ao período de atendimento.
- A nova reserva deverá respeitar a capacidade disponível.
- A antecedência mínima deverá ser revalidada.
- A alteração deverá ocorrer de forma transacional.
- A reserva anterior e a nova reserva deverão ser tratadas de forma consistente.
- Os horários anterior e novo deverão ser registrados no histórico.

##### Recálculo dos valores

- O recálculo deverá utilizar as regras comerciais autorizadas.
- Os valores anteriores e posteriores deverão ser preservados.
- O subtotal deverá corresponder à soma dos itens.
- Os descontos não deverão ser aplicados em duplicidade.
- A taxa de entrega deverá corresponder às condições válidas.
- Diferenças de pagamento deverão ser tratadas pelo módulo financeiro.
- O recálculo não deverá confirmar automaticamente pagamentos ou estornos.

##### Segurança e preservação

- O histórico não deverá armazenar senhas, tokens ou códigos de autenticação.
- O histórico não deverá armazenar informações sensíveis de cartões bancários.
- Os dados pessoais deverão ser limitados às necessidades da operação.
- Os registros não deverão ser alterados ou excluídos durante operações comerciais comuns.
- O acesso deverá ser restrito às funcionalidades autorizadas.
- Os prazos de retenção deverão respeitar os requisitos aplicáveis da LGPD.

#### Exemplo de alteração de quantidade

Dados anteriores:

```json
{
    "item_id": 15,
    "quantidade": 1,
    "preco_unitario": 24.00,
    "desconto_unitario": 0.00,
    "valor_total": 24.00
}
```

Dados novos:

```json
{
    "item_id": 15,
    "quantidade": 2,
    "preco_unitario": 24.00,
    "desconto_unitario": 5.00,
    "valor_total": 38.00
}
```

Tipo de alteração: ALTERACAO_QUANTIDADE.

Motivo: Cliente solicitou a inclusão de mais uma marmita.

O exemplo considera uma promoção ativa e válida da Marmita do Dia, utilizando valores normais fictícios.

A alteração também poderá gerar um registro de RECALCULO_VALORES para documentar a atualização dos valores gerais do pedido.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | N:1 |
| usuarios | N:0..1 |

### 7.5. Exemplos de composição financeira

Os exemplos desta seção utilizam valores fictícios exclusivamente para demonstrar as fórmulas comerciais.

#### Exemplo 1 — Pedido sem promoção

| Produto | Quantidade | Preço unitário | Desconto unitário | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 0,00 | R$ 24,00 |
| Bebida | 1 | R$ 6,00 | R$ 0,00 | R$ 6,00 |

| Informação | Valor |
|---|---:|
| Subtotal | R$ 30,00 |
| Desconto geral | R$ 0,00 |
| Taxa de entrega | R$ 0,00 |
| Valor total | R$ 30,00 |

#### Exemplo 2 — Pedido com promoção

| Produto | Quantidade | Preço unitário | Desconto unitário | Total |
|---|---:|---:|---:|---:|
| Marmita A | 1 | R$ 24,00 | R$ 5,00 | R$ 19,00 |
| Marmita B | 1 | R$ 26,00 | R$ 7,00 | R$ 19,00 |
| Bebida | 1 | R$ 6,00 | R$ 0,00 | R$ 6,00 |

| Informação | Valor |
|---|---:|
| Valor dos produtos sem promoção | R$ 56,00 |
| Descontos unitários acumulados | R$ 12,00 |
| Subtotal | R$ 44,00 |
| Desconto geral | R$ 0,00 |
| Taxa de entrega | R$ 0,00 |
| Valor total | R$ 44,00 |

Os descontos promocionais já estão considerados no subtotal.

#### Exemplo 3 — Pedido com promoção e taxa de entrega

| Informação | Valor |
|---|---:|
| Subtotal | R$ 44,00 |
| Desconto geral | R$ 0,00 |
| Taxa de entrega ilustrativa | R$ 5,00 |
| Valor total | R$ 49,00 |

O valor de R$ 5,00 é exclusivamente demonstrativo e não representa uma taxa oficial do restaurante.

### 7.6. Resumo do módulo

| Identificação | Tabela | Atributos | Chaves estrangeiras |
|---|---|---:|---:|
| TB-11 | pedidos | 26 | 3 |
| TB-12 | itens_pedido | 12 | 3 |
| TB-13 | historico_status_pedido | 8 | 2 |
| TB-14 | historico_alteracoes_pedido | 8 | 2 |
| Total | 4 tabelas | 54 | 10 |

A tabela pedidos dependerá das tabelas clientes, canais_venda e horarios_entrega.

A tabela itens_pedido dependerá das tabelas pedidos, produtos e promocoes.

As tabelas historico_status_pedido e historico_alteracoes_pedido dependerão das tabelas pedidos e usuarios.

A tabela pedidos será referenciada posteriormente pelas tabelas entregas e pagamentos.

As sequências comerciais serão implementadas na migração V010.

As restrições complementares, os índices e os triggers serão implementados nas migrações correspondentes.

A estrutura apresentada corresponde à modelagem planejada e deverá ser validada durante a implementação física e os testes.

### 7.7. Complementações técnicas e funcionais

As complementações apresentadas nesta seção correspondem aos apontamentos AT-05, AT-06, AT-07 e AT-08, aprovados durante a auditoria técnica e funcional da modelagem do banco de dados.

Essas definições reforçam a integridade dos pedidos, a prevenção de operações duplicadas, a preservação dos valores comerciais, a consistência financeira e a futura integração com plataformas externas.

#### 7.7.1. Idempotência dos pedidos — AT-05

O Lelé Conecta deverá utilizar mecanismos de idempotência para impedir a criação duplicada de pedidos decorrente de solicitações repetidas, falhas de comunicação, tentativas simultâneas ou reenvios realizados pelas aplicações.

A idempotência deverá garantir que a repetição de uma mesma operação válida não produza novos registros comerciais indevidamente.

##### Atributos utilizados

| Atributo | Finalidade |
|---|---|
| chave_idempotencia | Identificar individualmente uma solicitação de criação de pedido |
| requisicao_hash | Identificar o conteúdo original da solicitação |

O atributo chave_idempotencia deverá utilizar o tipo UUID.

O atributo requisicao_hash deverá armazenar a representação hexadecimal de um hash SHA-256 calculado pelo Back-end.

A chave de idempotência não deverá ser confundida com o identificador interno do pedido, o código comercial ou o código externo da plataforma.

##### Obrigatoriedade dos atributos

Os pedidos realizados pelo Web Site App deverão possuir obrigatoriamente uma chave de idempotência e o respectivo hash da solicitação.

Nos demais canais, a utilização desses atributos deverá respeitar a estratégia de criação e integração dos pedidos.

Quando utilizados, os dois atributos deverão estar preenchidos simultaneamente.

Quando não utilizados, ambos deverão permanecer nulos.

Não será permitida a existência de uma chave de idempotência sem o respectivo hash ou de um hash sem a respectiva chave.

| chave_idempotencia | requisicao_hash | Resultado estrutural |
|---|---|---|
| Preenchida | Preenchido | Permitido |
| Nula | Nulo | Permitido, exceto quando obrigatório pelo canal |
| Preenchida | Nulo | Não permitido |
| Nula | Preenchido | Não permitido |

A consistência entre os atributos deverá ser protegida por uma restrição CHECK no PostgreSQL.

A obrigatoriedade específica dos pedidos do Web Site App deverá ser validada pelo Back-end, considerando o canal de venda correspondente.

##### Geração da chave de idempotência

Cada nova intenção de criação de pedido deverá possuir uma chave de idempotência própria.

A chave deverá ser gerada antes do envio da solicitação inicial.

Em situações de falha de comunicação ou ausência de resposta, a aplicação deverá reutilizar a mesma chave ao repetir a mesma operação.

Uma nova intenção de pedido deverá utilizar uma nova chave.

O Front-end não deverá gerar uma nova chave automaticamente apenas porque uma solicitação anterior não recebeu resposta.

A alteração intencional dos dados de uma solicitação deverá ser tratada como uma nova operação, respeitando a necessidade de verificar o resultado da tentativa anterior.

##### Geração do hash da solicitação

O hash deverá ser calculado exclusivamente pelo Back-end.

A geração deverá utilizar uma representação consistente e determinística dos dados relevantes da solicitação.

A representação deverá considerar, conforme aplicável:

- Canal de venda.
- Identificação do cliente ou contexto do pedido sem conta.
- Tipo e período de atendimento.
- Produtos e quantidades.
- Observações comerciais.
- Endereço e horário de entrega.
- Demais informações necessárias à identificação da operação.

Os dados deverão ser normalizados de maneira consistente antes da geração do hash.

Diferenças de formatação que não alterem o significado da solicitação não deverão produzir divergências indevidas.

Valores temporários gerados pelo servidor e informações que não façam parte da intenção comercial original não deverão interferir no hash.

O hash original deverá permanecer preservado após a criação do pedido.

Alterações comerciais posteriores não deverão modificar o hash da solicitação original.

##### Tratamento das solicitações repetidas

| Situação | Comportamento esperado |
|---|---|
| Chave ainda não utilizada | Processar a criação do pedido |
| Chave existente com hash correspondente | Recuperar o resultado da operação anterior |
| Chave existente com hash diferente | Rejeitar a reutilização indevida |
| Solicitação anterior ainda em processamento | Aguardar ou informar o estado da operação, sem duplicá-la |
| Solicitação anterior não confirmada | Permitir nova tentativa segura, conforme o resultado da transação |

A recuperação de um pedido anteriormente criado deverá respeitar as regras de autenticação, autorização e identificação do solicitante.

O conhecimento isolado de uma chave de idempotência não deverá conceder acesso aos dados de um pedido.

##### Controle transacional e concorrência

O PostgreSQL deverá garantir a unicidade das chaves de idempotência preenchidas.

A consulta prévia de uma chave existente não será suficiente para impedir operações duplicadas em situações de concorrência.

A criação do pedido, de seus itens, dos registros iniciais de histórico e das demais informações obrigatórias deverá ocorrer dentro de uma transação.

Caso duas solicitações simultâneas utilizem a mesma chave, somente uma criação poderá ser confirmada.

O Back-end deverá tratar adequadamente eventuais violações de unicidade.

A recuperação do resultado existente deverá ocorrer após o encerramento da transação que sofreu a violação, utilizando um contexto transacional válido.

Caso a criação do pedido não seja confirmada, não deverão permanecer registros comerciais incompletos.

##### Integração com pagamentos e estornos

Os mecanismos de idempotência utilizados para pedidos, pagamentos e estornos deverão possuir responsabilidades distintas.

A chave utilizada para criar um pedido não deverá substituir as chaves específicas das operações financeiras.

Cada tentativa de pagamento ou solicitação de estorno deverá possuir seu próprio controle de idempotência.

As regras financeiras complementares serão detalhadas no módulo de pagamentos e financeiro.

#### 7.7.2. Preservação dos preços históricos — AT-06

Os pedidos confirmados deverão preservar as condições comerciais aplicadas no momento de sua criação.

Alterações posteriores no cardápio, nos preços dos produtos ou nas configurações promocionais não deverão modificar automaticamente os valores dos pedidos anteriormente confirmados.

##### Registros históricos dos itens

A tabela itens_pedido deverá preservar as informações comerciais necessárias à identificação dos produtos vendidos.

| Atributo | Informação preservada |
|---|---|
| produto_id | Referência ao produto cadastrado |
| nome_produto | Nome registrado no pedido |
| quantidade | Quantidade comercializada |
| preco_unitario | Preço unitário normal aplicado |
| desconto_unitario | Desconto unitário aplicado |
| valor_total | Valor final do item |
| promocao_id | Identificação da promoção aplicada |

Os valores registrados nos itens não deverão depender exclusivamente dos valores atualmente cadastrados na tabela produtos.

A alteração do nome ou do preço de um produto no cardápio não deverá modificar automaticamente seus registros históricos.

##### Alterações comerciais autorizadas

A inclusão, remoção ou alteração da quantidade dos produtos deverá respeitar os estados operacionais permitidos para edição do pedido.

As alterações comerciais comuns dos itens serão permitidas enquanto o pedido estiver nos estados PENDENTE ou EM_PREPARO.

Pedidos concluídos ou cancelados não deverão permitir alterações comerciais comuns.

As demais alterações operacionais deverão respeitar as regras específicas de status, atendimento e entrega.

##### Tratamento dos preços durante alterações

| Operação | Regra de preço |
|---|---|
| Manutenção de um item existente | Preservar o preço normal registrado |
| Aumento da quantidade de um item existente | Utilizar o preço normal registrado naquele item |
| Redução da quantidade de um item existente | Preservar o preço normal registrado |
| Inclusão de um novo produto | Utilizar o preço vigente no momento da inclusão |
| Remoção de um item | Recalcular os valores restantes |
| Alteração da composição promocional | Reavaliar as condições promocionais originais aplicáveis |

A alteração da quantidade de um item existente não deverá substituir automaticamente seu preço histórico pelo preço atual do cardápio.

Quando houver inclusão de novas unidades ou produtos, sua disponibilidade comercial deverá ser validada.

A indisponibilidade posterior de um produto não deverá invalidar automaticamente as unidades anteriormente confirmadas.

##### Reavaliação das promoções

A alteração da composição de um pedido poderá modificar o atendimento às condições de uma promoção.

Quando houver inclusão, remoção ou alteração da quantidade de produtos elegíveis, o Back-end deverá reavaliar a condição promocional correspondente.

A reavaliação deverá preservar as condições comerciais originais aplicáveis ao pedido, evitando que alterações posteriores nas configurações promocionais modifiquem indevidamente os valores anteriormente acordados.

A simples ativação, desativação ou alteração de uma promoção após a confirmação do pedido não deverá produzir alterações financeiras automáticas.

##### Exemplo de alteração promocional

Considere um pedido com duas marmitas elegíveis.

| Produto | Preço normal | Preço aplicado |
|---|---:|---:|
| Marmita A | R$ 24,00 | R$ 19,00 |
| Marmita B | R$ 26,00 | R$ 19,00 |
| Total | R$ 50,00 | R$ 38,00 |

Caso a Marmita B seja removida, a quantidade mínima original de duas unidades deixará de ser atendida.

A Marmita A deverá retornar ao preço normal originalmente registrado de R$ 24,00.

O novo valor deverá ser apresentado ao administrador antes da confirmação da alteração.

Os preços utilizados neste exemplo são demonstrativos.

##### Preservação das condições promocionais originais

O atributo promocao_id permite identificar a promoção associada ao item, mas não garante, isoladamente, a preservação de todas as condições comerciais existentes no momento da confirmação do pedido.

Caso uma promoção seja modificada posteriormente, seus valores atuais poderão ser diferentes daqueles utilizados no pedido original.

A implementação deverá garantir a preservação das informações necessárias à reavaliação comercial, incluindo, conforme aplicável:

- Tipo da promoção original.
- Quantidade mínima original.
- Preço promocional original.
- Identificação ou versão da condição promocional.
- Elegibilidade dos produtos no contexto comercial original.

A estratégia técnica deverá permitir a recuperação dessas informações mesmo após alterações nas configurações promocionais.

A utilização de registros históricos imutáveis das condições comerciais deverá ser avaliada antes da implementação física.

O histórico das condições promocionais não deverá depender exclusivamente da consulta aos valores atuais da tabela promocoes.

A inclusão dos dois atributos foi aprovada e incorporada à modelagem (seção 11).

Enquanto essa estratégia não estiver definida, não deverão ser implementados recálculos históricos baseados em condições promocionais que não possam ser recuperadas com segurança.

##### Confirmação das alterações comerciais

Antes de confirmar uma alteração comercial, o Back-end deverá calcular os novos valores do pedido.

O Sistema da Loja deverá apresentar ao administrador:

- Valor anterior do pedido.
- Valor atualizado do pedido.
- Alterações nos produtos e quantidades.
- Alterações nos descontos.
- Diferença financeira resultante.
- Eventual necessidade de pagamento complementar ou devolução.

A alteração somente deverá ser persistida após a confirmação da operação autorizada.

Caso os dados relevantes sejam modificados entre a apresentação do cálculo e sua confirmação, o Back-end deverá realizar nova validação.

##### Histórico das alterações

As alterações autorizadas deverão ser registradas na tabela historico_alteracoes_pedido.

Os atributos dados_anteriores e dados_novos deverão preservar as informações necessárias à identificação da alteração realizada.

O motivo da alteração deverá ser informado.

Os registros deverão permitir a identificação dos produtos, quantidades, preços, descontos e valores modificados, conforme a natureza da operação.

O histórico não deverá armazenar senhas, credenciais, informações completas de cartões ou outros dados confidenciais desnecessários.

Os registros históricos não deverão ser modificados ou excluídos por operações administrativas comuns.

#### 7.7.3. Integridade dos valores dos pedidos — AT-07

Os valores financeiros dos pedidos deverão ser calculados e validados exclusivamente pelo Back-end.

Os valores apresentados pelas aplicações Front-end deverão ser considerados informativos até a confirmação da operação.

O PostgreSQL deverá complementar as validações comerciais por meio de restrições de integridade aplicáveis aos registros.

##### Precisão monetária

Os atributos monetários deverão utilizar o tipo NUMERIC(10,2), conforme definido na modelagem.

O Back-end deverá utilizar BigDecimal para os cálculos financeiros.

Não deverão ser utilizados tipos de ponto flutuante para o cálculo definitivo dos valores monetários.

As operações que exigirem arredondamento deverão utilizar critérios consistentes e previamente definidos.

A representação dos valores na API deverá evitar perdas de precisão.

##### Cálculo dos itens

O valor total de cada item deverá considerar a quantidade, o preço unitário normal e o desconto unitário aplicado.

Formula:

valor_total_item = quantidade × (preco_unitario - desconto_unitario)

As seguintes condições deverão ser respeitadas:

- A quantidade deverá ser superior a zero.
- O preço unitário não poderá ser negativo.
- O desconto unitário não poderá ser negativo.
- O desconto unitário não poderá ultrapassar o preço unitário.
- O valor total do item não poderá ser negativo.
- O valor total deverá corresponder à fórmula definida.

As restrições aplicáveis aos atributos de um mesmo registro deverão ser implementadas no PostgreSQL.

##### Cálculo do subtotal

O atributo subtotal da tabela pedidos deverá corresponder à soma dos valores totais dos respectivos itens.

Formula:

subtotal = soma dos valores totais dos itens

O subtotal já deverá considerar os descontos unitários registrados nos itens.

Os descontos promocionais aplicados individualmente não deverão ser descontados novamente do subtotal.

##### Cálculo do valor total do pedido

O valor total deverá considerar o subtotal dos itens, o desconto adicional do pedido e a taxa de entrega.

Formula:

valor_total = subtotal - desconto + taxa_entrega

O desconto adicional não poderá ultrapassar o subtotal.

A taxa de entrega não poderá ser negativa.

O valor total do pedido não poderá ser negativo.

O atributo desconto não deverá permitir a concessão de descontos manuais pelo administrador.

Sua utilização deverá respeitar exclusivamente as regras comerciais automáticas ou as condições válidas recebidas das plataformas externas.

##### Exemplo de composição financeira

| Componente | Valor |
|---|---:|
| Marmita A com desconto promocional | R$ 19,00 |
| Marmita B com desconto promocional | R$ 19,00 |
| Bebida | R$ 8,00 |
| Subtotal | R$ 46,00 |
| Desconto adicional | R$ 0,00 |
| Taxa de entrega | R$ 0,00 |
| Valor total | R$ 46,00 |

Os descontos promocionais das marmitas já estão incorporados aos valores individuais dos itens.

Esses descontos não deverão ser aplicados novamente sobre o subtotal.

Os valores apresentados são exclusivamente demonstrativos.

##### Integridade entre tabelas

A correspondência entre o subtotal do pedido e a soma dos registros da tabela itens_pedido deverá ser garantida por uma operação transacional.

Uma restrição CHECK convencional não deverá ser utilizada para consultar registros de outras tabelas.

O Back-end deverá garantir que cada pedido confirmado possua pelo menos um item válido.

A remoção do último item de um pedido não deverá produzir um pedido comercial vazio.

Quando necessário, a operação deverá ser rejeitada ou tratada por meio do procedimento de cancelamento autorizado.

##### Criação transacional dos pedidos

A criação de um pedido deverá contemplar, conforme aplicável:

- Validação do canal de venda.
- Validação do cliente e do tipo de atendimento.
- Validação dos produtos e quantidades.
- Validação das condições comerciais e promocionais.
- Validação dos horários e da capacidade de entrega.
- Cálculo dos valores financeiros.
- Geração do código comercial.
- Persistência do pedido.
- Persistência dos itens.
- Persistência dos dados de entrega, quando necessária.
- Registro do histórico inicial de status.

As operações relacionadas à consistência interna do pedido deverão ocorrer dentro da mesma transação.

Caso alguma operação obrigatória falhe, os registros daquela transação deverão ser desfeitos.

A geração de identificadores por sequências poderá produzir intervalos na numeração comercial em situações de falha ou concorrência.

Esses intervalos não deverão ser considerados inconsistências.

##### Alteração transacional dos pedidos

A alteração de um pedido deverá proteger seu registro contra modificações simultâneas incompatíveis.

O Back-end deverá utilizar mecanismos de bloqueio ou controle de concorrência adequados.

A alteração dos itens, o recálculo dos valores e o registro do histórico correspondente deverão ocorrer de maneira consistente dentro da mesma transação.

As alterações que envolverem horários de entrega deverão respeitar as regras de reserva e reagendamento.

As alterações que envolverem pagamentos deverão respeitar os valores confirmados, os valores pendentes e as obrigações de devolução.

##### Consistência com operações financeiras

A alteração do valor total de um pedido não deverá modificar diretamente os valores históricos dos pagamentos confirmados.

Caso o novo valor seja superior ao valor líquido recebido, deverá ser identificado o saldo financeiro a receber.

Caso o novo valor seja inferior ao valor líquido recebido, deverá ser identificada a obrigação de devolução correspondente.

Os pagamentos e estornos deverão permanecer registrados em suas respectivas tabelas.

A situação financeira deverá ser calculada conforme as regras do módulo de pagamentos e financeiro.

Chamadas a provedores externos de pagamento não deverão ser consideradas parte de uma transação atômica do PostgreSQL.

Essas operações deverão possuir mecanismos próprios de confirmação, idempotência, recuperação de falhas e conciliação.

##### Atualização em tempo real

Os eventos de atualização dos pedidos deverão ser disponibilizados somente após a confirmação da transação correspondente.

O mecanismo REST + SSE não deverá divulgar pedidos ou alterações que ainda possam ser desfeitos pelo banco de dados.

Em caso de perda de conexão ou falha no recebimento de eventos, as aplicações deverão recuperar o estado atualizado por meio das consultas REST autorizadas.

O banco de dados deverá permanecer como fonte persistente das informações comerciais.

#### 7.7.4. Associação dos produtos externos — AT-08

O Lelé Conecta deverá prever a integração futura com os canais externos iFood e 99Food.

Os pedidos recebidos dessas plataformas deverão ser associados aos registros internos necessários para sua operação no Sistema da Loja.

A implementação dependerá das APIs, permissões e condições de integração disponibilizadas pelas respectivas plataformas.

##### Identificação dos pedidos externos

Os pedidos externos deverão possuir o canal de venda correspondente e o identificador original fornecido pela plataforma.

Os atributos canal_venda_id e codigo_externo deverão permitir a identificação comercial do pedido recebido.

A combinação desses atributos deverá possuir proteção contra duplicidade, conforme as restrições definidas na modelagem.

A repetição de notificações de um mesmo pedido externo não deverá produzir pedidos internos duplicados.

##### Associação dos produtos

Os produtos recebidos das plataformas externas poderão possuir identificadores diferentes daqueles utilizados internamente pelo Lelé Conecta.

A implementação deverá possuir um mecanismo capaz de associar os identificadores externos aos produtos cadastrados na tabela produtos.

A associação deverá considerar a plataforma de origem e o identificador externo correspondente.

A associação não deverá depender exclusivamente da igualdade entre os nomes dos produtos.

O atributo produto_id da tabela itens_pedido deverá permanecer obrigatório.

##### Produtos sem correspondência

Caso um pedido externo possua um produto sem associação interna válida, o sistema não deverá criar automaticamente produtos fictícios.

Também não deverá descartar silenciosamente os itens recebidos.

O conteúdo original recebido deverá ser preservado de maneira segura em uma estrutura de tratamento de integração.

O pedido deverá permanecer identificado como uma operação de integração pendente até que seja possível realizar o tratamento correspondente.

Essa condição de integração não deverá ser confundida com os estados operacionais da tabela pedidos.

A confirmação definitiva do pedido interno deverá respeitar as restrições de integridade dos itens.

O mecanismo de tratamento deverá permitir a identificação da ocorrência pelo administrador.

Os prazos de confirmação e as responsabilidades operacionais exigidas pelas plataformas deverão ser considerados durante a implementação.

##### Preservação dos valores externos

Os preços, descontos e demais valores comerciais recebidos das plataformas deverão ser preservados conforme as informações válidas disponibilizadas pelas respectivas integrações.

Os preços atuais do cardápio próprio não deverão substituir automaticamente os preços recebidos de um pedido externo.

As promoções próprias do Lelé Conecta não deverão ser aplicadas automaticamente aos pedidos externos.

A composição dos valores deverá respeitar a semântica financeira definida para os dados internos.

Quando houver divergências entre os valores recebidos e as fórmulas internas, a integração deverá realizar o tratamento correspondente antes da confirmação definitiva do pedido.

Não deverão ser realizados ajustes financeiros arbitrários apenas para eliminar divergências.

##### Tratamento das notificações externas

A integração deverá considerar a possibilidade de:

- Notificações repetidas.
- Notificações recebidas fora de ordem.
- Falhas temporárias de comunicação.
- Pedidos com produtos sem correspondência.
- Divergências de valores.
- Alterações de status realizadas pelas plataformas.
- Cancelamentos externos.
- Necessidade de recuperação de informações após falhas.

As notificações deverão ser autenticadas conforme os mecanismos disponibilizados pelas plataformas.

Os dados recebidos não deverão ser considerados confiáveis sem a validação correspondente.

A atualização de pedidos existentes deverá respeitar as regras de transição de status e a preservação do histórico.

##### Estruturas complementares de integração

A necessidade de tabelas específicas para associação de produtos, recebimento de eventos, armazenamento temporário de solicitações e tratamento de falhas deverá ser avaliada durante a implementação das integrações.

Essas estruturas deverão ser definidas com base nos dados efetivamente disponibilizados pelas plataformas.

A criação de estruturas complementares deverá ser documentada e versionada.

Nenhuma nova tabela de integração será considerada parte da modelagem inicial sem aprovação específica.

#### 7.7.5. Responsabilidades de implementação

| Camada | Responsabilidade |
|---|---|
| PostgreSQL | Integridade referencial, unicidade, restrições locais e persistência transacional |
| Back-end | Idempotência, validação comercial, cálculo financeiro, concorrência e autorização |
| Sistema da Loja | Cadastro manual, gerenciamento dos pedidos e confirmação das alterações |
| Web Site App | Envio dos pedidos, apresentação dos valores e acompanhamento autorizado |
| Integrações externas | Recebimento, validação e associação das informações das plataformas |

As regras comerciais deverão permanecer centralizadas no Back-end.

As aplicações Front-end não deverão possuir mecanismos independentes de cálculo definitivo dos pedidos.

#### 7.7.6. Testes previstos

A implementação das complementações deverá contemplar, entre outros, os seguintes cenários:

##### Idempotência

- Criação de pedido com uma chave inédita.
- Repetição de solicitação com a mesma chave e o mesmo hash.
- Reutilização da mesma chave com dados diferentes.
- Solicitações simultâneas com a mesma chave.
- Falha de comunicação após a confirmação do pedido.
- Tentativa de acesso indevido a um pedido por meio da chave de idempotência.
- Tentativa de persistência de chave sem hash correspondente.

##### Preservação dos preços

- Alteração do preço de um produto após a confirmação do pedido.
- Aumento da quantidade de um item existente.
- Inclusão de um novo produto.
- Remoção de um produto participante de promoção.
- Alteração das condições promocionais após a confirmação.
- Tentativa de alteração comercial de um pedido concluído.
- Preservação dos valores históricos e dos registros de alteração.

##### Integridade financeira

- Cálculo dos valores individuais dos itens.
- Correspondência entre subtotal e soma dos itens.
- Prevenção de descontos duplicados.
- Tentativa de desconto superior ao preço unitário.
- Tentativa de criação de pedido sem itens.
- Falha durante a persistência dos itens.
- Alterações simultâneas de um mesmo pedido.
- Alteração de pedido com pagamentos confirmados.
- Publicação de eventos somente após confirmação da transação.

##### Integrações externas

- Recebimento de pedido com produtos associados.
- Recebimento repetido do mesmo pedido externo.
- Recebimento de produto sem associação interna.
- Divergência entre valores externos e internos.
- Recebimento de notificações fora de ordem.
- Recuperação de falhas temporárias de integração.
- Preservação dos valores comerciais externos.

Os testes deverão ser distribuídos entre os scripts de validação do banco de dados, os testes de integração do Back-end e os testes específicos das plataformas externas.

#### 7.7.7. Impacto na modelagem

As complementações acrescentam dois atributos, sem alterar tabelas ou chaves.

| Elemento | Quantidade atual |
|---|---:|
| Tabelas de negócio | 4 |
| Atributos | 54 |
| Chaves primárias | 4 |
| Chaves estrangeiras | 10 |

As restrições complementares de idempotência e integridade financeira deverão ser consideradas durante a elaboração das migrações iniciais.

A estratégia foi aprovada: contexto_promocional e elegivel_promocao_marmita, conforme seção 11.

As estruturas complementares de integração externa deverão ser avaliadas durante a implementação das respectivas plataformas.

As definições desta seção deverão ser consideradas durante a elaboração dos scripts SQL, a implementação do Back-end e os testes de integridade comercial.

## 8. Entregas e horários

Este módulo é responsável pela organização das entregas realizadas pelo restaurante Lelé da Cuca, pelo gerenciamento dos horários disponíveis, pelo controle da capacidade operacional e pela configuração das taxas de entrega.

A estrutura também permitirá distinguir as entregas realizadas pelo próprio restaurante das entregas realizadas pelas plataformas externas.

As tabelas horarios_entrega, taxas_entrega e excecoes_horarios_entrega serão implementadas na migração V006__horarios_taxas_entrega.sql.

A tabela entregas será implementada na migração V008__entregas.sql, após a criação da tabela pedidos.

### 8.1. TB-15 — horarios_entrega

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | horarios_entrega |
| Identificação | TB-15 |
| Módulo | Entregas e horários |
| Migração | V006 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 8 |

#### Descrição

Armazena os horários disponibilizados pelo restaurante para a realização de entregas próprias.

Cada horário possuirá uma capacidade máxima padrão, um período operacional e uma situação de ativação.

A estrutura permitirá controlar a distribuição dos pedidos ao longo dos períodos de almoço e jantar, evitando que a quantidade de entregas ultrapasse a capacidade operacional do restaurante.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do horário de entrega |
| codigo | VARCHAR(20) | Sim | — | NN, UQ | Código de identificação do horário |
| horario | TIME | Sim | — | NN, UQ COMPOSTA | Horário previsto para entrega |
| periodo | VARCHAR(30) | Sim | — | NN, CK, UQ COMPOSTA | Período operacional do horário |
| capacidade_maxima | INTEGER | Sim | 5 | NN, CK | Quantidade máxima padrão de pedidos |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se o horário está habilitado |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação do horário |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos

| Atributo | Valor | Descrição |
|---|---|---|
| periodo | ALMOCO | Horário destinado às entregas do almoço |
| periodo | JANTAR | Horário destinado às entregas do jantar |

#### Configuração inicial — Almoço

| Código | Horário | Período | Capacidade máxima |
|---|---|---|---:|
| HOR-001 | 11:30 | ALMOCO | 5 |
| HOR-002 | 12:00 | ALMOCO | 5 |
| HOR-003 | 12:30 | ALMOCO | 5 |
| HOR-004 | 13:00 | ALMOCO | 5 |
| HOR-005 | 13:30 | ALMOCO | 5 |

Capacidade máxima padrão por período de almoço: 25 pedidos.

#### Configuração inicial — Jantar

| Código | Horário | Período | Capacidade máxima |
|---|---|---|---:|
| HOR-006 | 19:30 | JANTAR | 5 |
| HOR-007 | 20:00 | JANTAR | 5 |
| HOR-008 | 20:30 | JANTAR | 5 |
| HOR-009 | 21:00 | JANTAR | 5 |
| HOR-010 | 21:30 | JANTAR | 5 |

Capacidade máxima padrão por período de jantar: 25 pedidos.

Os registros iniciais serão inseridos na migração V015__dados_iniciais.sql.

#### Restrições e regras complementares

##### Identificação dos horários

- Todo horário deverá possuir um identificador único.
- O código deverá ser obrigatório, único e não poderá ser vazio.
- O horário deverá possuir um período operacional válido.
- A combinação entre periodo e horario deverá ser única.
- Não deverão existir horários duplicados dentro do mesmo período.
- A capacidade máxima padrão deverá ser maior que zero.
- A desativação será utilizada para interromper a disponibilização regular de um horário.
- Horários relacionados a pedidos históricos não deverão ser excluídos fisicamente.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Capacidade operacional

- A capacidade inicial será de cinco pedidos por horário.
- A capacidade será calculada individualmente por data e horário.
- A capacidade padrão poderá ser alterada administrativamente.
- Alterações excepcionais poderão ser configuradas para datas específicas.
- A capacidade de um horário não deverá ser interpretada como quantidade máxima de produtos.
- Um pedido de entrega própria ocupará uma vaga, independentemente da quantidade de itens.
- A capacidade representa um limite operacional de pedidos e não uma garantia absoluta de tempo de deslocamento.
- Pedidos já confirmados deverão ser preservados quando a capacidade for reduzida.
- A redução da capacidade abaixo da ocupação existente deverá impedir novas reservas, sem cancelar automaticamente os pedidos confirmados.

##### Compartilhamento entre canais

| Canal de venda | Utiliza a capacidade própria |
|---|---|
| Sistema da Loja | Sim, nas entregas próprias |
| Web Site App | Sim, nas entregas próprias |
| iFood | Não |
| 99Food | Não |

Os pedidos de entrega própria registrados pelo Sistema da Loja e pelo Web Site App utilizarão a mesma capacidade disponível.

Não haverá uma quantidade de vagas independente para cada canal próprio.

Nenhum dos canais próprios possuirá prioridade automática sobre o outro.

##### Tipos de atendimento

- Somente pedidos de entrega própria deverão reservar vagas.
- Pedidos de consumo no local não deverão ocupar vagas.
- Pedidos de retirada não deverão ocupar vagas.
- Pedidos entregues pelas plataformas externas não deverão ocupar vagas.
- A reserva deverá estar associada ao horário e à data de entrega registrados na tabela pedidos.

##### Cálculo das vagas disponíveis

A quantidade de vagas disponíveis não será armazenada diretamente na tabela horarios_entrega.

O cálculo será realizado dinamicamente pelo Back-end, considerando:

- A capacidade padrão do horário.
- A existência de uma exceção ativa para a data.
- A quantidade de pedidos que ocupam a capacidade.
- A situação operacional dos pedidos.
- As regras de liberação de vagas.
- A validade do horário para novas reservas.

Fórmula conceitual:

vagas_disponiveis = max(0, capacidade_efetiva - vagas_ocupadas)

A capacidade efetiva corresponderá à capacidade excepcional quando existir uma exceção ativa aplicável.

Na ausência de exceção ativa, será utilizada a capacidade padrão.

A disponibilidade efetiva também dependerá dos horários de funcionamento e das demais condições operacionais.

##### Reserva de horários

- A seleção de um horário no carrinho não deverá representar uma reserva definitiva.
- A disponibilidade deverá ser consultada durante a montagem do pedido.
- O horário deverá ser revalidado antes da confirmação.
- A reserva deverá ocorrer na mesma transação de criação do pedido.
- O pedido somente deverá ser confirmado quando todas as validações necessárias forem atendidas.
- A criação do pedido e a ocupação da vaga deverão permanecer consistentes.
- Caso a transação seja revertida, a reserva não deverá ser contabilizada como confirmada.
- Caso a capacidade tenha sido preenchida antes da confirmação, o cliente deverá selecionar outro horário disponível.

##### Controle de concorrência

A criação simultânea de pedidos deverá utilizar mecanismos transacionais para impedir que a capacidade máxima seja ultrapassada.

O Back-end deverá bloquear o registro correspondente ao horário utilizando um mecanismo equivalente a SELECT FOR UPDATE.

Após a obtenção do bloqueio, deverá consultar novamente a capacidade efetiva e a quantidade de vagas ocupadas.

A criação do pedido deverá ocorrer somente quando houver capacidade disponível.

Todas as operações que alterarem a ocupação ou a capacidade deverão utilizar um protocolo de bloqueio consistente.

Esse controle deverá abranger:

- Criação de pedidos.
- Cancelamentos que liberem vagas.
- Alterações de horários.
- Alterações de capacidade.
- Configuração de exceções.

Quando uma operação envolver dois horários, os bloqueios deverão seguir uma ordem consistente para reduzir o risco de deadlocks.

##### Antecedência mínima

A antecedência mínima inicial será de 30 minutos.

O valor será armazenado no atributo antecedencia_minima_entrega_minutos da tabela configuracoes_loja.

O horário somente poderá ser reservado quando a antecedência disponível for igual ou superior ao limite configurado.

Exemplo:

horario_limite = horario_entrega - antecedencia_minima

Para uma entrega às 11:30, considerando antecedência mínima de 30 minutos, o horário limite será 11:00.

O pedido poderá utilizar esse horário até o limite estabelecido, desde que todas as demais condições sejam atendidas.

A validação deverá utilizar a data e o horário oficiais do servidor, considerando o fuso horário operacional da loja.

##### Datas de entrega

- A configuração inicial permitirá pedidos de entrega para o mesmo dia.
- Não será permitido reservar horários de datas anteriores.
- Não será permitido selecionar horários já encerrados.
- A modelagem inicial não disponibilizará agendamento de entregas para dias futuros.
- O horário deverá corresponder ao período de atendimento do pedido.
- A disponibilidade deverá respeitar os horários de funcionamento da data.
- A disponibilidade deverá respeitar as exceções de funcionamento.

##### Liberação de vagas

- Pedidos confirmados ocuparão uma vaga no horário reservado.
- Pedidos concluídos continuarão contabilizados na capacidade utilizada.
- Cancelamentos poderão liberar vagas quando a capacidade ainda não tiver sido utilizada e o horário permanecer válido.
- Pedidos cancelados após a utilização da capacidade não deverão liberar automaticamente a vaga.
- Ocorrências de entrega não realizada não deverão liberar automaticamente a capacidade utilizada.
- A alteração autorizada de horário deverá tratar a reserva anterior e a nova reserva na mesma transação.
- A liberação deverá respeitar as informações operacionais e o histórico do pedido.
- O cálculo não deverá considerar simplesmente todos os pedidos cancelados como vagas liberadas.

##### Horários de funcionamento

Os horários de entrega deverão ser avaliados em conjunto com:

- configuracoes_loja;
- horarios_funcionamento;
- excecoes_funcionamento;
- excecoes_horarios_entrega.

Um horário ativo não representará necessariamente um horário disponível para novas reservas.

A disponibilidade dependerá também da abertura da loja, da autorização para entregas, do período operacional, da antecedência mínima e da capacidade efetiva.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | 1:0..N |
| excecoes_horarios_entrega | 1:0..N |

Um horário poderá estar associado a vários pedidos em diferentes datas.

Um horário também poderá possuir várias exceções de capacidade, desde que correspondam a datas distintas.

### 8.2. TB-16 — entregas

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | entregas |
| Identificação | TB-16 |
| Módulo | Entregas e horários |
| Migração | V008 |
| Chave primária | id |
| Chaves estrangeiras | pedido_id, endereco_id |
| Quantidade de atributos | 20 |

#### Descrição

Armazena as informações específicas das entregas relacionadas aos pedidos.

A tabela permitirá registrar o destinatário, os dados de contato, o endereço utilizado, a distância calculada e os instantes operacionais da entrega.

Também permitirá distinguir as entregas realizadas pelo próprio restaurante das entregas realizadas pelas plataformas externas.

As informações do endereço serão preservadas independentemente de alterações posteriores nos endereços cadastrados pelos clientes.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da entrega |
| pedido_id | BIGINT | Sim | — | FK, NN, UQ | Pedido relacionado à entrega |
| endereco_id | BIGINT | Não | — | FK | Endereço cadastrado utilizado como referência |
| tipo_entrega | VARCHAR(30) | Sim | — | NN, CK | Classificação da responsabilidade pela entrega |
| nome_destinatario | VARCHAR(150) | Sim | — | NN | Nome da pessoa responsável pelo recebimento |
| telefone_destinatario | VARCHAR(20) | Não | — | — | Telefone de contato do destinatário |
| cep | VARCHAR(8) | Não | — | CK | Código de endereçamento postal |
| logradouro | VARCHAR(150) | Não | — | — | Rua, avenida ou outro logradouro |
| numero | VARCHAR(20) | Não | — | — | Número do endereço |
| complemento | VARCHAR(150) | Não | — | — | Informações complementares do endereço |
| bairro | VARCHAR(100) | Não | — | — | Bairro do endereço de entrega |
| cidade | VARCHAR(100) | Não | — | — | Município do endereço de entrega |
| estado | CHAR(2) | Não | — | CK | Unidade federativa do endereço |
| referencia | VARCHAR(255) | Não | — | — | Ponto de referência para localização |
| observacoes | TEXT | Não | — | — | Orientações complementares da entrega |
| distancia_km | NUMERIC(8,3) | Não | — | CK | Distância calculada para a entrega |
| saiu_para_entrega_em | TIMESTAMPTZ | Não | — | — | Instante de encaminhamento para entrega |
| entregue_em | TIMESTAMPTZ | Não | — | — | Instante de conclusão da entrega |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação do registro |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos

| Atributo | Valor | Descrição |
|---|---|---|
| tipo_entrega | PROPRIA | Entrega realizada sob responsabilidade do restaurante |
| tipo_entrega | PLATAFORMA | Entrega realizada sob responsabilidade da plataforma externa |

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| pedido_id | pedidos(id) | RESTRICT | RESTRICT |
| endereco_id | enderecos(id) | SET NULL | RESTRICT |

#### Restrições e regras complementares

##### Associação com o pedido

- Toda entrega deverá estar associada a um pedido existente.
- Cada pedido poderá possuir no máximo um registro de entrega.
- O atributo pedido_id deverá possuir uma restrição de unicidade.
- Somente pedidos com tipo_atendimento igual a ENTREGA poderão possuir registros nesta tabela.
- Pedidos de consumo no local não deverão possuir registros de entrega.
- Pedidos de retirada não deverão possuir registros de entrega.
- A existência do registro de entrega deverá ser garantida durante a criação transacional dos pedidos de entrega.
- O tipo de entrega deverá ser compatível com o canal de venda.

##### Responsabilidade pela entrega

| Canal | Tipo de entrega previsto |
|---|---|
| Sistema da Loja | PROPRIA |
| Web Site App | PROPRIA |
| iFood | PLATAFORMA |
| 99Food | PLATAFORMA |

A classificação representa a configuração operacional inicial do restaurante.

As entregas externas serão realizadas sob responsabilidade das respectivas plataformas.

##### Identificação do destinatário

- O nome do destinatário será obrigatório.
- O nome não poderá ser vazio.
- O destinatário poderá ser diferente do cliente responsável pelo pedido.
- O telefone será obrigatório nas entregas próprias.
- Os dados deverão ser validados pelo Back-end.
- Pedidos externos poderão possuir informações limitadas conforme os dados disponibilizados pela plataforma.

##### Endereço de entrega

As entregas próprias deverão possuir as informações essenciais necessárias para a localização do destinatário.

| Informação | Entrega própria |
|---|---|
| Nome do destinatário | Obrigatório |
| Telefone | Obrigatório |
| CEP | Opcional |
| Logradouro | Obrigatório |
| Número | Obrigatório |
| Complemento | Opcional |
| Bairro | Obrigatório |
| Cidade | Obrigatório |
| Estado | Obrigatório |
| Referência | Opcional |
| Observações | Opcional |

Os atributos de endereço poderão aceitar valores nulos na estrutura geral para permitir o armazenamento de entregas externas com informações limitadas.

A obrigatoriedade condicional das informações será validada conforme o tipo de entrega.

##### Formatação do endereço

- O CEP deverá possuir oito dígitos quando informado.
- O CEP deverá ser armazenado sem hífen.
- O número será armazenado como texto.
- O número poderá representar valores como S/N.
- O estado deverá utilizar uma sigla válida de unidade federativa.
- As informações obrigatórias não poderão ser vazias.
- O complemento poderá conter informações como apartamento, bloco ou outras orientações necessárias.
- O ponto de referência deverá auxiliar na localização do destinatário.

##### Associação com endereços cadastrados

- A associação com a tabela enderecos será opcional.
- Clientes sem conta poderão realizar pedidos de entrega.
- Pedidos manuais poderão utilizar endereços informados diretamente.
- Clientes autenticados poderão utilizar endereços previamente cadastrados.
- O Back-end deverá verificar se o endereço selecionado pertence ao cliente autorizado.
- Os dados do endereço deverão ser copiados para a tabela entregas no momento da confirmação.
- A associação com endereco_id não deverá substituir o armazenamento das informações históricas.

##### Preservação do endereço histórico

A tabela entregas deverá preservar uma representação das informações utilizadas na operação comercial.

Essa representação será independente do cadastro atual de endereços do cliente.

- Alterações posteriores na tabela enderecos não deverão modificar automaticamente entregas existentes.
- A exclusão autorizada de um endereço cadastrado não deverá excluir a entrega.
- Quando um endereço cadastrado for excluído, endereco_id poderá tornar-se nulo.
- As informações históricas necessárias deverão permanecer preservadas, respeitando as regras de retenção e proteção de dados.
- Alterações autorizadas no endereço de uma entrega deverão ser registradas no histórico do pedido.

##### Cálculo da distância

- A distância deverá ser calculada a partir do endereço operacional do restaurante até o endereço de entrega.
- A distância deverá considerar o percurso real de uma rota viária adequada.
- A distância em linha reta não deverá ser utilizada como referência definitiva para cobrança.
- O cálculo deverá ser realizado ou validado pelo Back-end.
- O valor informado pelo Front-end não deverá ser aceito como referência definitiva.
- A distância deverá ser armazenada em quilômetros.
- O atributo distancia_km utilizará NUMERIC(8,3).
- A distância não poderá ser negativa.
- Entregas próprias deverão possuir uma distância validada antes da confirmação.
- Entregas externas poderão possuir distancia_km nulo.
- O serviço responsável pelo cálculo de rotas será definido durante a implementação.
- Caso não seja possível validar a distância, a entrega própria não deverá ser confirmada automaticamente.

##### Área de atendimento

A configuração inicial da área de entrega própria será:

| Propriedade | Definição |
|---|---|
| Distância de entrega gratuita | Até 4,000 km |
| Distância máxima de entrega | 7,500 km |
| Distâncias superiores a 4,000 km | Taxas progressivas |
| Distâncias superiores a 7,500 km | Entrega própria indisponível |

Os limites serão armazenados na tabela configuracoes_loja.

A área de atendimento deverá ser validada antes da confirmação do pedido.

As regras de distância do restaurante não deverão ser aplicadas automaticamente às entregas realizadas pelas plataformas externas.

##### Taxa de entrega

- A taxa será calculada com base na distância validada.
- A taxa deverá respeitar as configurações comerciais vigentes.
- O valor efetivamente aplicado será armazenado no atributo taxa_entrega da tabela pedidos.
- A tabela entregas não deverá possuir um atributo adicional para duplicar o valor da taxa.
- A distância utilizada no cálculo será preservada em distancia_km.
- Alterações posteriores nas faixas de cobrança não deverão modificar automaticamente os pedidos existentes.
- Alterações autorizadas no endereço poderão exigir um novo cálculo da taxa.

##### Alterações no endereço

- Alterações deverão respeitar os status permitidos do pedido.
- O novo endereço deverá ser validado.
- A distância deverá ser recalculada.
- A área de atendimento deverá ser revalidada.
- A taxa de entrega deverá ser recalculada quando aplicável.
- O horário reservado deverá permanecer operacionalmente válido.
- Diferenças financeiras deverão ser tratadas pelo módulo de pagamentos.
- A alteração deverá possuir justificativa.
- A alteração deverá ser registrada na tabela historico_alteracoes_pedido.
- As atualizações deverão ocorrer de forma transacional.

##### Saída para entrega

- O encaminhamento para entrega deverá atualizar o status operacional do pedido.
- O instante de saída deverá ser registrado em saiu_para_entrega_em.
- A alteração deverá gerar um registro na tabela historico_status_pedido.
- A atualização do pedido e da entrega deverá ocorrer na mesma transação.
- Somente pedidos de entrega poderão utilizar o status SAIU_PARA_ENTREGA.

##### Conclusão da entrega

- A conclusão deverá atualizar o status do pedido para CONCLUIDO.
- O instante da entrega deverá ser registrado em entregue_em.
- O instante de conclusão deverá ser registrado em finalizado_em na tabela pedidos.
- Quando os instantes de saída e conclusão estiverem informados, a conclusão não poderá ser anterior à saída.
- A conclusão deverá gerar um registro no histórico de status.
- A conclusão operacional não deverá confirmar automaticamente pagamentos pendentes.

##### Entrega não realizada

- Uma tentativa de entrega sem conclusão deverá atualizar o pedido para ENTREGA_NAO_REALIZADA.
- A ocorrência deverá possuir uma justificativa registrada no histórico.
- O atributo entregue_em deverá permanecer nulo enquanto a entrega não for concluída.
- A ocorrência não deverá gerar automaticamente uma nova vaga.
- A ocorrência não deverá gerar automaticamente um estorno financeiro.
- Uma nova tentativa poderá ser realizada mediante autorização.
- O pedido poderá ser cancelado mediante autorização e justificativa.
- As tentativas deverão permanecer rastreáveis por meio do histórico de status.
- A modelagem inicial manterá um único registro de entrega por pedido.

##### Acompanhamento

- O acompanhamento será baseado inicialmente nos status operacionais.
- O Sistema da Loja poderá consultar os dados necessários para a operação.
- O Web Site App poderá disponibilizar informações autorizadas ao cliente.
- Não será disponibilizado rastreamento geográfico em tempo real na modelagem inicial.
- As informações pessoais não deverão ser disponibilizadas por meio de consultas públicas sem autorização.

##### Segurança e preservação

- Os registros de entrega deverão permanecer associados aos pedidos históricos.
- As informações pessoais deverão ser limitadas às necessidades operacionais.
- O acesso aos endereços deverá respeitar as permissões estabelecidas.
- Não deverão ser armazenadas senhas ou informações financeiras sensíveis.
- Os prazos de retenção deverão respeitar os requisitos aplicáveis da LGPD.
- As alterações deverão atualizar automaticamente o atributo atualizado_em.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | 1:1 |
| enderecos | N:0..1 |

Cada registro de entrega deverá pertencer a exatamente um pedido.

Um pedido poderá possuir nenhum ou um registro de entrega, dependendo do seu tipo de atendimento.

### 8.3. TB-17 — taxas_entrega

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | taxas_entrega |
| Identificação | TB-17 |
| Módulo | Entregas e horários |
| Migração | V006 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 7 |

#### Descrição

Armazena as faixas de distância utilizadas para determinar os valores das taxas de entrega própria.

A estrutura permitirá configurar valores progressivos conforme a distância percorrida, respeitando os limites de entrega gratuita e distância máxima estabelecidos pelo restaurante.

As taxas poderão ser administradas pelo Sistema da Loja sem exigir alterações diretas no código da aplicação.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da faixa de cobrança |
| distancia_minima_km | NUMERIC(6,3) | Sim | — | NN, CK | Limite inferior da faixa |
| distancia_maxima_km | NUMERIC(6,3) | Sim | — | NN, CK | Limite superior da faixa |
| valor_taxa | NUMERIC(10,2) | Sim | — | NN, CK | Valor aplicado à faixa de distância |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se a faixa está habilitada |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da faixa |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Configuração comercial inicial

| Propriedade | Definição |
|---|---|
| Entrega gratuita | Até 4,000 km |
| Início da cobrança progressiva | Acima de 4,000 km |
| Distância máxima | 7,500 km |
| Valores das taxas | A definir pelo restaurante |

Os valores oficiais das taxas progressivas ainda deverão ser definidos.

Não deverão ser inseridos valores fictícios como configurações comerciais oficiais na migração de dados iniciais.

#### Restrições e regras complementares

##### Configuração das faixas

- Toda faixa deverá possuir um limite inferior.
- Toda faixa deverá possuir um limite superior.
- As distâncias não poderão ser negativas.
- O limite superior deverá ser maior que o limite inferior.
- O valor da taxa não poderá ser negativo.
- As distâncias serão armazenadas com precisão de três casas decimais.
- Os valores monetários utilizarão NUMERIC(10,2).
- As faixas deverão respeitar os limites configurados na tabela configuracoes_loja.
- As alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Interpretação dos limites

As faixas de distância utilizarão limite inferior exclusivo e limite superior inclusivo.

Uma distância pertencerá à faixa quando:

distancia > distancia_minima_km

e

distancia <= distancia_maxima_km

A utilização dessa convenção evitará que uma distância localizada exatamente na divisão entre duas faixas seja cobrada duas vezes.

Exemplo conceitual:

| Faixa | Intervalo |
|---|---|
| Faixa A | (4,000; 5,000] |
| Faixa B | (5,000; 6,000] |
| Faixa C | (6,000; 7,000] |
| Faixa D | (7,000; 7,500] |

Uma distância de exatamente 5,000 km pertencerá à Faixa A.

Uma distância de 5,001 km pertencerá à Faixa B.

As faixas apresentadas são exemplos de organização e não representam uma configuração comercial definitiva.

##### Entrega gratuita

- Distâncias iguais ou inferiores ao limite de entrega gratuita não deverão gerar cobrança de taxa.
- O limite inicial será de 4,000 km.
- O limite será obtido na tabela configuracoes_loja.
- A entrega gratuita não eliminará as demais validações operacionais.
- A entrega gratuita continuará sujeita à capacidade e à disponibilidade dos horários.

##### Distância máxima

- O limite inicial será de 7,500 km.
- Distâncias iguais ao limite máximo poderão ser atendidas quando todas as condições forem válidas.
- Distâncias superiores ao limite máximo deverão impedir a confirmação da entrega própria.
- O limite máximo será obtido na tabela configuracoes_loja.
- As regras de distância não deverão ser aplicadas automaticamente aos pedidos entregues pelas plataformas externas.

##### Progressividade

- As taxas deverão ser organizadas de acordo com as distâncias.
- Uma faixa de distância superior não deverá possuir valor inferior ao de uma faixa anterior.
- Faixas consecutivas poderão possuir valores iguais quando autorizado pela configuração comercial.
- A progressividade deverá ser validada pelo Back-end.
- Alterações nas faixas deverão preservar a consistência da configuração comercial.

##### Sobreposição de faixas

Não deverão existir faixas ativas com intervalos de distância sobrepostos.

O PostgreSQL deverá utilizar uma restrição de exclusão baseada em intervalos numéricos para impedir sobreposições.

A restrição deverá considerar:

- O intervalo formado pelas distâncias mínima e máxima.
- O limite inferior exclusivo.
- O limite superior inclusivo.
- Somente os registros ativos.

A implementação utilizará uma estrutura equivalente a:

EXCLUDE USING gist (
    numrange(
        distancia_minima_km,
        distancia_maxima_km,
        '(]'
    ) WITH &&
)
WHERE (ativo = TRUE)

A restrição será implementada na migração V011__restricoes_complementares.sql.

O exemplo representa a estrutura conceitual da restrição e não deverá ser executado isoladamente nesta etapa.

##### Continuidade das faixas

- As faixas ativas deverão cobrir continuamente a área sujeita à cobrança.
- Não deverão existir intervalos sem configuração entre as faixas ativas de uma configuração comercial completa.
- A primeira faixa deverá iniciar no limite de entrega gratuita.
- A última faixa deverá terminar no limite máximo de entrega.
- A ausência de sobreposição será garantida por restrição do banco de dados.
- A continuidade das faixas deverá ser validada pelo Back-end.
- Alterações nas faixas e nos limites gerais deverão ser realizadas de forma consistente e transacional.

##### Ausência de configuração

- A inexistência de uma faixa aplicável não deverá resultar automaticamente em entrega gratuita.
- Distâncias dentro do limite gratuito poderão receber taxa igual a zero.
- Distâncias acima do limite gratuito deverão possuir uma faixa válida de cobrança.
- Caso não exista uma faixa válida, a confirmação da entrega própria deverá ser impedida.
- O Sistema da Loja deverá permitir identificar a ausência ou inconsistência da configuração.
- O cliente deverá receber uma informação adequada sobre a impossibilidade de confirmar a entrega.

##### Cálculo da taxa

O Back-end deverá realizar o cálculo considerando a seguinte sequência:

1. Validar o endereço de entrega.
2. Obter a distância da rota.
3. Consultar os limites gerais de entrega.
4. Verificar se a distância ultrapassa o limite máximo.
5. Verificar se a distância pertence à área de entrega gratuita.
6. Localizar a faixa ativa correspondente, quando necessária.
7. Obter o valor da taxa.
8. Incorporar a taxa ao cálculo do pedido.
9. Preservar a distância e o valor efetivamente aplicados.

O cálculo deverá utilizar valores decimais consistentes.

A política de conversão da distância fornecida pelo serviço de rotas deverá evitar diferenças entre a validação, a cobrança e a distância armazenada.

##### Preservação do histórico comercial

- O valor efetivamente aplicado será armazenado em pedidos.taxa_entrega.
- A distância utilizada será armazenada em entregas.distancia_km.
- Não haverá uma chave estrangeira direta entre taxas_entrega e pedidos.
- Não haverá uma chave estrangeira direta entre taxas_entrega e entregas.
- Alterações nas faixas não deverão modificar automaticamente os valores históricos.
- A desativação de uma faixa deverá impedir sua utilização em novos cálculos.
- Alterações autorizadas em pedidos existentes deverão respeitar as regras de recálculo.

##### Canais de aplicação

| Canal | Aplicação das taxas internas |
|---|---|
| Sistema da Loja | Sim, nas entregas próprias |
| Web Site App | Sim, nas entregas próprias |
| iFood | Não |
| 99Food | Não |

As taxas de entrega das plataformas externas deverão respeitar as informações comerciais fornecidas pelas respectivas plataformas.

#### Relacionamentos

A tabela taxas_entrega não possuirá relacionamentos físicos por chaves estrangeiras na modelagem inicial.

Sua utilização ocorrerá por meio das regras comerciais executadas pelo Back-end.

### 8.4. TB-18 — excecoes_horarios_entrega

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | excecoes_horarios_entrega |
| Identificação | TB-18 |
| Módulo | Entregas e horários |
| Migração | V006 |
| Chave primária | id |
| Chaves estrangeiras | horario_entrega_id |
| Quantidade de atributos | 8 |

#### Descrição

Armazena configurações excepcionais de capacidade dos horários de entrega em datas específicas.

A estrutura permitirá reduzir, aumentar ou bloquear temporariamente a capacidade de um horário sem modificar sua configuração padrão.

As exceções poderão ser utilizadas em situações como alterações na disponibilidade de entregadores, limitações operacionais ou aumento excepcional da capacidade de atendimento.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da exceção |
| horario_entrega_id | BIGINT | Sim | — | FK, NN, UQ COMPOSTA | Horário relacionado à exceção |
| data | DATE | Sim | — | NN, UQ COMPOSTA | Data de aplicação da exceção |
| capacidade_maxima | INTEGER | Sim | — | NN, CK | Capacidade excepcional do horário |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se a exceção está habilitada |
| motivo | VARCHAR(255) | Sim | — | NN | Justificativa da configuração excepcional |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação da exceção |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| horario_entrega_id | horarios_entrega(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação da exceção

- Toda exceção deverá possuir um identificador único.
- Toda exceção deverá estar associada a um horário existente.
- A data será obrigatória.
- A capacidade excepcional será obrigatória.
- A justificativa será obrigatória e não poderá ser vazia.
- A combinação entre horario_entrega_id e data deverá ser única.
- Não deverá existir mais de um registro de exceção para o mesmo horário e data.
- Uma configuração anteriormente desativada poderá ser atualizada e reativada.
- As alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Capacidade excepcional

- A capacidade excepcional poderá ser igual a zero.
- A capacidade excepcional não poderá ser negativa.
- Uma capacidade igual a zero deverá bloquear novas reservas para o horário na data correspondente.
- Uma capacidade positiva poderá reduzir ou aumentar a capacidade padrão.
- A capacidade excepcional não deverá modificar permanentemente a tabela horarios_entrega.
- A configuração deverá afetar somente a data e o horário associados à exceção.

##### Prioridade da configuração

Quando existir uma exceção ativa para determinado horário e data, a capacidade excepcional deverá substituir a capacidade padrão.

Quando não existir uma exceção ativa, deverá ser utilizada a capacidade padrão da tabela horarios_entrega.

Uma exceção de capacidade não deverá substituir as regras gerais de funcionamento da loja.

Uma exceção também não deverá reativar automaticamente um horário desativado.

##### Exemplos de configuração

| Capacidade padrão | Capacidade excepcional | Resultado |
|---:|---:|---|
| 5 | 3 | Redução temporária da capacidade |
| 5 | 8 | Aumento temporário da capacidade |
| 5 | 0 | Bloqueio de novas reservas |
| 5 | Exceção inativa | Utilização da capacidade padrão |

Os valores apresentados são exclusivamente demonstrativos.

##### Pedidos previamente confirmados

- A criação de uma exceção não deverá cancelar automaticamente pedidos existentes.
- A redução da capacidade deverá considerar a ocupação atual.
- Caso a ocupação seja superior à nova capacidade, novas reservas deverão ser bloqueadas.
- A quantidade de vagas disponíveis não deverá apresentar valores negativos.
- Os pedidos previamente confirmados deverão permanecer registrados.
- O Sistema da Loja deverá permitir identificar situações de ocupação superior à capacidade configurada.
- A resolução operacional dessas situações deverá ser realizada administrativamente.

##### Bloqueio de horário

Uma capacidade excepcional igual a zero deverá impedir novas reservas para o horário e a data relacionados.

O bloqueio não deverá excluir pedidos anteriormente confirmados.

O bloqueio também não deverá cancelar automaticamente as entregas existentes.

Caso seja necessário cancelar ou alterar pedidos confirmados, deverão ser utilizados os procedimentos operacionais correspondentes.

##### Controle de concorrência

- A criação de exceções deverá utilizar transações.
- A alteração da capacidade deverá respeitar o protocolo de bloqueio utilizado nas reservas.
- O Back-end deverá consultar a ocupação atual durante a alteração.
- Operações simultâneas não deverão produzir inconsistências entre capacidade e reservas.
- A ativação e a desativação de exceções deverão respeitar as mesmas regras de consistência.
- As consultas de disponibilidade deverão considerar imediatamente a configuração confirmada.

##### Datas de aplicação

- A exceção deverá afetar somente a data registrada.
- Uma exceção não deverá alterar a capacidade de outras datas.
- Configurações administrativas destinadas a novas reservas deverão considerar a data operacional.
- Exceções futuras poderão ser configuradas administrativamente, mesmo que os clientes não possam realizar pedidos antecipados para outros dias.
- Exceções históricas não deverão afetar a disponibilidade de datas atuais.
- Alterações retroativas não deverão modificar automaticamente pedidos históricos.

##### Preservação das configurações

- A desativação deverá interromper a aplicação da exceção.
- O registro poderá permanecer disponível para consultas administrativas.
- A capacidade padrão deverá voltar a ser considerada quando a exceção estiver inativa.
- A desativação não deverá modificar automaticamente pedidos existentes.
- A justificativa deverá permitir compreender a necessidade da alteração excepcional.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| horarios_entrega | N:1 |

Cada exceção deverá pertencer a um único horário.

Um horário poderá possuir várias exceções em datas distintas.

### 8.5. Configuração operacional das entregas

#### Período de almoço

| Propriedade | Definição |
|---|---|
| Dias de funcionamento | Segunda-feira a sexta-feira |
| Funcionamento | 11:30 às 14:00 |
| Recebimento de pedidos pelo Web Site App | 09:00 às 14:00 |
| Primeiro horário de entrega | 11:30 |
| Último horário de entrega | 13:30 |
| Quantidade de horários | 5 |
| Capacidade padrão por horário | 5 pedidos |
| Capacidade máxima padrão por período | 25 pedidos |
| Antecedência mínima inicial | 30 minutos |

#### Período de jantar

| Propriedade | Definição |
|---|---|
| Dias de funcionamento | Quarta-feira a sexta-feira |
| Funcionamento | 19:00 às 22:00 |
| Recebimento de pedidos pelo Web Site App | 18:30 às 22:00 |
| Primeiro horário de entrega | 19:30 |
| Último horário de entrega | 21:30 |
| Quantidade de horários | 5 |
| Capacidade padrão por horário | 5 pedidos |
| Capacidade máxima padrão por período | 25 pedidos |
| Antecedência mínima inicial | 30 minutos |

Os horários de funcionamento e recebimento serão armazenados na tabela horarios_funcionamento.

As configurações excepcionais de funcionamento serão armazenadas na tabela excecoes_funcionamento.

O encerramento da disponibilidade dos horários de entrega não deverá necessariamente encerrar o recebimento de pedidos de retirada ou consumo no local.

Cada modalidade deverá respeitar suas próprias condições operacionais.

#### Capacidade semanal teórica

| Período | Dias por semana | Capacidade diária do período | Capacidade semanal |
|---|---:|---:|---:|
| Almoço | 5 | 25 | 125 |
| Jantar | 3 | 25 | 75 |
| Total | — | — | 200 |

A capacidade semanal representa o limite teórico padrão de pedidos de entrega própria.

O valor não representa uma previsão de vendas ou garantia de atendimento.

Feriados, exceções de funcionamento, alterações de capacidade e outras limitações operacionais poderão modificar esse total.

### 8.6. Exemplos de disponibilidade

#### Exemplo 1 — Capacidade compartilhada

Horário selecionado: 12:00.

Capacidade padrão: 5 pedidos.

| Canal | Pedidos de entrega própria |
|---|---:|
| Sistema da Loja | 2 |
| Web Site App | 2 |
| Total ocupado | 4 |

Vagas disponíveis: 1.

Os pedidos dos dois canais utilizarão a mesma capacidade.

#### Exemplo 2 — Horário lotado

| Informação | Quantidade |
|---|---:|
| Capacidade efetiva | 5 |
| Vagas ocupadas | 5 |
| Vagas disponíveis | 0 |

Resultado: novas reservas deverão ser impedidas.

#### Exemplo 3 — Pedidos externos

| Canal | Quantidade de entregas |
|---|---:|
| Sistema da Loja | 2 |
| Web Site App | 1 |
| iFood | 3 |
| 99Food | 2 |

Capacidade própria: 5 pedidos.

Vagas próprias ocupadas: 3.

Vagas próprias disponíveis: 2.

Os pedidos externos não serão contabilizados na capacidade própria.

#### Exemplo 4 — Redução excepcional

| Informação | Quantidade |
|---|---:|
| Capacidade padrão | 5 |
| Capacidade excepcional | 3 |
| Vagas ocupadas | 2 |
| Vagas disponíveis | 1 |

Resultado: será permitida somente mais uma reserva.

#### Exemplo 5 — Ocupação superior à capacidade excepcional

| Informação | Quantidade |
|---|---:|
| Capacidade padrão | 5 |
| Capacidade excepcional | 2 |
| Vagas ocupadas anteriormente | 4 |
| Vagas disponíveis | 0 |

Resultado: novas reservas serão bloqueadas.

Os quatro pedidos anteriormente confirmados deverão ser preservados.

#### Exemplo 6 — Cancelamento com liberação válida

| Informação | Quantidade |
|---|---:|
| Capacidade efetiva | 5 |
| Vagas ocupadas inicialmente | 5 |
| Cancelamentos com liberação válida | 1 |
| Vagas ocupadas após o cancelamento | 4 |
| Vagas disponíveis | 1 |

O exemplo considera que a capacidade ainda não foi utilizada e que o horário permanece válido para novas reservas.

### 8.7. Exemplos de antecedência mínima

Os exemplos consideram a antecedência inicial de 30 minutos.

| Horário atual | Horário desejado | Antecedência | Resultado |
|---|---|---:|---|
| 10:45 | 11:30 | 45 minutos | Permitido |
| 11:00 | 11:30 | 30 minutos | Permitido |
| 11:01 | 11:30 | 29 minutos | Bloqueado |
| 11:30 | 12:00 | 30 minutos | Permitido |
| 19:00 | 19:30 | 30 minutos | Permitido |
| 19:10 | 19:30 | 20 minutos | Bloqueado |

Os resultados consideram somente a validação da antecedência.

A confirmação também dependerá da capacidade, do funcionamento, da disponibilidade dos produtos e das demais regras comerciais.

### 8.8. Exemplos de aplicação das taxas

Os exemplos desta seção utilizam valores fictícios exclusivamente para demonstrar o funcionamento das faixas progressivas.

Os valores não representam as taxas oficiais do restaurante.

#### Faixas demonstrativas

| Distância mínima exclusiva | Distância máxima inclusiva | Taxa ilustrativa |
|---:|---:|---:|
| 4,000 km | 5,000 km | R$ 3,00 |
| 5,000 km | 6,000 km | R$ 5,00 |
| 6,000 km | 7,000 km | R$ 7,00 |
| 7,000 km | 7,500 km | R$ 9,00 |

#### Resultados demonstrativos

| Distância | Resultado |
|---:|---|
| 2,500 km | Entrega gratuita |
| 4,000 km | Entrega gratuita |
| 4,001 km | R$ 3,00 |
| 5,000 km | R$ 3,00 |
| 5,001 km | R$ 5,00 |
| 6,500 km | R$ 7,00 |
| 7,500 km | R$ 9,00 |
| 7,501 km | Entrega própria indisponível |

Os valores das faixas deverão ser substituídos pelas configurações comerciais oficialmente aprovadas antes da disponibilização da cobrança.

### 8.9. Resumo do módulo

| Identificação | Tabela | Atributos | Chaves estrangeiras |
|---|---|---:|---:|
| TB-15 | horarios_entrega | 8 | 0 |
| TB-16 | entregas | 20 | 2 |
| TB-17 | taxas_entrega | 7 | 0 |
| TB-18 | excecoes_horarios_entrega | 8 | 1 |
| Total | 4 tabelas | 43 | 3 |

A tabela horarios_entrega deverá ser criada antes das tabelas pedidos e excecoes_horarios_entrega.

A tabela taxas_entrega não possui dependências físicas de outras tabelas.

A tabela entregas dependerá das tabelas pedidos e enderecos.

A capacidade disponível será calculada dinamicamente pelo Back-end.

As taxas efetivamente aplicadas serão preservadas na tabela pedidos.

As distâncias utilizadas serão preservadas na tabela entregas.

As configurações gerais e os horários de funcionamento serão documentados posteriormente no módulo de administração da loja.

Os valores oficiais das taxas progressivas e o serviço de cálculo de rotas ainda deverão ser definidos.

As restrições complementares, os índices e os triggers serão implementados nas migrações correspondentes.

A estrutura apresentada corresponde à modelagem planejada e deverá ser validada durante a implementação física e os testes.

### 8.10. Complementações técnicas e funcionais

As complementações apresentadas nesta seção correspondem aos apontamentos AT-09, AT-10 e AT-11, aprovados durante a auditoria técnica e funcional da modelagem do banco de dados.

Essas definições reforçam o controle da capacidade operacional das entregas próprias, a liberação de vagas, o reagendamento dos pedidos e a consistência das configurações de distância e taxas de entrega.

#### 8.10.1. Controle da liberação de vagas — AT-09

O Lelé Conecta deverá controlar a capacidade dos horários de entrega de acordo com a quantidade de pedidos próprios associados a cada horário e data de atendimento.

A capacidade deverá ser compartilhada entre os pedidos cadastrados manualmente pelo Sistema da Loja e os pedidos recebidos pelo Web Site App.

Os pedidos entregues pelas plataformas externas não deverão consumir vagas dos horários de entrega própria.

##### Configuração regular da capacidade

A tabela horarios_entrega deverá armazenar a capacidade regular de cada horário.

A configuração inicial prevista será de cinco pedidos por horário, tanto no almoço quanto no jantar.

A capacidade deverá representar a quantidade de pedidos, e não a quantidade de produtos ou unidades presentes em cada pedido.

Um pedido contendo várias marmitas deverá consumir uma única vaga, desde que corresponda a uma única entrega.

##### Capacidade por data

A disponibilidade deverá ser calculada individualmente para cada combinação de data de entrega e horário.

Os pedidos de uma determinada data não deverão consumir vagas de outras datas.

A quantidade de vagas disponíveis não deverá ser armazenada como um atributo independente na tabela horarios_entrega.

O Back-end deverá calcular a disponibilidade considerando:

- A capacidade regular do horário.
- A existência de uma exceção de capacidade para a data.
- A situação operacional do horário.
- Os pedidos que efetivamente consomem vagas.
- A antecedência mínima exigida.
- As permissões de funcionamento e atendimento.

##### Capacidade efetiva

Quando existir uma exceção ativa na tabela excecoes_horarios_entrega para a data e o horário correspondentes, sua capacidade deverá substituir a capacidade regular.

Na ausência de uma exceção ativa, deverá ser utilizada a capacidade regular cadastrada.

Uma exceção com capacidade igual a zero deverá bloquear novas reservas para aquele horário e data.

Uma exceção de capacidade não deverá autorizar a utilização de um horário desativado ou de um período de funcionamento bloqueado.

##### Cálculo das vagas disponíveis

A disponibilidade deverá ser calculada pela diferença entre a capacidade efetiva e a quantidade de vagas consumidas.

Formula:

vagas_disponiveis = maximo(0, capacidade_efetiva - vagas_consumidas)

A quantidade de vagas disponíveis nunca deverá ser apresentada como um valor negativo.

Caso a capacidade seja reduzida para um valor inferior à quantidade de pedidos anteriormente confirmados, os pedidos existentes deverão ser preservados.

Novos pedidos deverão ser bloqueados até que exista capacidade disponível.

##### Estados que consomem vagas

Os pedidos de entrega própria deverão consumir vagas de acordo com seu estado operacional e com a utilização efetiva da capacidade de entrega.

| Situação do pedido | Consome vaga |
|---|---|
| PENDENTE | Sim |
| EM_PREPARO | Sim |
| PRONTO | Sim |
| SAIU_PARA_ENTREGA | Sim |
| CONCLUIDO | Sim |
| ENTREGA_NAO_REALIZADA | Sim |
| CANCELADO antes da saída para entrega | Não, desde que a vaga possa ser liberada |
| CANCELADO após a saída para entrega | Sim |

A conclusão de uma entrega não deverá liberar sua vaga para utilização por outro pedido no mesmo horário.

Uma entrega concluída representa capacidade operacional efetivamente utilizada.

A mesma regra deverá ser aplicada às entregas não realizadas após a saída do entregador.

##### Cancelamento antes da saída para entrega

Um pedido cancelado antes da saída para entrega poderá liberar a vaga anteriormente reservada.

A liberação deverá considerar:

- A confirmação efetiva do cancelamento.
- A inexistência de saída anterior para entrega.
- A validade operacional do horário.
- A antecedência mínima exigida para novas reservas.
- A capacidade efetiva configurada para a data.
- As demais permissões de funcionamento.

A liberação da reserva não deverá significar automaticamente que o horário poderá receber novos pedidos.

Caso o horário esteja bloqueado, encerrado ou não respeite a antecedência mínima, novas reservas deverão permanecer indisponíveis.

##### Cancelamento após a saída para entrega

Um pedido cancelado após a saída para entrega deverá continuar consumindo a capacidade operacional utilizada.

O cancelamento não deverá liberar automaticamente a vaga para outro pedido.

A utilização da capacidade deverá ser identificada por meio dos registros operacionais existentes, incluindo o histórico de status e o atributo saiu_para_entrega_em.

O motivo do cancelamento deverá ser registrado conforme as regras do módulo de pedidos.

As eventuais devoluções financeiras deverão ser tratadas separadamente pelo módulo de pagamentos e financeiro.

##### Preservação da primeira saída para entrega

O atributo saiu_para_entrega_em deverá preservar o instante da primeira saída para entrega do pedido.

Esse registro não deverá ser apagado ou substituído indevidamente durante novas tentativas de entrega.

As saídas posteriores deverão ser identificadas por meio dos registros de histórico correspondentes.

A alteração do status atual do pedido não deverá eliminar a informação de que a capacidade operacional já foi utilizada.

##### Entrega não realizada

O estado ENTREGA_NAO_REALIZADA deverá representar uma tentativa de entrega que não pôde ser concluída.

A ocorrência deverá possuir justificativa registrada no histórico operacional.

O pedido deverá continuar consumindo a capacidade anteriormente utilizada.

A realização de uma nova tentativa deverá respeitar as condições operacionais definidas pelo restaurante.

Uma nova tentativa não deverá utilizar automaticamente uma vaga de outro horário sem a validação correspondente.

O tratamento de uma nova reserva após uma tentativa de entrega deverá possuir regras específicas, preservando a capacidade já utilizada.

##### Controle da antecedência mínima

A configuração inicial de antecedência mínima será de 30 minutos.

A antecedência deverá ser calculada considerando a data, o horário de entrega e o instante atual no fuso horário operacional da loja.

O limite mínimo deverá ser inclusivo.

Exemplo:

| Horário de entrega | Horário atual | Nova reserva |
|---|---|---|
| 12:00 | 11:29 | Permitida, se houver vaga |
| 12:00 | 11:30 | Permitida, se houver vaga |
| 12:00 | 11:31 | Não permitida |
| 12:00 | 12:00 | Não permitida |

Os exemplos pressupõem que as demais condições comerciais e operacionais estejam atendidas.

A disponibilidade de uma vaga não deverá permitir a criação de pedidos para horários que não respeitem a antecedência mínima.

##### Controle de concorrência

O Back-end deverá impedir que solicitações simultâneas ultrapassem a capacidade efetiva de um horário.

A consulta inicial da disponibilidade não deverá ser considerada suficiente para garantir uma reserva.

A confirmação deverá utilizar uma transação com bloqueio do registro correspondente na tabela horarios_entrega.

A estratégia inicial prevista deverá utilizar bloqueio pessimista de escrita, equivalente ao comando SELECT FOR UPDATE do PostgreSQL.

Após a obtenção do bloqueio, o Back-end deverá:

1. Consultar a capacidade efetiva do horário.
2. Verificar as condições operacionais atualizadas.
3. Consultar a quantidade de vagas consumidas.
4. Validar a existência de capacidade disponível.
5. Persistir os registros obrigatórios do pedido.
6. Confirmar a transação.

Caso não exista capacidade disponível, a operação deverá ser rejeitada sem produzir registros comerciais incompletos.

As operações de criação, cancelamento, reagendamento e alteração de capacidade deverão utilizar uma estratégia de bloqueio compatível.

Nenhum canal próprio deverá possuir prioridade automática sobre o outro na utilização das vagas.

##### Reserva durante a utilização do carrinho

A seleção de um horário no Web Site App não deverá produzir uma reserva permanente.

A inclusão de produtos no carrinho também não deverá consumir vagas.

A capacidade deverá ser novamente validada durante a confirmação do pedido.

Caso o horário selecionado deixe de possuir vagas, o cliente deverá ser informado e poderá selecionar outro horário disponível.

#### 8.10.2. Reagendamento transacional — AT-10

O reagendamento deverá permitir a alteração autorizada do horário de entrega de um pedido próprio, respeitando as condições operacionais e a capacidade disponível.

A transferência deverá ocorrer de maneira consistente, sem liberar a reserva original antes da confirmação da nova reserva.

##### Condições para reagendamento

O reagendamento operacional comum deverá ser permitido somente antes da primeira saída para entrega.

Os estados inicialmente compatíveis com essa operação serão:

- PENDENTE.
- EM_PREPARO.
- PRONTO.

A alteração deverá respeitar as demais regras de edição dos pedidos.

Pedidos concluídos ou cancelados não deverão permitir reagendamento operacional comum.

Pedidos que já tenham utilizado capacidade de entrega deverão seguir procedimentos específicos de tratamento de novas tentativas.

##### Validação do novo horário

Antes da confirmação do reagendamento, o Back-end deverá verificar:

- A existência do novo horário.
- A situação ativa do horário.
- A compatibilidade com o período de atendimento.
- A validade da data de entrega.
- A antecedência mínima exigida.
- A capacidade efetiva do novo horário.
- A quantidade de vagas consumidas.
- As exceções operacionais aplicáveis.
- As permissões de funcionamento e atendimento.

A modelagem inicial deverá respeitar a regra de entregas realizadas no mesmo dia.

O reagendamento não deverá permitir automaticamente a transferência de pedidos para datas futuras ou períodos comerciais incompatíveis.

##### Bloqueio dos horários envolvidos

O reagendamento deverá considerar simultaneamente o horário original e o novo horário.

Os registros correspondentes deverão ser bloqueados dentro da mesma transação.

Quando houver necessidade de bloquear mais de um horário, o Back-end deverá utilizar uma ordem determinística de aquisição dos bloqueios.

A ordem inicialmente prevista será crescente pelo identificador dos horários.

Essa estratégia deverá reduzir a possibilidade de bloqueios circulares entre transações concorrentes.

As demais operações que envolvam pedidos e horários deverão respeitar uma estratégia global de aquisição de bloqueios compatível.

##### Transferência da reserva

O procedimento deverá considerar as seguintes operações:

1. Identificar o pedido e seu horário original.
2. Validar o estado operacional do pedido.
3. Obter os bloqueios necessários.
4. Revalidar os dados do pedido e dos horários.
5. Verificar a disponibilidade do novo horário.
6. Atualizar a associação do pedido ao novo horário.
7. Registrar o histórico da alteração.
8. Confirmar a transação.

A atualização da associação do pedido deverá representar simultaneamente a ocupação da nova vaga e a liberação da reserva anterior, quando aplicável.

Não deverá existir uma operação independente de liberação antecipada da vaga original.

##### Falha durante o reagendamento

Caso o novo horário não possua capacidade disponível, o reagendamento deverá ser rejeitado.

Caso ocorra uma falha durante a persistência da alteração, a transação deverá ser desfeita.

O pedido deverá permanecer associado ao horário original.

A reserva anteriormente confirmada deverá ser preservada.

O administrador deverá receber uma mensagem adequada sobre a impossibilidade de realizar a alteração.

##### Reagendamento para o mesmo horário

Uma solicitação que mantenha o pedido na mesma combinação de data e horário não deverá consumir uma vaga adicional.

O próprio pedido não deverá ser contabilizado indevidamente como uma nova reserva.

A operação deverá ser tratada como manutenção da reserva existente.

##### Alterações simultâneas

O Back-end deverá considerar a possibilidade de:

- Dois pedidos disputarem a última vaga de um horário.
- Dois pedidos serem reagendados simultaneamente.
- Um horário ter sua capacidade alterada durante um reagendamento.
- Um pedido ser cancelado durante uma solicitação de reagendamento.
- Um pedido sair para entrega durante uma solicitação de alteração.

Os dados deverão ser revalidados após a aquisição dos bloqueios necessários.

As operações incompatíveis não deverão ser confirmadas simultaneamente.

##### Registro do histórico

O reagendamento deverá ser registrado na tabela historico_alteracoes_pedido.

O tipo de alteração deverá corresponder a ALTERACAO_HORARIO.

Os atributos dados_anteriores e dados_novos deverão preservar as informações necessárias à identificação da transferência realizada.

O registro deverá considerar, conforme aplicável:

- Identificador do horário original.
- Identificador do novo horário.
- Data de entrega.
- Horário anterior.
- Novo horário.
- Motivo da alteração.
- Responsável pela operação.
- Instante da alteração.

O registro do histórico deverá ocorrer dentro da mesma transação que confirma o reagendamento.

##### Comunicação das alterações

As aplicações deverão receber as informações atualizadas após a confirmação da transação.

O Sistema da Loja deverá apresentar o novo horário e a disponibilidade atualizada.

O Web Site App deverá apresentar o horário atualizado ao cliente autorizado a acompanhar o pedido.

A comunicação em tempo real deverá respeitar a estratégia REST + SSE.

A falha na comunicação de um evento não deverá desfazer uma alteração comercial já confirmada.

O estado atualizado deverá permanecer disponível por meio das consultas REST autorizadas.

#### 8.10.3. Validação conjunta das taxas de entrega — AT-11

O cálculo das taxas de entrega deverá considerar conjuntamente as configurações gerais da loja e as faixas de distância cadastradas.

A configuração comercial deverá permanecer consistente mesmo quando os valores forem alterados administrativamente.

##### Configurações envolvidas

| Tabela | Atributo | Finalidade |
|---|---|---|
| configuracoes_loja | distancia_entrega_gratis_km | Limite da entrega gratuita |
| configuracoes_loja | distancia_maxima_entrega_km | Limite máximo de atendimento |
| taxas_entrega | distancia_minima_km | Limite inferior da faixa |
| taxas_entrega | distancia_maxima_km | Limite superior da faixa |
| taxas_entrega | valor_taxa | Valor cobrado pela faixa |
| taxas_entrega | ativo | Participação da faixa na configuração vigente |

A configuração inicial aprovada será:

| Configuração | Valor |
|---|---|
| Distância de entrega gratuita | 4,000 km |
| Distância máxima de entrega | 7,500 km |
| Valores das taxas progressivas | Pendentes de definição |

Nenhum valor demonstrativo deverá ser utilizado como taxa comercial oficial sem aprovação.

##### Distância utilizada no cálculo

O cálculo deverá considerar a distância da rota de entrega entre o estabelecimento e o endereço informado pelo cliente.

A distância em linha reta não deverá substituir automaticamente a distância da rota.

O serviço responsável pelo cálculo das rotas deverá ser definido durante a implementação das integrações.

A distância deverá ser validada pelo Back-end.

Os valores informados pelo Front-end não deverão ser considerados suficientes para determinar a taxa definitiva.

A distância aplicada deverá ser registrada no atributo distancia_km da tabela entregas.

O cálculo e a persistência deverão utilizar a mesma representação de distância, evitando divergências nos limites das faixas.

O tratamento de arredondamento deverá ser definido e testado durante a implementação.

##### Classificação das distâncias

| Distância | Comportamento |
|---|---|
| Até 4,000 km | Entrega gratuita |
| Superior a 4,000 km e até 7,500 km | Aplicação da faixa de taxa correspondente |
| Superior a 7,500 km | Entrega própria indisponível |

Os limites apresentados correspondem à configuração inicial.

Caso as configurações sejam alteradas administrativamente, o cálculo deverá utilizar os novos limites válidos.

A entrega gratuita não deverá eliminar a necessidade de validar a capacidade, o horário, o endereço e as demais condições operacionais.

##### Limites das faixas

As faixas de cobrança deverão utilizar limite inferior exclusivo e limite superior inclusivo.

A representação conceitual será:

(distancia_minima_km, distancia_maxima_km]

Essa convenção deverá impedir que uma distância situada exatamente na divisão entre duas faixas receba duas taxas diferentes.

Exemplo demonstrativo de organização:

| Faixa | Limite inferior | Limite superior |
|---|---:|---:|
| Faixa 1 | 4,000 km | 5,000 km |
| Faixa 2 | 5,000 km | 6,000 km |
| Faixa 3 | 6,000 km | 7,000 km |
| Faixa 4 | 7,000 km | 7,500 km |

Os intervalos apresentados são exclusivamente demonstrativos.

A definição comercial definitiva das faixas e dos respectivos valores deverá ocorrer posteriormente.

##### Validação dos limites gerais

A distância de entrega gratuita não poderá ser negativa.

A distância máxima de entrega deverá ser superior a zero.

A distância de entrega gratuita não poderá ultrapassar a distância máxima permitida.

Quando os dois limites forem iguais, toda a região de atendimento própria será gratuita e não deverá possuir faixas ativas de cobrança.

As configurações gerais deverão ser validadas em conjunto com as faixas de taxas existentes.

##### Validação das faixas de cobrança

Cada faixa ativa deverá respeitar as seguintes condições:

- A distância mínima não poderá ser negativa.
- A distância máxima deverá ser superior à distância mínima.
- O valor da taxa não poderá ser negativo.
- A faixa não deverá invadir a região de entrega gratuita.
- A faixa não deverá ultrapassar a distância máxima de atendimento.
- A faixa não deverá sobrepor outra faixa ativa.
- A configuração completa não deverá possuir intervalos descobertos na região de cobrança.

Os valores das taxas deverão respeitar a progressão comercial definida.

Uma faixa de distância superior não deverá possuir valor inferior ao da faixa imediatamente anterior.

Faixas consecutivas poderão possuir o mesmo valor, desde que essa configuração seja comercialmente autorizada.

##### Continuidade das faixas

Quando existir uma região de cobrança, a primeira faixa ativa deverá iniciar exatamente no limite da entrega gratuita.

Cada faixa seguinte deverá iniciar no limite superior da faixa anterior.

A última faixa ativa deverá terminar exatamente na distância máxima de atendimento.

A configuração deverá permitir a identificação de uma única taxa aplicável para cada distância situada na região de cobrança.

A ausência de uma faixa correspondente não deverá ser interpretada como autorização para entrega gratuita.

##### Proteção contra sobreposição no PostgreSQL

O PostgreSQL deverá impedir a existência de faixas ativas com intervalos de distância sobrepostos.

A proteção deverá utilizar uma restrição de exclusão baseada em intervalos numéricos.

A representação deverá utilizar o tipo numrange, com limite inferior exclusivo e limite superior inclusivo.

Somente as faixas ativas deverão participar da restrição de sobreposição.

A restrição deverá integrar a migração V011__restricoes_complementares.sql.

A nomenclatura prevista será:

ex_taxas_entrega_distancia_ativa

A definição SQL definitiva deverá ser elaborada e validada durante a implementação física do banco de dados.

##### Responsabilidade das validações

As restrições locais do PostgreSQL deverão proteger a integridade individual dos registros.

A restrição de exclusão deverá proteger a inexistência de faixas ativas sobrepostas.

A continuidade das faixas, a progressão dos valores e a compatibilidade com as configurações gerais deverão ser validadas pelo Back-end.

Uma restrição CHECK convencional não deverá consultar diretamente os registros de outras tabelas para realizar essas validações.

##### Alteração transacional das configurações

A alteração da distância gratuita, da distância máxima ou das faixas de cobrança deverá considerar a configuração completa.

O Back-end deverá utilizar uma operação transacional para alterações que envolvam múltiplos registros.

A estratégia deverá utilizar um bloqueio comum da configuração da loja para coordenar as alterações concorrentes.

A validação deverá ocorrer sobre o conjunto final de configurações pretendido.

Caso a configuração final seja inválida, todas as alterações relacionadas deverão ser desfeitas.

A configuração comercial anteriormente válida deverá ser preservada.

As operações de cálculo definitivo das taxas deverão utilizar uma visão consistente das configurações vigentes.

##### Ausência de configuração comercial definitiva

Enquanto os valores oficiais das taxas progressivas não estiverem definidos, o sistema não deverá utilizar valores fictícios em pedidos reais.

As entregas dentro da região gratuita poderão ser autorizadas, desde que todas as demais condições estejam atendidas.

As entregas situadas na região de cobrança deverão permanecer indisponíveis enquanto não existir uma configuração válida e completa das taxas.

A ausência inicial das taxas deverá ser tratada como uma condição operacional pendente de configuração.

Essa condição não deverá resultar em cobrança arbitrária ou entrega gratuita indevida.

##### Indisponibilidade do serviço de rotas

Caso não seja possível determinar a distância da rota com segurança, o Back-end não deverá confirmar automaticamente uma taxa de entrega.

O cliente ou administrador deverá ser informado sobre a impossibilidade temporária de validar o endereço e a distância.

A operação poderá ser repetida quando o serviço estiver disponível.

Os pedidos anteriormente confirmados deverão preservar os dados de distância e taxa já registrados.

##### Preservação dos valores históricos

A taxa efetivamente aplicada deverá ser armazenada no atributo taxa_entrega da tabela pedidos.

A distância correspondente deverá ser armazenada no atributo distancia_km da tabela entregas.

A alteração posterior das faixas de cobrança não deverá modificar automaticamente os valores de pedidos anteriormente confirmados.

Não será necessário armazenar uma segunda cópia da taxa na tabela entregas.

Os registros financeiros deverão utilizar a taxa preservada no pedido.

##### Alteração do endereço de entrega

A alteração autorizada do endereço de entrega deverá exigir nova validação da rota.

O Back-end deverá verificar:

- A validade do novo endereço.
- A distância da nova rota.
- A compatibilidade com a região de atendimento.
- A taxa de entrega aplicável.
- A viabilidade operacional da entrega.
- As demais condições do pedido.

Caso a alteração produza uma diferença financeira, o novo valor deverá ser apresentado ao administrador antes da confirmação.

O endereço, a distância, a taxa e os valores financeiros relacionados deverão ser atualizados de maneira consistente.

A alteração deverá ser registrada na tabela historico_alteracoes_pedido.

Caso o novo endereço esteja fora da região de atendimento, a alteração deverá ser rejeitada.

O endereço anteriormente confirmado deverá ser preservado.

##### Entregas realizadas por plataformas externas

As regras próprias de distância, capacidade e cobrança não deverão ser aplicadas automaticamente às entregas realizadas pelo iFood ou pela 99Food.

Os pedidos externos deverão respeitar as informações comerciais e operacionais disponibilizadas pelas respectivas plataformas.

A taxa recebida da plataforma deverá ser preservada conforme as regras de integração.

Os pedidos externos não deverão consumir vagas dos horários de entrega própria.

#### 8.10.4. Responsabilidades de implementação

| Camada | Responsabilidade |
|---|---|
| PostgreSQL | Integridade referencial, restrições locais, exclusão de faixas sobrepostas e bloqueios transacionais |
| Back-end | Cálculo de disponibilidade, controle de reservas, reagendamento, validação de distância e cálculo das taxas |
| Sistema da Loja | Gerenciamento dos horários, configuração das capacidades e confirmação das alterações |
| Web Site App | Apresentação dos horários disponíveis, endereço, taxa e acompanhamento do pedido |
| Serviços externos | Validação de endereços e cálculo das distâncias das rotas |

As regras operacionais deverão permanecer centralizadas no Back-end.

As aplicações Front-end não deverão possuir mecanismos independentes capazes de confirmar reservas ou determinar taxas definitivas.

#### 8.10.5. Testes previstos

A implementação das complementações deverá contemplar, entre outros, os seguintes cenários.

##### Capacidade e liberação de vagas

- Criação de pedidos dentro da capacidade regular.
- Tentativa de criação do sexto pedido em um horário com capacidade igual a cinco.
- Compartilhamento da capacidade entre Sistema da Loja e Web Site App.
- Solicitações simultâneas para a última vaga.
- Cancelamento antes da saída para entrega.
- Cancelamento após a saída para entrega.
- Conclusão de uma entrega sem liberação da vaga utilizada.
- Entrega não realizada após a saída do entregador.
- Preservação do registro da primeira saída.
- Redução da capacidade abaixo da ocupação existente.
- Bloqueio de horário por exceção de capacidade igual a zero.
- Validação da antecedência mínima.
- Separação da capacidade entre datas diferentes.
- Recebimento de pedidos externos sem consumo da capacidade própria.

##### Reagendamento

- Transferência para um horário com vagas disponíveis.
- Tentativa de transferência para um horário lotado.
- Preservação da reserva original após falha.
- Reagendamento para o mesmo horário.
- Reagendamentos simultâneos.
- Alteração de capacidade durante um reagendamento.
- Cancelamento simultâneo de um pedido em reagendamento.
- Tentativa de reagendamento após a saída para entrega.
- Registro transacional do histórico.
- Atualização das aplicações após a confirmação da operação.

##### Distâncias e taxas

- Entrega dentro da região gratuita.
- Entrega exatamente no limite da região gratuita.
- Entrega imediatamente acima do limite gratuito.
- Entrega exatamente no limite entre duas faixas.
- Entrega exatamente na distância máxima permitida.
- Tentativa de entrega acima da distância máxima.
- Cadastro de faixas sobrepostas.
- Cadastro de faixas com intervalos descobertos.
- Cadastro de taxas com progressão incompatível.
- Alteração simultânea das configurações gerais e das faixas.
- Ausência de configuração comercial definitiva.
- Indisponibilidade do serviço de cálculo de rotas.
- Alteração autorizada do endereço de entrega.
- Preservação das taxas históricas.
- Tratamento separado das entregas externas.

Os testes deverão ser distribuídos entre os scripts de validação do banco de dados, os testes de concorrência, os testes de integração do Back-end e os testes dos serviços externos.

#### 8.10.6. Impacto na modelagem

As complementações desta seção não modificam imediatamente a quantidade de tabelas, atributos, chaves primárias ou chaves estrangeiras do módulo.

| Elemento | Quantidade atual |
|---|---:|
| Tabelas de negócio | 4 |
| Atributos | 43 |
| Chaves primárias | 4 |
| Chaves estrangeiras | 3 |

A estratégia de controle da capacidade deverá utilizar os atributos e registros históricos existentes.

Na primeira versão, novas tentativas não utilizam novos horários; eventual ampliação será avaliada futuramente.

Os valores comerciais das taxas progressivas e o serviço de cálculo de rotas permanecem pendentes de definição.

As definições desta seção deverão ser consideradas durante a elaboração dos scripts SQL, a implementação do Back-end e os testes de integridade operacional.

## 9. Pagamentos e financeiro

Este módulo é responsável pelo gerenciamento das operações financeiras relacionadas aos pedidos e às atividades comerciais do restaurante Lelé da Cuca.

A estrutura permitirá registrar diferentes formas de pagamento, pagamentos divididos, confirmações financeiras, estornos, repasses das plataformas externas e movimentações do caixa físico.

O módulo atenderá tanto ao Sistema da Loja quanto ao Web Site App, respeitando as particularidades de cada canal de venda.

As seis tabelas deste módulo serão implementadas na migração V009__pagamentos_financeiro.sql.

### 9.1. TB-19 — formas_pagamento

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | formas_pagamento |
| Identificação | TB-19 |
| Módulo | Pagamentos e financeiro |
| Migração | V009 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 9 |

#### Descrição

Armazena as formas de pagamento utilizadas nas operações comerciais do restaurante.

A estrutura permitirá controlar a disponibilidade, a identificação, a ordem de apresentação e as características de cada forma de pagamento.

Também permitirá identificar quais formas de pagamento possibilitam o cálculo de troco.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da forma de pagamento |
| codigo | VARCHAR(30) | Sim | — | NN, UQ | Código de identificação |
| nome | VARCHAR(100) | Sim | — | NN | Nome apresentado na aplicação |
| descricao | VARCHAR(255) | Não | — | — | Descrição complementar |
| permite_troco | BOOLEAN | Sim | FALSE | NN | Indica se permite cálculo de troco |
| ordem_exibicao | INTEGER | Sim | 0 | NN, CK | Posição na apresentação das opções |
| ativo | BOOLEAN | Sim | TRUE | NN | Indica se a forma está habilitada |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Configuração inicial

| Código | Nome | Permite troco |
|---|---|---|
| PIX | Pix | Não |
| DINHEIRO | Dinheiro | Sim |
| CREDITO | Cartão de crédito | Não |
| DEBITO | Cartão de débito | Não |
| BANRICOMPRAS | Banricompras | Não |
| VALE_REFEICAO | Vale-refeição | Não |
| VALE_ALIMENTACAO | Vale-alimentação | Não |
| VOUCHER | Voucher | Não |
| PLATAFORMA | Pagamento pela plataforma | Não |

Os registros iniciais serão inseridos na migração V015__dados_iniciais.sql.

O registro PLATAFORMA possuirá finalidade técnica e será utilizado quando o pagamento for processado por uma plataforma externa.

Esse registro não deverá ser apresentado como uma forma convencional de pagamento ao cliente do Web Site App.

#### Restrições e regras complementares

##### Identificação e organização

- Toda forma de pagamento deverá possuir um identificador único.
- O código deverá ser obrigatório, único e não poderá ser vazio.
- O nome deverá ser obrigatório e não poderá ser vazio.
- A ordem de exibição não poderá ser negativa.
- Os registros poderão ser organizados administrativamente.
- A desativação deverá impedir a utilização em novos pagamentos.
- Formas utilizadas em operações históricas não deverão ser excluídas fisicamente.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Disponibilidade

- Somente formas de pagamento ativas poderão ser utilizadas em novas operações próprias.
- A disponibilidade também dependerá do canal de venda e da modalidade de pagamento.
- Uma forma ativa não representará necessariamente uma integração on-line disponível.
- A disponibilização de pagamentos on-line dependerá da existência de uma integração funcional.
- A desativação não deverá modificar pagamentos anteriormente registrados.
- A importação de operações históricas externas deverá preservar as informações fornecidas pela plataforma.

##### Controle de troco

- Inicialmente, somente a forma DINHEIRO permitirá troco.
- Pagamentos via Pix não deverão gerar troco.
- Pagamentos por cartões não deverão gerar troco.
- Pagamentos por vales e vouchers não deverão gerar troco.
- A possibilidade de troco deverá ser validada pelo Back-end.

##### Informações sensíveis

A tabela não deverá armazenar:

- Números de cartões.
- Códigos de segurança de cartões.
- Senhas bancárias.
- Credenciais de serviços financeiros.
- Tokens privados de integração.

A tabela será utilizada exclusivamente para identificar e organizar as formas de pagamento.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pagamentos | 1:0..N |

Uma forma de pagamento poderá estar associada a vários registros financeiros.

Cada pagamento deverá possuir uma única forma de pagamento.

### 9.2. TB-20 — pagamentos

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | pagamentos |
| Identificação | TB-20 |
| Módulo | Pagamentos e financeiro |
| Migração | V009 |
| Chave primária | id |
| Chaves estrangeiras | pedido_id, forma_pagamento_id |
| Quantidade de atributos | 17 |

#### Descrição

Armazena os registros financeiros associados aos pedidos realizados nos diferentes canais de venda.

A estrutura permitirá registrar pagamentos individuais, pagamentos divididos, tentativas de pagamento, confirmações, recusas e situações de estorno.

Cada pedido poderá possuir vários registros de pagamento, permitindo a utilização de diferentes formas de pagamento em uma mesma operação comercial.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do pagamento |
| pedido_id | BIGINT | Sim | — | FK, NN | Pedido relacionado |
| forma_pagamento_id | BIGINT | Sim | — | FK, NN | Forma de pagamento utilizada |
| valor | NUMERIC(10,2) | Sim | — | NN, CK | Valor atribuído ao pagamento |
| status | VARCHAR(30) | Sim | — | NN, CK | Situação financeira do pagamento |
| modalidade_pagamento | VARCHAR(30) | Sim | — | NN, CK | Modalidade de processamento |
| troco_para | NUMERIC(10,2) | Não | — | CK | Valor em dinheiro informado pelo cliente |
| valor_troco | NUMERIC(10,2) | Não | — | CK | Valor do troco calculado |
| provedor_pagamento | VARCHAR(50) | Não | — | — | Identificação do serviço financeiro |
| referencia_externa | VARCHAR(150) | Não | — | UQ CONDICIONAL | Identificação externa da operação |
| chave_idempotencia | UUID | Sim | — | NN, UQ | Chave de prevenção de duplicidade |
| requisicao_hash | VARCHAR(64) | Sim | — | NN, CK | Hash SHA-256 da solicitação original de pagamento |
| observacoes | TEXT | Não | — | — | Informações complementares |
| pago_em | TIMESTAMPTZ | Não | — | — | Instante de confirmação |
| estornado_em | TIMESTAMPTZ | Não | — | — | Instante de confirmação do estorno total |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos — Status

| Valor | Descrição |
|---|---|
| PENDENTE | Pagamento aguardando confirmação |
| PAGO | Pagamento confirmado |
| RECUSADO | Pagamento não autorizado ou recusado |
| CANCELADO | Pagamento cancelado antes da confirmação |
| ESTORNADO | Pagamento integralmente devolvido |
| PARCIALMENTE_ESTORNADO | Pagamento parcialmente devolvido |

#### Valores permitidos — Modalidade

| Valor | Descrição |
|---|---|
| NO_ATENDIMENTO | Pagamento realizado no atendimento, retirada ou entrega |
| ONLINE | Pagamento processado por integração digital |
| PLATAFORMA | Pagamento processado por uma plataforma externa |

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| pedido_id | pedidos(id) | RESTRICT | RESTRICT |
| forma_pagamento_id | formas_pagamento(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação do pagamento

- Todo pagamento deverá estar associado a um pedido existente.
- Todo pagamento deverá possuir uma forma de pagamento válida.
- O valor deverá ser maior que zero.
- O status deverá possuir um valor permitido.
- A modalidade deverá possuir um valor permitido.
- A chave de idempotência deverá ser obrigatória e única.
- Os registros financeiros confirmados não deverão ser excluídos fisicamente.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Precisão monetária

Os valores financeiros deverão utilizar tipos decimais de precisão definida.

No PostgreSQL será utilizado NUMERIC(10,2).

No Back-end Java será utilizado BigDecimal.

O Front-end deverá utilizar valores inteiros em centavos quando necessário para evitar inconsistências em cálculos monetários.

A comunicação com a API deverá utilizar representações decimais consistentes.

Quando houver necessidade de arredondamento monetário, deverá ser aplicada uma política centralizada, utilizando HALF_UP como configuração inicial.

O Back-end será responsável pelo cálculo financeiro definitivo.

##### Pagamentos divididos

- Um pedido poderá possuir vários pagamentos.
- Os pagamentos poderão utilizar formas iguais ou diferentes.
- O pagamento dividido será disponibilizado no Sistema da Loja.
- O pagamento dividido também será previsto no Web Site App.
- Cada parcela deverá possuir seu próprio registro.
- Cada parcela deverá possuir sua própria chave de idempotência.
- Cada pagamento deverá possuir situação financeira independente.
- O valor restante deverá ser calculado dinamicamente.
- Novos pagamentos não deverão exceder o saldo disponível do pedido.
- Tentativas pendentes deverão ser consideradas no controle de valores reservados para evitar cobranças simultâneas excessivas.

Exemplo:

Valor total do pedido: R$ 80,00.

| Forma de pagamento | Valor |
|---|---:|
| Pix | R$ 30,00 |
| Dinheiro | R$ 20,00 |
| Cartão de crédito | R$ 30,00 |
| Total | R$ 80,00 |

Nesse exemplo, deverão existir três registros na tabela pagamentos associados ao mesmo pedido.

##### Valor financeiro confirmado

O valor financeiro líquido de um pagamento deverá considerar o valor originalmente confirmado e os estornos efetivamente confirmados.

Fórmula conceitual:

valor_liquido_pagamento = valor_original_confirmado - estornos_confirmados

O valor total líquido recebido pelo pedido corresponderá à soma dos valores líquidos de seus pagamentos confirmados.

Pagamentos pendentes, recusados ou cancelados antes da confirmação não deverão ser contabilizados como valores recebidos.

Pagamentos parcialmente estornados deverão contribuir somente com seu valor líquido.

Pagamentos integralmente estornados deverão contribuir com valor líquido igual a zero.

##### Saldo restante

Fórmula conceitual para pedidos ativos:

saldo_restante = max(0, valor_total_pedido - total_liquido_pago)

O cálculo deverá considerar também os pagamentos pendentes reservados antes de autorizar novas cobranças.

Pedidos cancelados deverão seguir as regras de devolução financeira, e não a cobrança normal do saldo restante.

##### Situação financeira do pedido

A situação financeira geral será calculada pelo Back-end.

A modelagem inicial não armazenará um campo adicional de status financeiro na tabela pedidos.

| Situação financeira | Descrição |
|---|---|
| PENDENTE | Nenhum valor líquido recebido e existe valor a pagar |
| PARCIALMENTE_PAGO | Valor recebido inferior ao valor total |
| PAGO | Valor líquido recebido correspondente ao total |
| ESTORNADO | Valores anteriormente recebidos integralmente devolvidos |
| REEMBOLSO_PENDENTE | Existe valor que deverá ser devolvido |
| CANCELADO_SEM_PAGAMENTO | Pedido cancelado sem pagamentos confirmados |

A determinação da situação financeira deverá considerar o status operacional do pedido, os pagamentos, os estornos e as obrigações financeiras existentes.

##### Independência entre status operacional e financeiro

- Um pedido poderá estar em preparo com pagamento pendente.
- Um pedido poderá estar pronto com pagamento pendente.
- Um pedido poderá estar pago antes de iniciar o preparo.
- A conclusão operacional não deverá confirmar automaticamente pagamentos.
- O cancelamento operacional não deverá confirmar automaticamente estornos.
- A confirmação de um pagamento não deverá concluir automaticamente o pedido.
- A situação financeira deverá permanecer independente do fluxo operacional.

##### Pagamento em dinheiro

O atributo valor representará o valor efetivamente destinado ao pagamento do pedido.

O atributo troco_para representará a quantia em dinheiro informada pelo cliente.

O atributo valor_troco representará a diferença entre a quantia informada e o valor destinado ao pagamento.

Fórmula:

valor_troco = troco_para - valor

Exemplo:

| Informação | Valor |
|---|---:|
| Valor destinado ao pagamento | R$ 35,00 |
| Dinheiro entregue pelo cliente | R$ 50,00 |
| Troco | R$ 15,00 |

O valor registrado como pagamento será R$ 35,00.

O valor líquido de entrada no caixa físico também será R$ 35,00.

##### Restrições de troco

- O troco somente será permitido em formas de pagamento compatíveis.
- O valor informado para troco não poderá ser inferior ao valor da parcela.
- O valor do troco não poderá ser negativo.
- Quando não houver necessidade de troco, os atributos poderão permanecer nulos.
- Quando troco_para estiver informado, valor_troco deverá ser calculado.
- O cálculo deverá ser realizado pelo Back-end.
- Pagamentos que não permitam troco deverão manter os respectivos atributos nulos.
- Em pagamentos divididos, o troco deverá considerar somente a parcela em dinheiro.

##### Pagamentos no atendimento

A modalidade NO_ATENDIMENTO será utilizada para pagamentos realizados diretamente durante a operação comercial.

Poderá abranger:

- Consumo no local.
- Retirada no restaurante.
- Entrega própria.
- Pagamentos em dinheiro.
- Pix confirmado no atendimento.
- Pagamentos por máquinas de cartão.
- Pagamentos por vales e vouchers.

A confirmação deverá ocorrer somente após a efetiva realização da operação financeira.

##### Pagamentos on-line

A modalidade ONLINE será utilizada para pagamentos processados por serviços financeiros integrados.

A disponibilidade dependerá da implementação e autorização dos respectivos provedores.

O Web Site App deverá priorizar a disponibilização de pagamentos on-line e pagamentos no atendimento.

O Back-end deverá criar e acompanhar as operações financeiras.

O Front-end não deverá confirmar pagamentos exclusivamente com base em informações apresentadas na interface.

##### Confirmação automática via Pix

A integração deverá priorizar a confirmação automática de pagamentos via Pix.

Fluxo conceitual:

1. O Back-end cria uma operação financeira.
2. O provedor gera as informações necessárias ao pagamento.
3. O cliente realiza o pagamento.
4. O provedor comunica a confirmação.
5. O Back-end autentica e valida a comunicação.
6. O pagamento é atualizado para PAGO.
7. A situação financeira do pedido é recalculada.
8. As interfaces recebem a atualização correspondente.

A confirmação deverá considerar a autenticidade, a referência externa, o valor e a situação da operação.

O recebimento de notificações duplicadas não deverá gerar pagamentos duplicados.

O provedor de pagamento ainda deverá ser definido.

##### Pagamentos por cartão

Pagamentos on-line por cartão deverão utilizar mecanismos seguros fornecidos por serviços financeiros especializados.

Deverão ser priorizadas soluções de checkout hospedado ou tokenização.

A aplicação não deverá armazenar diretamente números completos de cartões, códigos de segurança ou senhas bancárias.

A disponibilidade de pagamentos on-line por cartão dependerá da integração selecionada.

##### Pagamentos externos

A modalidade PLATAFORMA será utilizada quando o pagamento for processado pelo iFood, 99Food ou outra plataforma externa autorizada.

O registro deverá preservar as informações disponibilizadas pela plataforma.

O pagamento confirmado pela plataforma não deverá ser confundido com o repasse financeiro recebido pelo restaurante.

A confirmação de um pagamento externo não deverá gerar automaticamente uma entrada no caixa físico.

##### Identificação externa

- O atributo provedor_pagamento identificará o serviço responsável pela operação.
- O atributo referencia_externa identificará a operação no serviço externo.
- Quando ambos estiverem informados, a combinação deverá ser única.
- Uma referência externa deverá possuir um provedor correspondente.
- As referências deverão permitir conciliação financeira.
- Credenciais privadas não deverão ser armazenadas nesses atributos.

##### Idempotência

A chave de idempotência deverá impedir que uma mesma solicitação produza múltiplos pagamentos.

O atributo requisicao_hash deverá obrigatoriamente armazenar uma representação SHA-256 dos dados relevantes da requisição original.

O hash deverá possuir exatamente 64 caracteres hexadecimais.

A mesma chave associada ao mesmo conteúdo deverá recuperar o resultado da operação existente.

A reutilização da chave com conteúdo diferente deverá ser rejeitada.

O controle deverá abranger:

- Reenvios de requisições.
- Falhas de comunicação.
- Tentativas simultâneas.
- Repetições de solicitações pelo cliente.
- Reprocessamento de operações.

O hash não deverá conter dados financeiros sensíveis em formato legível.

A idempotência das notificações externas também deverá considerar os identificadores fornecidos pelo provedor.

##### Controle de concorrência

A criação e a confirmação de pagamentos deverão utilizar transações.

As operações deverão bloquear ou controlar consistentemente o pedido relacionado antes de autorizar novos valores.

O saldo deverá ser recalculado considerando pagamentos confirmados e valores pendentes reservados.

O controle deverá impedir que solicitações simultâneas produzam cobranças superiores ao valor autorizado.

Chamadas externas não deverão manter bloqueios do banco de dados por períodos desnecessários.

A comunicação com provedores deverá possuir mecanismos de recuperação e conciliação em caso de falhas.

##### Confirmação financeira

- A confirmação deverá atualizar o status para PAGO.
- O instante da confirmação deverá ser registrado em pago_em.
- O valor original confirmado deverá permanecer preservado.
- O pagamento não deverá ser confirmado somente pela ação do Front-end.
- Pagamentos on-line deverão depender de confirmação confiável do provedor.
- Pagamentos no atendimento deverão depender de confirmação operacional autorizada.
- Pagamentos externos deverão respeitar as informações oficiais da plataforma.

##### Alterações nos pedidos

Alterações autorizadas nos itens, quantidades, endereços ou taxas poderão modificar o valor total do pedido.

Quando o novo valor for superior ao valor líquido recebido, deverá ser identificado o saldo restante.

Quando o novo valor for inferior ao valor líquido recebido, deverá ser identificada a necessidade de devolução.

O valor de um pagamento confirmado não deverá ser simplesmente sobrescrito para acompanhar o novo valor do pedido.

Diferenças financeiras deverão ser tratadas por novos pagamentos ou estornos.

##### Cancelamentos

- Pagamentos pendentes poderão ser cancelados conforme as regras aplicáveis.
- Pagamentos confirmados não deverão ser tratados como simples cancelamentos.
- A devolução de valores confirmados deverá utilizar o módulo de estornos.
- O cancelamento de um pedido não deverá excluir seus pagamentos.
- A situação financeira deverá permanecer disponível para acompanhamento.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | N:1 |
| formas_pagamento | N:1 |
| estornos_pagamento | 1:0..N |
| movimentacoes_caixa | 1:0..1 |

Cada pagamento deverá pertencer a exatamente um pedido e possuir uma forma de pagamento.

Um pagamento poderá possuir vários estornos.

Um pagamento em dinheiro confirmado poderá originar uma movimentação de recebimento no caixa físico.

### 9.3. TB-21 — estornos_pagamento

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | estornos_pagamento |
| Identificação | TB-21 |
| Módulo | Pagamentos e financeiro |
| Migração | V009 |
| Chave primária | id |
| Chaves estrangeiras | pagamento_id, usuario_id |
| Quantidade de atributos | 12 |

#### Descrição

Armazena as solicitações e confirmações de devolução de valores relacionados a pagamentos anteriormente confirmados.

A estrutura permitirá realizar estornos totais ou parciais, preservar o valor original do pagamento e acompanhar as situações de processamento das devoluções.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do estorno |
| pagamento_id | BIGINT | Sim | — | FK, NN | Pagamento relacionado |
| usuario_id | BIGINT | Não | — | FK | Administrador responsável |
| valor | NUMERIC(10,2) | Sim | — | NN, CK | Valor solicitado para devolução |
| motivo | VARCHAR(255) | Sim | — | NN | Justificativa do estorno |
| status | VARCHAR(30) | Sim | — | NN, CK | Situação do processamento |
| referencia_externa | VARCHAR(150) | Não | — | — | Referência externa da devolução |
| chave_idempotencia | UUID | Sim | — | NN, UQ | Chave de prevenção de duplicidade |
| requisicao_hash | VARCHAR(64) | Sim | — | NN, CK | Hash SHA-256 da solicitação original de estorno |
| solicitado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da solicitação |
| confirmado_em | TIMESTAMPTZ | Não | — | — | Instante da confirmação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos

| Valor | Descrição |
|---|---|
| PENDENTE | Estorno solicitado e aguardando processamento |
| PROCESSANDO | Devolução em processamento |
| CONFIRMADO | Devolução efetivamente realizada |
| FALHOU | Processamento não concluído com sucesso |
| CANCELADO | Solicitação cancelada antes da confirmação |

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| pagamento_id | pagamentos(id) | RESTRICT | RESTRICT |
| usuario_id | usuarios(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação do estorno

- Todo estorno deverá estar associado a um pagamento existente.
- O pagamento deverá possuir valor anteriormente confirmado.
- O valor solicitado deverá ser maior que zero.
- O motivo deverá ser obrigatório e não poderá ser vazio.
- O status deverá possuir um valor permitido.
- A chave de idempotência deverá ser única.
- O usuário poderá permanecer nulo em operações automatizadas.
- Estornos confirmados não deverão ser excluídos fisicamente.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Estorno total

O estorno total corresponderá à devolução integral do valor originalmente confirmado.

Exemplo:

| Informação | Valor |
|---|---:|
| Pagamento original | R$ 60,00 |
| Estorno confirmado | R$ 60,00 |
| Valor líquido recebido | R$ 0,00 |

Após a confirmação integral, o pagamento deverá possuir status ESTORNADO.

O atributo estornado_em deverá registrar o instante em que a devolução integral foi confirmada.

##### Estorno parcial

O estorno parcial corresponderá à devolução de apenas uma parte do valor originalmente confirmado.

Exemplo:

| Informação | Valor |
|---|---:|
| Pagamento original | R$ 60,00 |
| Estorno confirmado | R$ 15,00 |
| Valor líquido recebido | R$ 45,00 |

Após a confirmação parcial, o pagamento deverá possuir status PARCIALMENTE_ESTORNADO.

O valor original do pagamento deverá permanecer igual a R$ 60,00.

##### Múltiplos estornos

Um pagamento poderá possuir vários registros de estorno.

Exemplo:

| Operação | Valor |
|---|---:|
| Pagamento original | R$ 100,00 |
| Primeiro estorno | R$ 20,00 |
| Segundo estorno | R$ 30,00 |
| Total devolvido | R$ 50,00 |
| Valor líquido recebido | R$ 50,00 |

O valor total devolvido deverá ser calculado pela soma dos estornos confirmados.

##### Limite de devolução

O total dos estornos não deverá ultrapassar o valor originalmente confirmado.

Para autorizar uma nova solicitação, deverão ser considerados os estornos com os seguintes status:

- PENDENTE.
- PROCESSANDO.
- CONFIRMADO.

Fórmula conceitual:

saldo_disponivel_estorno = valor_original_pagamento - soma_estornos_reservados

Estornos cancelados ou definitivamente não realizados poderão deixar de reservar valores.

Uma falha de comunicação com o provedor não deverá liberar automaticamente o valor enquanto o resultado financeiro permanecer incerto.

##### Controle de concorrência

A criação de estornos deverá utilizar mecanismos transacionais.

O Back-end deverá bloquear o pagamento relacionado antes de calcular o saldo disponível para devolução.

O controle deverá impedir que duas solicitações simultâneas ultrapassem o valor originalmente confirmado.

A confirmação, o cancelamento e a liberação de valores reservados deverão respeitar o mesmo protocolo de consistência.

##### Processamento

Fluxo conceitual:

1. Identificar o pagamento.
2. Validar a autorização da operação.
3. Validar o motivo.
4. Consultar o saldo disponível para devolução.
5. Registrar a solicitação.
6. Processar a devolução.
7. Confirmar o resultado financeiro.
8. Atualizar o status do pagamento.
9. Recalcular a situação financeira do pedido.
10. Registrar a movimentação de caixa quando aplicável.

##### Confirmação do estorno

- O status CONFIRMADO deverá representar uma devolução efetivamente realizada.
- O atributo confirmado_em deverá registrar o instante da confirmação.
- Estornos pendentes não deverão reduzir o valor líquido efetivamente recebido.
- Estornos em processamento não deverão ser tratados como devoluções concluídas.
- A confirmação deverá atualizar a situação financeira do pagamento.
- A confirmação deverá atualizar a situação financeira calculada do pedido.

##### Estornos em dinheiro

- A devolução em dinheiro deverá representar uma saída real do caixa físico.
- A movimentação deverá ser registrada no caixa aberto no momento da devolução.
- O estorno poderá ocorrer em um período diferente do pagamento original.
- O registro deverá preservar a associação com o pagamento original.
- Uma devolução confirmada não deverá gerar mais de uma movimentação de caixa.

##### Estornos eletrônicos

Estornos de pagamentos eletrônicos deverão respeitar as regras do provedor utilizado.

A aplicação deverá aguardar uma confirmação confiável da devolução.

Estornos eletrônicos não deverão gerar automaticamente saídas de dinheiro do caixa físico.

##### Estornos de plataformas externas

A devolução de pagamentos processados por plataformas externas deverá respeitar as regras e informações da respectiva plataforma.

A aplicação não deverá registrar uma devolução externa como concluída sem confirmação adequada.

##### Idempotência

A mesma solicitação de estorno não deverá gerar devoluções duplicadas.

A chave de idempotência e o hash da requisição deverão permitir identificar reenvios e tentativas incompatíveis.

O hash deverá possuir 64 caracteres hexadecimais quando informado.

##### Preservação financeira

- O valor original do pagamento deverá permanecer preservado.
- Estornos confirmados deverão permanecer disponíveis para auditoria.
- O cancelamento do pedido não deverá excluir os registros financeiros.
- A alteração de status não deverá apagar a justificativa da devolução.
- As referências externas deverão permitir conciliação quando disponíveis.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pagamentos | N:1 |
| usuarios | N:0..1 |
| movimentacoes_caixa | 1:0..1 |

Cada estorno deverá pertencer a um único pagamento.

Um estorno poderá estar associado ao administrador responsável.

Um estorno em dinheiro confirmado poderá originar uma movimentação de saída no caixa físico.

### 9.4. TB-22 — repasses_plataformas

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | repasses_plataformas |
| Identificação | TB-22 |
| Módulo | Pagamentos e financeiro |
| Migração | V009 |
| Chave primária | id |
| Chaves estrangeiras | canal_venda_id |
| Quantidade de atributos | 15 |

#### Descrição

Armazena os registros de repasses financeiros realizados ou previstos pelas plataformas externas utilizadas pelo restaurante.

A estrutura permitirá acompanhar valores brutos, taxas, ajustes, valores líquidos, períodos de referência e situações de recebimento.

O controle de repasses será independente do registro de pagamentos individuais dos pedidos.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do repasse |
| canal_venda_id | BIGINT | Sim | — | FK, NN | Plataforma relacionada |
| referencia_externa | VARCHAR(150) | Não | — | UQ COMPOSTA CONDICIONAL | Identificador externo do repasse |
| periodo_inicio | DATE | Sim | — | NN, CK | Data inicial de referência |
| periodo_fim | DATE | Sim | — | NN, CK | Data final de referência |
| valor_bruto | NUMERIC(10,2) | Sim | — | NN, CK | Valor bruto do período |
| valor_taxas | NUMERIC(10,2) | Sim | — | NN, CK | Taxas descontadas pela plataforma |
| valor_ajustes | NUMERIC(10,2) | Sim | 0 | NN | Ajustes positivos ou negativos |
| valor_liquido | NUMERIC(10,2) | Sim | — | NN, CK | Valor líquido do repasse |
| status | VARCHAR(30) | Sim | — | NN, CK | Situação do repasse |
| data_prevista | DATE | Não | — | — | Data prevista para recebimento |
| recebido_em | TIMESTAMPTZ | Não | — | — | Instante de recebimento |
| observacoes | TEXT | Não | — | — | Informações complementares |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos

| Valor | Descrição |
|---|---|
| PREVISTO | Repasse aguardando recebimento |
| RECEBIDO | Repasse recebido e confirmado |
| DIVERGENTE | Repasse com inconsistência identificada |
| CANCELADO | Repasse cancelado |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| canal_venda_id | canais_venda(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação da plataforma

- Todo repasse deverá estar associado a um canal de venda existente.
- O canal deverá possuir classificação EXTERNO.
- Inicialmente, os canais previstos serão iFood e 99Food.
- O Sistema da Loja não deverá possuir repasses de plataforma.
- O Web Site App não deverá possuir repasses de plataforma.
- A referência externa deverá ser única dentro do canal quando informada.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Período de referência

- A data inicial será obrigatória.
- A data final será obrigatória.
- A data final não poderá ser anterior à data inicial.
- O período deverá representar as informações financeiras fornecidas pela plataforma.
- Poderão existir diferentes repasses referentes a períodos distintos.
- Períodos coincidentes não deverão ser tratados automaticamente como duplicidades, pois poderão existir ajustes ou repasses complementares.

##### Valores financeiros

- O valor bruto não poderá ser negativo.
- O valor das taxas não poderá ser negativo.
- O valor dos ajustes poderá ser positivo, negativo ou igual a zero.
- O valor líquido deverá corresponder à composição financeira registrada.
- A modelagem inicial representará repasses de recebimento com valor líquido não negativo.

Fórmula conceitual:

valor_liquido = valor_bruto - valor_taxas + valor_ajustes

Exemplo demonstrativo:

| Informação | Valor |
|---|---:|
| Valor bruto | R$ 1.000,00 |
| Taxas descontadas | R$ 180,00 |
| Ajustes | -R$ 20,00 |
| Valor líquido | R$ 800,00 |

Os valores apresentados são exclusivamente demonstrativos e não representam as taxas contratuais do restaurante.

##### Ajustes financeiros

Os ajustes poderão representar informações como:

- Correções financeiras.
- Compensações.
- Descontos adicionais.
- Créditos concedidos pela plataforma.
- Outras diferenças apresentadas nos demonstrativos.

A origem dos ajustes deverá permanecer identificável por meio das referências e informações complementares disponíveis.

##### Diferença entre pagamento e repasse

O pagamento representa a operação financeira relacionada ao pedido realizado pelo cliente.

O repasse representa a transferência financeira realizada pela plataforma ao restaurante.

Um pedido poderá estar financeiramente pago antes de o restaurante receber o respectivo repasse.

O recebimento de um repasse não deverá gerar um novo pagamento para cada pedido.

O valor do repasse não deverá ser somado novamente ao faturamento dos pedidos.

##### Confirmação de recebimento

- Um repasse previsto deverá permanecer com status PREVISTO.
- O recebimento confirmado deverá atualizar o status para RECEBIDO.
- O atributo recebido_em deverá registrar o instante da confirmação.
- A confirmação deverá considerar informações confiáveis da plataforma ou conferência administrativa.
- A data prevista não deverá confirmar automaticamente o recebimento.

##### Divergências

- Diferenças entre valores previstos e recebidos deverão ser identificadas.
- O status DIVERGENTE deverá permitir acompanhar inconsistências.
- A divergência deverá possuir informações complementares suficientes para conferência.
- O registro não deverá ser excluído para ocultar diferenças financeiras.
- A resolução deverá preservar as informações necessárias à conciliação.

##### Integração com plataformas

A integração automática dependerá das permissões, credenciais e funcionalidades disponibilizadas pelas respectivas plataformas.

O sistema deverá prever a importação ou sincronização das informações financeiras quando tecnicamente autorizada.

As credenciais deverão permanecer protegidas fora dos registros comerciais.

##### Relação com o caixa físico

Repasses recebidos por transferência bancária não deverão gerar automaticamente movimentações no caixa físico.

O controle de repasses deverá permanecer separado das entradas e saídas de dinheiro realizadas no estabelecimento.

##### Limites da modelagem inicial

A estrutura inicial utilizará registros consolidados por período.

Não haverá uma associação física individual entre cada repasse e cada pedido.

Caso seja necessária uma conciliação detalhada por pedido, a estrutura deverá ser avaliada em uma migração futura.

Saldos negativos, débitos bancários e outras operações que não representem repasses de recebimento deverão ser avaliados separadamente.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| canais_venda | N:1 |

Cada repasse deverá pertencer a um canal externo.

Um canal externo poderá possuir vários registros de repasse.

### 9.5. TB-23 — caixas

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | caixas |
| Identificação | TB-23 |
| Módulo | Pagamentos e financeiro |
| Migração | V009 |
| Chave primária | id |
| Chaves estrangeiras | usuario_id |
| Quantidade de atributos | 12 |

#### Descrição

Armazena os registros de abertura, conferência e fechamento do caixa físico do restaurante.

A estrutura permitirá controlar separadamente as operações realizadas durante os períodos de almoço e jantar.

Cada caixa possuirá uma data de referência, um saldo inicial, informações de fechamento e uma situação operacional.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do caixa |
| usuario_id | BIGINT | Sim | — | FK, NN | Administrador responsável |
| data_referencia | DATE | Sim | — | NN, UQ COMPOSTA | Data operacional do caixa |
| periodo | VARCHAR(20) | Sim | — | NN, CK, UQ COMPOSTA | Período de atendimento |
| saldo_inicial | NUMERIC(10,2) | Sim | — | NN, CK | Valor em dinheiro na abertura |
| saldo_esperado | NUMERIC(10,2) | Não | — | CK | Saldo calculado no fechamento |
| saldo_informado | NUMERIC(10,2) | Não | — | CK | Valor contado fisicamente |
| diferenca | NUMERIC(10,2) | Não | — | — | Diferença entre saldo informado e esperado |
| status | VARCHAR(20) | Sim | — | NN, CK | Situação operacional do caixa |
| observacoes | TEXT | Não | — | — | Informações complementares |
| aberto_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de abertura |
| fechado_em | TIMESTAMPTZ | Não | — | — | Instante de fechamento |

#### Valores permitidos — Período

| Valor | Descrição |
|---|---|
| ALMOCO | Caixa correspondente ao almoço |
| JANTAR | Caixa correspondente ao jantar |

#### Valores permitidos — Status

| Valor | Descrição |
|---|---|
| ABERTO | Caixa disponível para movimentações |
| FECHADO | Caixa encerrado e conferido |

#### Chave estrangeira

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| usuario_id | usuarios(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação do caixa

- Todo caixa deverá possuir um identificador único.
- Todo caixa deverá estar associado ao administrador responsável.
- A data de referência será obrigatória.
- O período deverá possuir um valor permitido.
- O saldo inicial não poderá ser negativo.
- O status deverá possuir um valor permitido.
- A combinação entre data_referencia e periodo deverá ser única.
- Os registros históricos não deverão ser excluídos fisicamente.

##### Separação por período

O controle de caixa será realizado separadamente para almoço e jantar.

Exemplo:

| Data de referência | Período | Caixa |
|---|---|---|
| 16/12/2026 | ALMOCO | Caixa do almoço |
| 16/12/2026 | JANTAR | Caixa do jantar |

Cada período deverá possuir seu próprio registro.

O fechamento do almoço não deverá ser substituído pela abertura do jantar.

##### Unicidade operacional

- Somente um caixa poderá permanecer aberto simultaneamente.
- Cada data poderá possuir no máximo um caixa de almoço.
- Cada data poderá possuir no máximo um caixa de jantar.
- A abertura de um novo caixa deverá verificar a existência de outro caixa aberto.
- A unicidade deverá ser protegida por restrições e índices do banco de dados.
- A criação simultânea de caixas não deverá permitir registros abertos duplicados.

##### Abertura de caixa

A abertura deverá registrar:

- Administrador responsável.
- Data operacional.
- Período de atendimento.
- Saldo inicial em dinheiro.
- Instante da abertura.
- Observações, quando necessárias.

O saldo inicial representará a quantia disponível fisicamente no caixa no momento da abertura.

O saldo inicial não deverá ser contabilizado como faturamento.

O saldo inicial também não deverá ser registrado novamente como uma movimentação de suprimento.

##### Transferência entre períodos

O valor mantido fisicamente após o fechamento de um período poderá ser utilizado como saldo inicial do próximo período.

O valor deverá ser conferido e informado durante a abertura do novo caixa.

A transferência não deverá ser contabilizada como uma nova venda.

A modelagem inicial não realizará transferência automática de saldo entre caixas.

##### Movimentações permitidas

Durante a abertura, o caixa poderá receber movimentações dos seguintes tipos:

- RECEBIMENTO.
- SUPRIMENTO.
- SANGRIA.
- ESTORNO.

As movimentações deverão representar entradas e saídas reais de dinheiro.

##### Cálculo do saldo esperado

Fórmula:

saldo_esperado = saldo_inicial + recebimentos + suprimentos - sangrias - estornos

Exemplo:

| Informação | Valor |
|---|---:|
| Saldo inicial | R$ 100,00 |
| Recebimentos em dinheiro | R$ 350,00 |
| Suprimentos | R$ 50,00 |
| Sangrias | R$ 120,00 |
| Estornos em dinheiro | R$ 30,00 |
| Saldo esperado | R$ 350,00 |

Enquanto o caixa estiver aberto, o saldo esperado poderá ser calculado dinamicamente.

No fechamento, o valor calculado deverá ser preservado no atributo saldo_esperado.

##### Conferência física

O atributo saldo_informado representará o valor efetivamente contado pelo administrador no momento do fechamento.

A diferença deverá ser calculada pela seguinte fórmula:

diferenca = saldo_informado - saldo_esperado

| Resultado | Interpretação |
|---|---|
| Igual a zero | Caixa conferido sem diferença |
| Maior que zero | Sobra de dinheiro |
| Menor que zero | Falta de dinheiro |

A diferença não deverá ser interpretada automaticamente como lucro ou prejuízo comercial.

##### Fechamento de caixa

O fechamento deverá realizar as seguintes operações:

1. Identificar o caixa aberto.
2. Impedir novas movimentações simultâneas durante a conferência.
3. Consultar as movimentações confirmadas.
4. Calcular o saldo esperado.
5. Registrar o saldo contado fisicamente.
6. Calcular a diferença.
7. Registrar observações, quando necessárias.
8. Atualizar o status para FECHADO.
9. Registrar o instante de fechamento.

As operações deverão ocorrer de forma transacional.

##### Consistência do fechamento

- Caixas abertos deverão possuir fechado_em nulo.
- Caixas fechados deverão possuir fechado_em preenchido.
- Caixas fechados deverão possuir saldo_esperado preenchido.
- Caixas fechados deverão possuir saldo_informado preenchido.
- Caixas fechados deverão possuir diferenca preenchida.
- O instante de fechamento não poderá ser anterior à abertura.
- O saldo informado não poderá ser negativo.
- O saldo esperado deverá ser compatível com as movimentações registradas.
- A diferença deverá corresponder ao saldo informado menos o saldo esperado.

##### Divergências de caixa

Quando houver diferença entre o saldo esperado e o saldo informado, o sistema deverá apresentar a divergência.

A divergência deverá permanecer registrada.

O administrador deverá possuir condições de informar observações sobre a diferença.

O sistema não deverá alterar automaticamente as movimentações para eliminar uma divergência.

##### Caixa fechado

- Caixas fechados não deverão receber novas movimentações.
- Os valores de fechamento deverão permanecer preservados.
- A modelagem inicial não permitirá reabertura comum de caixas fechados.
- Correções excepcionais deverão utilizar procedimentos controlados e auditáveis.
- Não deverão ser realizadas alterações diretas para ocultar inconsistências históricas.

##### Pagamentos eletrônicos

Pagamentos via Pix, cartões, vales e vouchers não deverão aumentar diretamente o saldo físico em dinheiro.

Esses pagamentos deverão permanecer disponíveis nos relatórios financeiros por meio da tabela pagamentos.

O controle do caixa físico não deverá ser confundido com o total de vendas do restaurante.

##### Controle de concorrência

A abertura, as movimentações e o fechamento deverão utilizar transações.

O Back-end deverá garantir que uma movimentação não seja inserida após a confirmação do fechamento.

Operações que alterem o saldo físico deverão utilizar um protocolo consistente de bloqueio do caixa.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| usuarios | N:1 |
| movimentacoes_caixa | 1:0..N |

Cada caixa deverá possuir um administrador responsável.

Um caixa poderá possuir várias movimentações financeiras.

### 9.6. TB-24 — movimentacoes_caixa

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | movimentacoes_caixa |
| Identificação | TB-24 |
| Módulo | Pagamentos e financeiro |
| Migração | V009 |
| Chave primária | id |
| Chaves estrangeiras | caixa_id, pagamento_id, estorno_pagamento_id |
| Quantidade de atributos | 8 |

#### Descrição

Armazena as entradas e saídas de dinheiro realizadas durante o período de abertura de um caixa.

A estrutura permitirá identificar os recebimentos em dinheiro, suprimentos, sangrias e devoluções financeiras realizadas fisicamente.

As movimentações serão utilizadas no cálculo do saldo esperado e na conferência do fechamento.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da movimentação |
| caixa_id | BIGINT | Sim | — | FK, NN | Caixa relacionado |
| pagamento_id | BIGINT | Não | — | FK, UQ CONDICIONAL | Pagamento que originou o recebimento |
| estorno_pagamento_id | BIGINT | Não | — | FK, UQ CONDICIONAL | Estorno que originou a devolução |
| tipo_movimentacao | VARCHAR(30) | Sim | — | NN, CK | Classificação da movimentação |
| valor | NUMERIC(10,2) | Sim | — | NN, CK | Valor movimentado |
| descricao | VARCHAR(255) | Não | — | — | Descrição da operação |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de registro |

#### Valores permitidos

| Valor | Natureza | Descrição |
|---|---|---|
| RECEBIMENTO | Entrada | Pagamento recebido em dinheiro |
| SUPRIMENTO | Entrada | Adição de dinheiro ao caixa |
| SANGRIA | Saída | Retirada de dinheiro do caixa |
| ESTORNO | Saída | Devolução financeira em dinheiro |

#### Chaves estrangeiras

| Atributo | Referência | ON DELETE | ON UPDATE |
|---|---|---|---|
| caixa_id | caixas(id) | RESTRICT | RESTRICT |
| pagamento_id | pagamentos(id) | RESTRICT | RESTRICT |
| estorno_pagamento_id | estornos_pagamento(id) | RESTRICT | RESTRICT |

#### Restrições e regras complementares

##### Identificação da movimentação

- Toda movimentação deverá possuir um identificador único.
- Toda movimentação deverá estar associada a um caixa existente.
- O valor deverá ser maior que zero.
- O tipo deverá possuir um valor permitido.
- A natureza de entrada ou saída será determinada pelo tipo.
- Não deverão ser utilizados valores negativos para representar saídas.
- Movimentações confirmadas não deverão ser excluídas fisicamente.

##### Associação conforme o tipo

| Tipo | pagamento_id | estorno_pagamento_id |
|---|---|---|
| RECEBIMENTO | Obrigatório | Nulo |
| SUPRIMENTO | Nulo | Nulo |
| SANGRIA | Nulo | Nulo |
| ESTORNO | Nulo | Obrigatório |

A consistência entre o tipo e os atributos de referência deverá ser protegida por restrições do banco de dados.

As validações relacionadas ao estado de outros registros deverão ser realizadas pelo Back-end.

##### Recebimentos

O tipo RECEBIMENTO será utilizado para registrar valores efetivamente recebidos em dinheiro.

- O pagamento deverá estar confirmado.
- A forma de pagamento deverá corresponder a dinheiro.
- A movimentação deverá estar associada ao pagamento.
- O valor deverá corresponder ao valor efetivamente destinado ao pagamento.
- O troco não deverá ser contabilizado como uma entrada adicional.
- Cada pagamento deverá gerar no máximo uma movimentação de recebimento.
- A confirmação do pagamento e o registro da movimentação deverão permanecer consistentes.

Exemplo:

| Informação | Valor |
|---|---:|
| Valor da parcela em dinheiro | R$ 40,00 |
| Dinheiro entregue pelo cliente | R$ 50,00 |
| Troco devolvido | R$ 10,00 |
| Recebimento registrado | R$ 40,00 |

##### Suprimentos

O tipo SUPRIMENTO será utilizado para registrar a entrada de dinheiro que não representa um pagamento de pedido.

Poderá ser utilizado para reforçar a disponibilidade de dinheiro para troco.

- O valor deverá ser maior que zero.
- A descrição deverá identificar a finalidade.
- A operação deverá ser autorizada pelo administrador.
- O valor deverá aumentar o saldo físico do caixa.
- O suprimento não deverá ser contabilizado como venda.
- O saldo inicial não deverá ser duplicado como suprimento.

##### Sangrias

O tipo SANGRIA será utilizado para registrar retiradas de dinheiro do caixa físico.

- O valor deverá ser maior que zero.
- A descrição deverá identificar a finalidade.
- A operação deverá ser autorizada pelo administrador.
- O valor deverá reduzir o saldo físico do caixa.
- A sangria não deverá ser contabilizada automaticamente como despesa operacional.
- A retirada deverá considerar a disponibilidade física e contábil de dinheiro.

##### Estornos em dinheiro

O tipo ESTORNO será utilizado para registrar devoluções financeiras realizadas em dinheiro.

- O estorno deverá estar confirmado.
- A devolução deverá corresponder a uma saída real de dinheiro.
- A movimentação deverá estar associada ao registro de estorno.
- O valor deverá corresponder ao valor efetivamente devolvido.
- Cada estorno deverá gerar no máximo uma movimentação de caixa.
- A movimentação deverá pertencer ao caixa aberto no momento da devolução.
- Estornos eletrônicos não deverão gerar automaticamente movimentações no caixa físico.

##### Prevenção de duplicidade

A associação com pagamento_id deverá possuir unicidade quando informada.

A associação com estorno_pagamento_id deverá possuir unicidade quando informada.

Essas restrições deverão impedir que uma mesma confirmação financeira produza múltiplas movimentações.

O Back-end deverá utilizar transações para preservar a consistência entre os registros.

##### Caixa aberto

- Toda nova movimentação deverá estar associada a um caixa aberto.
- A movimentação não deverá ser registrada em um caixa fechado.
- O período do caixa deverá representar o momento da operação financeira.
- A data do pedido não deverá determinar automaticamente o caixa da movimentação.
- Um pagamento de pedido anterior poderá ser recebido em um caixa posterior.
- Um estorno poderá ocorrer em um caixa diferente do recebimento original.

##### Ausência de caixa aberto

Operações físicas em dinheiro que dependam do registro de caixa deverão exigir a existência de um caixa aberto.

O Sistema da Loja deverá informar a necessidade de abertura do caixa quando aplicável.

A criação de um pedido com pagamento em dinheiro ainda pendente não deverá ser confundida com o recebimento efetivo do valor.

Pagamentos eletrônicos não deverão ser bloqueados exclusivamente pela ausência de caixa físico aberto.

##### Controle de saldo

As movimentações deverão ser utilizadas no cálculo dinâmico do saldo esperado.

| Tipo | Efeito no saldo |
|---|---|
| RECEBIMENTO | Adição |
| SUPRIMENTO | Adição |
| SANGRIA | Subtração |
| ESTORNO | Subtração |

O saldo inicial deverá ser obtido na tabela caixas.

As movimentações não deverão duplicar o valor do saldo inicial.

##### Controle de concorrência

- A criação de movimentações deverá utilizar transações.
- O Back-end deverá verificar e bloquear o caixa relacionado.
- O status do caixa deverá ser revalidado antes da confirmação.
- O fechamento deverá utilizar o mesmo protocolo de bloqueio.
- As operações não deverão permitir movimentações posteriores ao fechamento.
- Saídas simultâneas deverão considerar o saldo disponível.

##### Preservação do histórico

A tabela será utilizada como registro histórico de movimentações.

A modelagem inicial não possuirá o atributo atualizado_em.

Movimentações confirmadas deverão permanecer preservadas.

Correções deverão utilizar procedimentos financeiros autorizados, com justificativa e rastreabilidade.

Não deverão ser realizadas alterações diretas nos valores históricos para ajustar artificialmente o saldo.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| caixas | N:1 |
| pagamentos | 0..1:0..1 |
| estornos_pagamento | 0..1:0..1 |

Cada movimentação deverá pertencer a um único caixa.

Uma movimentação poderá estar associada a um pagamento ou a um estorno, conforme seu tipo.

Movimentações de suprimento e sangria não possuirão associação direta com pagamentos ou estornos.

### 9.7. Integração financeira entre os canais de venda

#### Sistema da Loja

O Sistema da Loja deverá permitir:

- Registrar pagamentos no atendimento.
- Registrar pagamentos divididos.
- Confirmar recebimentos autorizados.
- Consultar pagamentos on-line.
- Acompanhar pagamentos externos.
- Calcular troco.
- Solicitar estornos.
- Consultar devoluções financeiras.
- Abrir e fechar caixas.
- Registrar suprimentos e sangrias.
- Consultar repasses das plataformas.
- Acompanhar indicadores financeiros.

#### Web Site App

O Web Site App deverá permitir:

- Selecionar formas de pagamento disponíveis.
- Utilizar pagamentos on-line quando habilitados.
- Selecionar pagamentos no atendimento.
- Dividir pagamentos conforme as opções suportadas.
- Informar necessidade de troco.
- Consultar a situação financeira do pedido.
- Receber atualizações de confirmação.
- Acompanhar devoluções quando aplicáveis.

A disponibilização de cada funcionalidade dependerá da implementação, da segurança e das integrações financeiras autorizadas.

#### Plataformas externas

As operações relacionadas ao iFood e ao 99Food deverão preservar as informações financeiras fornecidas pelas plataformas.

O sistema deverá distinguir:

- Valor comercial do pedido.
- Pagamento realizado pelo cliente.
- Taxas da plataforma.
- Ajustes financeiros.
- Repasse previsto.
- Repasse efetivamente recebido.

A integração automática será priorizada, condicionada às permissões e aos recursos disponibilizados pelas plataformas.

### 9.8. Regras de descontos e promoções

O sistema não permitirá a aplicação livre de descontos manuais pelo administrador.

Os descontos deverão resultar de regras comerciais autorizadas ou de informações provenientes das plataformas externas.

A promoção da Marmita do Dia deverá ser calculada conforme as regras definidas no módulo de cardápio e promoções.

Os valores deverão ser preservados nos itens e pedidos correspondentes.

O módulo financeiro deverá utilizar o valor final calculado pelo Back-end.

Não deverá existir um atributo motivo_desconto destinado à aplicação de descontos manuais.

Alterações autorizadas nos pedidos deverão gerar recálculos consistentes e preservar o histórico financeiro.

### 9.9. Indicadores financeiros do Dashboard

O Dashboard deverá utilizar informações provenientes dos diferentes módulos do banco de dados.

Os indicadores deverão possuir critérios de cálculo claramente definidos.

| Indicador | Origem principal |
|---|---|
| Valor dos pedidos | pedidos |
| Pagamentos confirmados | pagamentos |
| Pagamentos pendentes | pagamentos |
| Valores estornados | estornos_pagamento |
| Valores líquidos recebidos | pagamentos e estornos_pagamento |
| Recebimentos por forma de pagamento | pagamentos e formas_pagamento |
| Repasses previstos | repasses_plataformas |
| Repasses recebidos | repasses_plataformas |
| Taxas das plataformas | repasses_plataformas |
| Saldo físico do caixa | caixas e movimentacoes_caixa |
| Suprimentos | movimentacoes_caixa |
| Sangrias | movimentacoes_caixa |
| Divergências de fechamento | caixas |

#### Separação dos indicadores

O valor dos pedidos não deverá ser confundido com o valor efetivamente recebido.

Os pagamentos recebidos não deverão ser confundidos com o saldo físico do caixa.

Os repasses não deverão ser contabilizados novamente como novas vendas.

Os suprimentos não deverão ser contabilizados como faturamento.

As sangrias não deverão ser classificadas automaticamente como despesas comerciais.

O valor líquido recebido não deverá ser apresentado como lucro.

O cálculo de lucro exigirá informações adicionais sobre custos, despesas e demais obrigações financeiras.

#### Filtros e períodos

Os indicadores deverão permitir consultas por:

- Data.
- Intervalo de datas.
- Período de almoço ou jantar.
- Canal de venda.
- Forma de pagamento.
- Situação financeira.

A classificação temporal deverá considerar a natureza do indicador.

As vendas deverão considerar as datas comerciais dos pedidos.

Os recebimentos deverão considerar os instantes de confirmação dos pagamentos.

Os estornos deverão considerar os instantes de confirmação das devoluções.

Os repasses deverão considerar seus períodos de referência ou datas de recebimento.

Os caixas deverão considerar suas datas operacionais e períodos.

O fuso horário operacional será obtido na configuração da loja.

### 9.10. Exemplos de operações financeiras

#### Exemplo 1 — Pagamento integral

| Informação | Valor |
|---|---:|
| Valor total do pedido | R$ 45,00 |
| Pagamento Pix confirmado | R$ 45,00 |
| Saldo restante | R$ 0,00 |

Situação financeira: PAGO.

#### Exemplo 2 — Pagamento parcial

| Informação | Valor |
|---|---:|
| Valor total do pedido | R$ 80,00 |
| Pagamento confirmado | R$ 30,00 |
| Saldo restante | R$ 50,00 |

Situação financeira: PARCIALMENTE_PAGO.

#### Exemplo 3 — Pagamento dividido

| Forma de pagamento | Valor |
|---|---:|
| Pix | R$ 25,00 |
| Dinheiro | R$ 20,00 |
| Cartão de crédito | R$ 35,00 |
| Total confirmado | R$ 80,00 |

Valor total do pedido: R$ 80,00.

Situação financeira: PAGO.

Somente R$ 20,00 deverão ser contabilizados como recebimento no caixa físico.

#### Exemplo 4 — Pagamento dividido com troco

| Informação | Valor |
|---|---:|
| Valor total do pedido | R$ 70,00 |
| Parcela Pix | R$ 40,00 |
| Parcela em dinheiro | R$ 30,00 |
| Dinheiro entregue | R$ 50,00 |
| Troco | R$ 20,00 |

O valor recebido no caixa físico será R$ 30,00.

#### Exemplo 5 — Estorno parcial

| Informação | Valor |
|---|---:|
| Pagamento original | R$ 90,00 |
| Estorno confirmado | R$ 20,00 |
| Valor líquido recebido | R$ 70,00 |

Status do pagamento: PARCIALMENTE_ESTORNADO.

A situação financeira geral dependerá do valor atualizado do pedido e das obrigações de devolução existentes.

#### Exemplo 6 — Pedido cancelado com pagamento confirmado

| Informação | Valor |
|---|---:|
| Valor anteriormente recebido | R$ 50,00 |
| Estorno confirmado | R$ 0,00 |
| Valor a devolver | R$ 50,00 |

Status operacional: CANCELADO.

Situação financeira: REEMBOLSO_PENDENTE.

#### Exemplo 7 — Devolução integral confirmada

| Informação | Valor |
|---|---:|
| Pagamento original | R$ 50,00 |
| Estorno confirmado | R$ 50,00 |
| Valor líquido recebido | R$ 0,00 |

Status do pagamento: ESTORNADO.

Situação financeira do pedido cancelado: ESTORNADO.

#### Exemplo 8 — Repasse externo

| Informação | Valor |
|---|---:|
| Valor bruto | R$ 1.000,00 |
| Taxas | R$ 180,00 |
| Ajustes | -R$ 20,00 |
| Valor líquido | R$ 800,00 |

O repasse deverá ser acompanhado separadamente dos pagamentos dos pedidos.

#### Exemplo 9 — Fechamento sem divergência

| Informação | Valor |
|---|---:|
| Saldo inicial | R$ 100,00 |
| Recebimentos | R$ 350,00 |
| Suprimentos | R$ 50,00 |
| Sangrias | R$ 120,00 |
| Estornos | R$ 30,00 |
| Saldo esperado | R$ 350,00 |
| Saldo informado | R$ 350,00 |
| Diferença | R$ 0,00 |

Resultado: caixa conferido sem divergência.

#### Exemplo 10 — Fechamento com falta de dinheiro

| Informação | Valor |
|---|---:|
| Saldo esperado | R$ 350,00 |
| Saldo informado | R$ 340,00 |
| Diferença | -R$ 10,00 |

Resultado: falta de R$ 10,00.

#### Exemplo 11 — Fechamento com sobra de dinheiro

| Informação | Valor |
|---|---:|
| Saldo esperado | R$ 350,00 |
| Saldo informado | R$ 360,00 |
| Diferença | R$ 10,00 |

Resultado: sobra de R$ 10,00.

### 9.11. Segurança financeira

As operações financeiras deverão respeitar as regras de autenticação, autorização, integridade e proteção de dados estabelecidas para o Lelé Conecta.

O sistema deverá:

- Validar operações financeiras no Back-end.
- Impedir alterações não autorizadas.
- Preservar os registros confirmados.
- Utilizar mecanismos de idempotência.
- Validar notificações externas.
- Proteger credenciais de integração.
- Evitar armazenamento de dados bancários sensíveis.
- Utilizar comunicação protegida em produção.
- Registrar informações necessárias à auditoria.
- Utilizar transações para operações relacionadas.
- Controlar concorrência em pagamentos e estornos.
- Respeitar os requisitos aplicáveis de proteção de dados.

As credenciais dos provedores deverão ser armazenadas em configurações protegidas e não deverão ser incluídas no repositório do projeto.

### 9.12. Resumo do módulo

| Identificação | Tabela | Atributos | Chaves estrangeiras |
|---|---|---:|---:|
| TB-19 | formas_pagamento | 9 | 0 |
| TB-20 | pagamentos | 17 | 2 |
| TB-21 | estornos_pagamento | 12 | 2 |
| TB-22 | repasses_plataformas | 15 | 1 |
| TB-23 | caixas | 12 | 1 |
| TB-24 | movimentacoes_caixa | 8 | 3 |
| Total | 6 tabelas | 73 | 9 |

A tabela formas_pagamento deverá ser criada antes da tabela pagamentos.

A tabela pagamentos deverá ser criada antes da tabela estornos_pagamento.

A tabela caixas deverá ser criada antes da tabela movimentacoes_caixa.

A tabela movimentacoes_caixa dependerá também das tabelas pagamentos e estornos_pagamento.

A tabela repasses_plataformas dependerá da tabela canais_venda.

Os pagamentos serão independentes do status operacional dos pedidos.

Os estornos preservarão os valores originais dos pagamentos.

Os repasses serão controlados separadamente dos pagamentos individuais.

O caixa físico será separado entre almoço e jantar.

Os provedores financeiros, as integrações externas e os procedimentos operacionais excepcionais ainda deverão ser definidos e validados durante a implementação.

As restrições complementares, os índices, os triggers e as views serão implementados nas migrações correspondentes.

A estrutura apresentada corresponde à modelagem planejada e deverá ser validada durante a implementação física e os testes.

### 9.13. Complementações técnicas e funcionais

As complementações apresentadas nesta seção correspondem aos apontamentos AT-12, AT-13, AT-14, AT-15 e AT-16, aprovados durante a auditoria técnica e funcional da modelagem do banco de dados.

Também serão consideradas as complementações do apontamento AT-05 relacionadas à idempotência das operações financeiras.

Essas definições reforçam a integridade dos pagamentos, a prevenção de cobranças duplicadas, o controle das devoluções, a consistência do caixa físico e o acompanhamento dos repasses das plataformas externas.

#### 9.13.1. Controle de pagamentos simultâneos — AT-12

O Lelé Conecta deverá permitir o registro de múltiplos pagamentos associados a um mesmo pedido, respeitando o valor comercial devido e as condições financeiras da operação.

O sistema deverá impedir que solicitações simultâneas produzam cobranças indevidas, pagamentos duplicados ou inconsistências no saldo financeiro do pedido.

##### Pagamentos divididos

Os pagamentos divididos deverão ser permitidos tanto no Sistema da Loja quanto no Web Site App.

Cada parcela deverá possuir um registro independente na tabela pagamentos.

Cada registro deverá identificar sua forma de pagamento, modalidade, valor, situação financeira e demais informações necessárias ao processamento.

A divisão do pagamento não deverá modificar o valor comercial do pedido.

A disponibilidade de cada forma e modalidade de pagamento deverá respeitar as integrações efetivamente implementadas.

##### Modalidades de pagamento

| Modalidade | Finalidade |
|---|---|
| NO_ATENDIMENTO | Pagamento realizado presencialmente, na retirada ou na entrega |
| ONLINE | Pagamento processado por integração financeira |
| PLATAFORMA | Pagamento processado ou controlado por uma plataforma externa |

A modalidade de pagamento não deverá ser confundida com a forma de pagamento.

Uma mesma forma poderá ser utilizada em diferentes modalidades, desde que exista suporte operacional e técnico.

##### Controle dos valores financeiros

O Back-end deverá considerar separadamente:

- Valor total atualizado do pedido.
- Valor bruto dos pagamentos efetivamente confirmados.
- Valor dos estornos efetivamente confirmados.
- Valor líquido recebido.
- Valor das tentativas pendentes que ainda possam ser confirmadas.
- Saldo financeiro a receber.
- Valor disponível para novas tentativas de pagamento.
- Eventuais obrigações de devolução.

Os pagamentos recusados ou definitivamente cancelados sem recebimento não deverão ser considerados valores recebidos.

Os pagamentos pendentes não deverão ser considerados recebimentos confirmados.

Entretanto, as tentativas pendentes que ainda possam ser confirmadas deverão reservar parte do valor disponível para novas cobranças.

##### Cálculo dos valores recebidos

Formula:

valor_liquido_recebido = valor_bruto_confirmado - estornos_confirmados

O valor bruto confirmado deverá considerar o valor original dos pagamentos efetivamente recebidos, inclusive aqueles que posteriormente sofreram estornos totais ou parciais.

Os estornos deverão ser descontados uma única vez.

O sistema não deverá excluir um pagamento estornado do valor bruto e descontar novamente o respectivo estorno.

##### Cálculo do saldo a receber

Formula:

saldo_a_receber = maximo(0, valor_devido - valor_liquido_recebido)

Para pedidos comercialmente válidos, o valor devido deverá corresponder ao valor_total atualizado.

Para pedidos cancelados integralmente, o valor devido deverá ser considerado igual a zero, preservando o valor comercial histórico do pedido.

O saldo a receber não deverá possuir valor negativo.

Eventuais recebimentos superiores ao valor devido deverão ser tratados como obrigações de devolução.

##### Cálculo do valor disponível para novas cobranças

Formula:

valor_disponivel = maximo(0, valor_devido - valor_liquido_recebido - pagamentos_pendentes_reservados)

O cálculo deverá considerar somente as tentativas pendentes que ainda possuam possibilidade efetiva de confirmação.

Uma tentativa não deverá ser considerada definitivamente encerrada apenas porque o Front-end deixou de aguardar sua resposta.

O encerramento deverá respeitar a confirmação do provedor ou o procedimento operacional correspondente.

##### Exemplo de pagamentos divididos

Considere um pedido no valor de R$ 80,00.

| Componente | Valor |
|---|---:|
| Valor total do pedido | R$ 80,00 |
| Pagamento em Pix confirmado | R$ 30,00 |
| Pagamento em cartão confirmado | R$ 20,00 |
| Valor líquido recebido | R$ 50,00 |
| Saldo a receber | R$ 30,00 |

Caso exista uma tentativa pendente de pagamento no valor de R$ 20,00, somente R$ 10,00 deverão permanecer disponíveis para novas cobranças.

Os valores apresentados são exclusivamente demonstrativos.

##### Controle de concorrência

A consulta prévia do saldo financeiro não deverá ser considerada suficiente para garantir a criação de um novo pagamento.

O Back-end deverá proteger o registro do pedido contra operações financeiras simultâneas incompatíveis.

A estratégia inicial deverá utilizar bloqueio pessimista do registro correspondente na tabela pedidos.

Após a obtenção do bloqueio, o Back-end deverá consultar novamente os pagamentos e estornos relevantes.

A validação deverá considerar os valores confirmados e as tentativas pendentes que ainda possam ser concluídas.

A criação de uma nova tentativa deverá ocorrer somente quando houver saldo disponível suficiente.

As operações de alteração comercial, confirmação de pagamentos e solicitação de estornos deverão utilizar uma estratégia de concorrência compatível.

##### Idempotência dos pagamentos — AT-05

Cada operação de pagamento deverá possuir uma chave de idempotência própria.

Os atributos chave_idempotencia e requisicao_hash deverão ser obrigatórios na tabela pagamentos.

A chave deverá utilizar o tipo UUID e possuir proteção contra duplicidade.

O hash deverá utilizar a representação hexadecimal de um SHA-256 calculado pelo Back-end.

O hash deverá considerar os dados relevantes da solicitação, incluindo:

- Identificação do pedido.
- Forma de pagamento.
- Modalidade de pagamento.
- Valor solicitado.
- Provedor de pagamento, quando aplicável.
- Informações comerciais relevantes para a operação.

O hash original deverá permanecer preservado após a criação do registro.

A repetição de uma solicitação com a mesma chave e o mesmo hash deverá recuperar o resultado da operação anteriormente registrada.

A reutilização da mesma chave com dados diferentes deverá ser rejeitada.

Uma nova tentativa financeira deverá possuir uma nova chave.

Uma falha de comunicação não deverá provocar automaticamente a geração de uma nova tentativa.

A recuperação dos dados deverá respeitar as regras de autenticação e autorização.

##### Integração com provedores financeiros

As chamadas aos provedores financeiros não deverão permanecer dentro de transações prolongadas do PostgreSQL.

O Back-end deverá registrar a intenção financeira e utilizar mecanismos adequados de idempotência e recuperação de falhas.

A confirmação do pagamento deverá ocorrer conforme as informações confiáveis disponibilizadas pelo provedor.

O identificador interno do pagamento não deverá ser confundido com sua referência externa.

As referências externas deverão ser protegidas contra duplicidade dentro do contexto do provedor correspondente.

A integração deverá considerar a possibilidade de falhas temporárias, respostas desconhecidas e notificações repetidas.

##### Confirmação automática do Pix

A confirmação automática do Pix deverá depender de uma integração financeira autorizada.

O sistema não deverá considerar um pagamento confirmado apenas porque o cliente informou que realizou a transferência.

A apresentação de um comprovante não deverá substituir automaticamente a confirmação do provedor.

Quando houver integração disponível, a confirmação deverá utilizar notificações autenticadas ou consultas confiáveis ao serviço financeiro.

A notificação deverá ser validada quanto à origem, referência, valor e correspondência com a operação registrada.

Notificações repetidas não deverão produzir novos pagamentos.

##### Pagamentos por cartões

Os pagamentos on-line por cartões deverão utilizar mecanismos seguros disponibilizados pelos provedores financeiros.

O Lelé Conecta não deverá armazenar:

- Número completo do cartão.
- Código de segurança.
- Senhas bancárias.
- Credenciais privadas do provedor.
- Dados confidenciais desnecessários ao processamento.

A estratégia de integração deverá priorizar mecanismos de tokenização ou páginas de pagamento disponibilizadas pelo provedor.

##### Confirmações tardias

O Back-end deverá considerar a possibilidade de uma tentativa financeira ser confirmada após o encerramento da espera pelo cliente.

Uma tentativa pendente não deverá liberar automaticamente seu valor reservado enquanto ainda puder ser confirmada.

Quando uma confirmação tardia ocorrer, o sistema deverá registrar o resultado financeiro efetivamente recebido.

Caso o pedido já esteja cancelado ou não possua saldo suficiente, o valor excedente deverá ser identificado como uma obrigação de devolução.

O recebimento efetivamente confirmado não deverá ser ignorado ou descartado para preservar artificialmente o saldo do pedido.

A estratégia de expiração, cancelamento e recuperação deverá respeitar as características do provedor financeiro.

##### Controle do troco

Somente pagamentos em dinheiro deverão permitir troco na configuração inicial.

O atributo valor deverá representar o montante efetivamente destinado ao pagamento do pedido.

O atributo troco_para deverá representar o valor em dinheiro informado pelo cliente.

O atributo valor_troco deverá representar a diferença entre o dinheiro entregue e o valor destinado ao pagamento.

Formula:

valor_troco = troco_para - valor

Quando houver solicitação de troco, o valor informado deverá ser igual ou superior ao valor destinado ao pagamento em dinheiro.

Em pagamentos divididos, o cálculo deverá considerar somente a parcela correspondente ao dinheiro.

O valor do troco não deverá ser considerado faturamento, desconto ou estorno.

#### 9.13.2. Complementação da situação financeira — AT-13

A situação financeira do pedido deverá ser calculada com base nos registros comerciais e financeiros existentes.

O estado operacional do pedido não deverá ser confundido com sua situação financeira.

Um pedido poderá estar em preparo e possuir pagamento pendente.

Um pedido poderá estar concluído e ainda apresentar uma pendência financeira que deverá ser identificada e tratada.

Um pedido cancelado poderá possuir pagamentos confirmados aguardando devolução.

##### Independência entre estados

O atributo status da tabela pedidos deverá representar exclusivamente a situação operacional do pedido.

O atributo status da tabela pagamentos deverá representar a situação individual de cada operação financeira.

A situação financeira consolidada do pedido deverá ser derivada dos pagamentos, estornos e valores comerciais correspondentes.

Não será necessário acrescentar um atributo independente de situação financeira na tabela pedidos.

##### Situações financeiras consolidadas

| Situação | Finalidade |
|---|---|
| PENDENTE | Pedido com valor devido e sem recebimento líquido |
| PARCIALMENTE_PAGO | Pedido com recebimento líquido inferior ao valor devido |
| PAGO | Pedido com valor devido integralmente recebido ou sem valor a cobrar |
| ESTORNADO | Pedido cancelado com devolução integral dos recebimentos |
| REEMBOLSO_PENDENTE | Pedido com obrigação financeira de devolução |
| CANCELADO_SEM_PAGAMENTO | Pedido cancelado sem recebimento financeiro confirmado |

A situação ESTORNADO deverá considerar a existência de recebimentos anteriores efetivamente devolvidos.

Um pedido cancelado que nunca recebeu pagamentos não deverá ser classificado como ESTORNADO.

##### Cálculo da obrigação de devolução

Formula:

valor_a_devolver = maximo(0, valor_liquido_recebido - valor_devido)

O valor devido deverá ser considerado igual a zero quando o pedido estiver integralmente cancelado.

O valor comercial original deverá permanecer preservado na tabela pedidos.

A obrigação de devolução poderá existir tanto em pedidos cancelados quanto em pedidos que sofreram reduções comerciais autorizadas.

##### Redução do valor de um pedido

A alteração autorizada dos itens poderá reduzir o valor total de um pedido anteriormente pago.

O Back-end deverá identificar a diferença entre o valor líquido recebido e o novo valor comercial devido.

Exemplo:

| Componente | Valor |
|---|---:|
| Valor original do pedido | R$ 80,00 |
| Valor recebido | R$ 80,00 |
| Valor atualizado do pedido | R$ 60,00 |
| Valor a devolver | R$ 20,00 |

Nesse cenário, o pedido não deverá ser considerado simplesmente PAGO enquanto existir uma obrigação de devolução.

A situação financeira deverá corresponder a REEMBOLSO_PENDENTE.

Após a confirmação do estorno de R$ 20,00, o valor líquido recebido será igual a R$ 60,00.

O pedido poderá retornar à situação financeira PAGO.

##### Aumento do valor de um pedido

Quando uma alteração autorizada aumentar o valor total de um pedido, o Back-end deverá identificar o saldo adicional a receber.

Os pagamentos anteriores deverão permanecer preservados.

O sistema não deverá alterar diretamente o valor histórico de um pagamento confirmado.

A diferença deverá ser tratada por meio de uma nova operação financeira.

##### Prioridade da classificação financeira

A classificação deverá considerar inicialmente a existência de obrigações de devolução.

Quando houver valor líquido recebido superior ao valor devido, a situação deverá corresponder a REEMBOLSO_PENDENTE.

Na ausência de obrigação de devolução, deverão ser consideradas as condições de cancelamento.

Pedidos cancelados sem recebimentos anteriores deverão ser classificados como CANCELADO_SEM_PAGAMENTO.

Pedidos cancelados com recebimentos integralmente devolvidos deverão ser classificados como ESTORNADO.

Pedidos não cancelados deverão ser classificados de acordo com a relação entre o valor devido e o valor líquido recebido.

Tentativas pendentes deverão ser apresentadas separadamente da situação financeira consolidada.

##### Preservação dos registros financeiros

A alteração da situação financeira consolidada não deverá modificar indevidamente os registros individuais de pagamento.

Os valores recebidos, as referências externas e os registros de estorno deverão permanecer preservados.

A situação consolidada deverá ser disponibilizada pelo Back-end por meio de consultas, projeções ou estruturas de leitura apropriadas.

As aplicações Front-end não deverão determinar independentemente a situação financeira definitiva.

#### 9.13.3. Idempotência dos estornos — AT-14

O Lelé Conecta deverá permitir o registro de estornos totais e parciais relacionados aos pagamentos anteriormente confirmados.

Os estornos deverão possuir registros independentes na tabela estornos_pagamento.

A operação não deverá excluir o pagamento original nem substituir seu valor histórico.

##### Estados dos estornos

| Estado | Finalidade |
|---|---|
| PENDENTE | Solicitação registrada e aguardando processamento |
| PROCESSANDO | Solicitação em processamento |
| CONFIRMADO | Devolução financeira efetivamente confirmada |
| FALHOU | Solicitação com falha definitiva identificada |
| CANCELADO | Solicitação encerrada sem devolução |

Uma falha temporária ou ausência de resposta não deverá ser classificada automaticamente como falha definitiva.

O sistema deverá considerar a possibilidade de o provedor ter processado a devolução sem que a resposta tenha sido recebida.

##### Limite financeiro dos estornos

O valor total dos estornos não deverá ultrapassar o valor originalmente confirmado do pagamento.

As solicitações pendentes e em processamento deverão reservar parte do valor disponível para devolução.

Formula:

valor_disponivel_estorno = maximo(0, valor_pagamento - estornos_confirmados - estornos_pendentes - estornos_processando)

Os estornos definitivamente cancelados ou encerrados com falha comprovada não deverão consumir o limite disponível.

A solicitação de estorno deverá considerar também a obrigação de devolução do pedido.

Não deverão ser realizadas devoluções indevidas sobre pedidos comercialmente válidos.

##### Controle transacional

A solicitação de um estorno deverá utilizar uma transação.

O Back-end deverá proteger o pedido e o pagamento correspondente contra operações financeiras simultâneas incompatíveis.

Após a obtenção dos bloqueios, deverão ser consultados novamente os estornos existentes.

A nova solicitação somente deverá ser registrada quando houver valor disponível suficiente.

A estratégia de bloqueios deverá respeitar uma ordem global compatível com as demais operações financeiras.

##### Idempotência das solicitações

Os atributos chave_idempotencia e requisicao_hash deverão ser obrigatórios na tabela estornos_pagamento.

Cada nova intenção de devolução deverá possuir sua própria chave de idempotência.

O hash deverá identificar os dados relevantes da solicitação original.

A representação deverá considerar, conforme aplicável:

- Identificação do pagamento.
- Valor solicitado para devolução.
- Motivo do estorno.
- Contexto financeiro da operação.

A repetição da mesma solicitação não deverá produzir novos registros de estorno.

A reutilização da mesma chave com dados diferentes deverá ser rejeitada.

A chave de idempotência do pagamento original não deverá substituir a chave específica do estorno.

##### Confirmação das devoluções

A confirmação do estorno deverá depender da devolução efetivamente realizada.

Para operações processadas por provedores financeiros, a confirmação deverá respeitar as notificações ou consultas confiáveis disponibilizadas pela integração.

Para devoluções realizadas diretamente no atendimento, a confirmação deverá corresponder à operação financeira efetivamente executada.

A simples solicitação de um estorno não deverá ser considerada uma devolução concluída.

##### Confirmações repetidas

A confirmação de um estorno deverá ser idempotente.

O recebimento repetido de uma notificação não deverá produzir:

- Novos registros de estorno.
- Duplicação do valor devolvido.
- Duplicação de movimentações de caixa.
- Alterações indevidas no saldo financeiro.
- Novas solicitações ao provedor.

O Back-end deverá verificar o estado atual do estorno antes de realizar a atualização.

As notificações recebidas fora de ordem não deverão substituir indevidamente estados financeiros já confirmados.

##### Atualização do pagamento original

Após a confirmação de um estorno, o Back-end deverá consultar o total efetivamente devolvido.

Quando o total confirmado dos estornos for superior a zero e inferior ao valor original do pagamento, seu estado deverá corresponder a PARCIALMENTE_ESTORNADO.

Quando o total confirmado dos estornos for igual ao valor original do pagamento, seu estado deverá corresponder a ESTORNADO.

O valor original do pagamento deverá permanecer inalterado.

A atualização do pagamento e a confirmação do estorno deverão ocorrer de maneira consistente.

##### Exemplo de estornos parciais

Considere um pagamento confirmado de R$ 100,00.

| Operação | Valor | Estado |
|---|---:|---|
| Pagamento original | R$ 100,00 | PAGO |
| Primeiro estorno | R$ 20,00 | CONFIRMADO |
| Segundo estorno | R$ 30,00 | PROCESSANDO |
| Terceiro estorno | R$ 10,00 | PENDENTE |

O valor efetivamente devolvido será de R$ 20,00.

O valor reservado para devoluções ainda não concluídas será de R$ 40,00.

O valor disponível para novas solicitações será de R$ 40,00.

Os valores apresentados são demonstrativos.

##### Integração com o caixa físico

Os estornos realizados em dinheiro deverão produzir movimentações de caixa somente quando a devolução física for efetivamente realizada.

A movimentação deverá estar associada ao registro de estorno correspondente.

A mesma devolução não deverá produzir mais de uma movimentação de caixa.

Os estornos realizados por Pix, cartões ou outros meios não físicos não deverão reduzir diretamente o saldo do dinheiro existente no caixa.

A confirmação de uma devolução em dinheiro e seu registro de movimentação deverão ocorrer dentro de uma operação transacional consistente.

##### Histórico e rastreabilidade

Cada estorno deverá possuir um motivo registrado.

A identificação do responsável deverá ser preservada quando a operação for realizada pelo administrador.

As referências externas deverão ser preservadas quando disponibilizadas pelo provedor.

Os registros financeiros não deverão ser excluídos por operações administrativas comuns.

#### 9.13.4. Validações do caixa físico — AT-15

O controle de caixa deverá representar exclusivamente as entradas e saídas físicas de dinheiro relacionadas às operações do restaurante.

Os pagamentos realizados por meios eletrônicos deverão permanecer registrados no módulo financeiro, mas não deverão ser considerados automaticamente dinheiro físico disponível.

##### Separação por período

O caixa deverá ser controlado separadamente para os períodos ALMOCO e JANTAR.

Cada registro deverá possuir uma data de referência e um período de atendimento.

A combinação de data e período deverá possuir proteção contra duplicidade.

Somente um caixa poderá permanecer aberto simultaneamente.

A abertura do caixa de um novo período deverá respeitar o encerramento do caixa anteriormente aberto.

##### Abertura do caixa

A abertura deverá registrar:

- Identificação do administrador responsável.
- Data de referência.
- Período de atendimento.
- Saldo inicial em dinheiro.
- Instante de abertura.
- Estado ABERTO.

O saldo inicial deverá representar o dinheiro físico existente no momento da abertura.

O saldo inicial não deverá ser considerado faturamento comercial.

O saldo inicial também não deverá ser registrado novamente como uma movimentação de suprimento.

##### Tipos de movimentação

| Tipo | Efeito sobre o saldo físico |
|---|---|
| RECEBIMENTO | Entrada de dinheiro proveniente de pagamento |
| SUPRIMENTO | Entrada adicional de dinheiro |
| SANGRIA | Retirada de dinheiro |
| ESTORNO | Saída de dinheiro destinada à devolução |

Os valores das movimentações deverão ser positivos.

O efeito de entrada ou saída deverá ser determinado pelo tipo de movimentação.

Não deverão ser utilizados valores negativos para representar movimentações de saída.

##### Recebimentos em dinheiro

Uma movimentação do tipo RECEBIMENTO deverá estar associada a um pagamento confirmado em dinheiro.

A movimentação deverá representar o valor líquido que efetivamente permaneceu no caixa após a entrega do troco.

O mesmo pagamento não deverá produzir múltiplas movimentações de recebimento.

Pagamentos pendentes não deverão produzir entradas de dinheiro confirmadas.

##### Exemplo de recebimento com troco

| Componente | Valor |
|---|---:|
| Valor destinado ao pagamento | R$ 35,00 |
| Dinheiro entregue pelo cliente | R$ 50,00 |
| Troco entregue | R$ 15,00 |
| Entrada líquida no caixa | R$ 35,00 |

O troco não deverá ser registrado como uma sangria ou um estorno independente.

O valor líquido recebido deverá ser registrado uma única vez.

##### Suprimentos

O suprimento deverá representar uma entrada adicional de dinheiro não relacionada diretamente ao pagamento de um pedido.

O valor deverá ser superior a zero.

A descrição deverá identificar a justificativa da operação.

Um suprimento não deverá ser considerado faturamento comercial.

##### Sangrias

A sangria deverá representar uma retirada administrativa de dinheiro físico.

O valor deverá ser superior a zero.

A descrição deverá identificar a justificativa da retirada.

A sangria não deverá ultrapassar o saldo físico esperado disponível.

A existência de divergência entre o dinheiro contado e o saldo esperado deverá ser tratada pelo procedimento de conferência do caixa.

Não deverão ser criadas movimentações fictícias para ocultar divergências.

Uma sangria não deverá ser considerada automaticamente uma despesa comercial ou uma redução do faturamento.

##### Estornos em dinheiro

Uma movimentação do tipo ESTORNO deverá estar associada a um estorno efetivamente confirmado.

A movimentação deverá corresponder ao valor devolvido fisicamente.

A mesma devolução não deverá produzir múltiplas movimentações.

O registro deverá utilizar o caixa aberto no momento da devolução efetiva.

Não será necessário reabrir o caixa original em que o pagamento foi recebido.

O histórico financeiro deverá permitir a identificação do pagamento original.

##### Associação das movimentações

| Tipo | pagamento_id | estorno_pagamento_id |
|---|---|---|
| RECEBIMENTO | Obrigatório | Nulo |
| SUPRIMENTO | Nulo | Nulo |
| SANGRIA | Nulo | Nulo |
| ESTORNO | Nulo | Obrigatório |

As associações deverão respeitar o tipo de movimentação.

O pagamento original de um estorno poderá ser identificado por meio da tabela estornos_pagamento.

Não será necessário duplicar essa associação na movimentação de estorno.

##### Cálculo do saldo esperado

Formula:

saldo_esperado = saldo_inicial + recebimentos + suprimentos - sangrias - estornos

O cálculo deverá considerar exclusivamente as movimentações físicas pertencentes ao caixa correspondente.

Os valores recebidos por Pix, cartões, vales e plataformas externas não deverão integrar esse cálculo.

##### Controle de concorrência do caixa

As operações que modificam o saldo físico deverão utilizar uma estratégia transacional compatível.

O registro do caixa deverá ser protegido contra alterações simultâneas incompatíveis.

A disponibilidade do caixa e o saldo esperado deverão ser revalidados antes da confirmação de movimentações.

O fechamento não deverá ocorrer simultaneamente com uma movimentação ainda não confirmada.

A estratégia de bloqueios deverá ser compatível com as operações de pagamento e estorno.

##### Fechamento do caixa

O fechamento deverá registrar:

- Saldo esperado.
- Saldo informado pelo administrador.
- Diferença encontrada.
- Observações, quando aplicáveis.
- Instante de fechamento.
- Estado FECHADO.

O saldo informado deverá representar a contagem efetiva do dinheiro físico.

Formula:

diferenca = saldo_informado - saldo_esperado

O saldo esperado deverá ser calculado pelo Back-end.

O saldo informado deverá ser fornecido pelo administrador após a conferência física.

##### Classificação da diferença

| Resultado | Interpretação |
|---|---|
| Diferença igual a zero | Caixa conferido |
| Diferença superior a zero | Sobra de dinheiro |
| Diferença inferior a zero | Falta de dinheiro |

A existência de diferença não deverá provocar alterações automáticas nos pagamentos anteriormente registrados.

A divergência deverá permanecer documentada.

##### Exemplo de fechamento

| Componente | Valor |
|---|---:|
| Saldo inicial | R$ 100,00 |
| Recebimentos em dinheiro | R$ 350,00 |
| Suprimentos | R$ 50,00 |
| Sangrias | R$ 120,00 |
| Estornos em dinheiro | R$ 30,00 |
| Saldo esperado | R$ 350,00 |
| Saldo informado | R$ 345,00 |
| Diferença | -R$ 5,00 |

Nesse cenário, o caixa deverá registrar uma falta de R$ 5,00.

O sistema não deverá criar automaticamente um estorno, desconto ou sangria para eliminar a diferença.

##### Proteção dos caixas fechados

Caixas fechados não deverão receber novas movimentações por operações administrativas comuns.

Os valores registrados no fechamento deverão permanecer preservados.

Eventuais correções excepcionais deverão possuir procedimento específico, autorização e rastreabilidade.

Não deverão ser realizadas alterações diretas no banco de dados para ajustar artificialmente o saldo de caixas encerrados.

##### Ausência de caixa aberto

A ausência de caixa aberto deverá impedir a confirmação administrativa de novas movimentações físicas sem o tratamento operacional correspondente.

O Sistema da Loja deverá informar a necessidade de abertura do caixa antes da realização de recebimentos ou devoluções em dinheiro.

A existência de um caixa fechado não deverá impedir automaticamente o registro de pagamentos eletrônicos.

Caso uma operação física já tenha ocorrido fora do procedimento previsto, sua regularização deverá preservar a realidade financeira e possuir tratamento administrativo rastreável.

#### 9.13.5. Manutenção dos repasses consolidados — AT-16

O Lelé Conecta deverá manter o controle dos repasses financeiros provenientes das plataformas externas.

A estrutura inicial deverá utilizar a tabela repasses_plataformas para registrar informações consolidadas por canal e período de referência.

##### Separação entre pagamento e repasse

O pagamento do cliente deverá representar a operação financeira associada ao pedido.

O repasse deverá representar a transferência financeira realizada pela plataforma ao restaurante.

Um pedido poderá estar financeiramente pago pelo cliente mesmo quando o restaurante ainda não recebeu o repasse correspondente.

O recebimento do repasse não deverá produzir um novo pagamento do cliente.

##### Canais externos

A estrutura inicial deverá contemplar:

- iFood.
- 99Food.

Os registros deverão estar associados ao canal de venda correspondente.

A criação de repasses deverá respeitar a classificação do canal como plataforma externa.

##### Composição financeira do repasse

| Atributo | Finalidade |
|---|---|
| valor_bruto | Valor bruto consolidado informado pela plataforma |
| valor_taxas | Taxas e comissões descontadas |
| valor_ajustes | Ajustes financeiros positivos ou negativos |
| valor_liquido | Valor líquido do repasse |

Formula:

valor_liquido = valor_bruto - valor_taxas + valor_ajustes

O atributo valor_ajustes deverá permitir valores positivos e negativos.

Os valores deverão respeitar a semântica financeira definida para cada integração.

As taxas descontadas pela plataforma não deverão ser confundidas com a taxa de entrega cobrada do cliente.

##### Período de referência

Cada repasse deverá possuir uma data inicial e uma data final de referência.

A data final não deverá ser anterior à data inicial.

O período de referência não deverá ser confundido com a data prevista para recebimento.

A estrutura deverá permitir a identificação do instante em que o recebimento foi efetivamente confirmado.

##### Estados dos repasses

| Estado | Finalidade |
|---|---|
| PREVISTO | Repasse esperado e ainda não confirmado |
| RECEBIDO | Repasse confirmado e conciliado |
| DIVERGENTE | Repasse com inconsistência identificada |
| CANCELADO | Repasse encerrado conforme informação válida |

O estado RECEBIDO deverá depender da confirmação financeira correspondente.

A simples chegada da data prevista não deverá confirmar automaticamente o recebimento.

##### Identificação externa

O atributo referencia_externa deverá preservar o identificador fornecido pela plataforma, quando disponível.

A combinação do canal de venda e da referência externa deverá possuir proteção contra duplicidade quando a referência estiver preenchida.

O recebimento repetido da mesma informação não deverá produzir repasses consolidados duplicados.

Quando a plataforma não disponibilizar uma referência externa, o mecanismo de identificação deverá ser definido conforme os dados efetivamente fornecidos.

Não deverá ser utilizada uma regra arbitrária de unicidade por período sem considerar as características dos repasses da plataforma.

##### Exemplo de composição

| Componente | Valor |
|---|---:|
| Valor bruto | R$ 1.000,00 |
| Taxas e comissões | R$ 180,00 |
| Ajustes financeiros | -R$ 20,00 |
| Valor líquido | R$ 800,00 |

Os valores apresentados são exclusivamente demonstrativos.

Não representam as taxas ou comissões oficiais do iFood ou da 99Food.

##### Conciliação financeira

A conciliação deverá comparar os valores previstos com as informações efetivamente disponibilizadas pela plataforma e pelos registros de recebimento.

Caso seja identificada uma divergência, o repasse deverá permanecer identificado para tratamento.

O sistema não deverá alterar arbitrariamente os valores comerciais dos pedidos para eliminar divergências de repasse.

As diferenças deverão ser analisadas conforme as informações fornecidas pela plataforma.

A estratégia de registro de valores efetivamente recebidos, divergências detalhadas e comprovantes deverá ser avaliada durante a implementação das integrações.

##### Manutenção da estrutura consolidada

A modelagem inicial deverá manter o controle consolidado dos repasses.

Não será criada imediatamente uma tabela de associação individual entre repasses e pedidos.

A necessidade de detalhamento por pedido deverá ser avaliada após o conhecimento das APIs, relatórios e mecanismos financeiros disponibilizados pelas plataformas.

A criação de estruturas complementares deverá ser submetida à aprovação específica.

##### Integração com o caixa físico

Os repasses bancários provenientes das plataformas externas não deverão produzir entradas automáticas no caixa físico.

O recebimento de um repasse deverá ser tratado como uma operação financeira distinta.

Caso exista uma entrada física de dinheiro posteriormente realizada pelo administrador, ela deverá possuir registro próprio e justificativa adequada.

##### Integração com o Dashboard

O Dashboard deverá apresentar separadamente:

- Faturamento comercial.
- Pagamentos confirmados.
- Estornos confirmados.
- Valor líquido recebido dos clientes.
- Saldo financeiro a receber.
- Obrigações de devolução.
- Repasses previstos.
- Repasses recebidos.
- Repasses divergentes.
- Saldo do caixa físico.

Os valores não deverão ser somados indiscriminadamente.

Um pagamento processado por plataforma e seu respectivo repasse não deverão ser contabilizados como duas vendas diferentes.

O valor líquido dos repasses não deverá ser interpretado automaticamente como lucro do restaurante.

A apuração de lucro dependerá de informações adicionais sobre custos, despesas e demais componentes financeiros.

#### 9.13.6. Responsabilidades de implementação

| Camada | Responsabilidade |
|---|---|
| PostgreSQL | Integridade referencial, unicidade, restrições monetárias e persistência transacional |
| Back-end | Cálculos financeiros, concorrência, idempotência, autorização e conciliação |
| Sistema da Loja | Gerenciamento dos pagamentos, estornos, caixas e repasses |
| Web Site App | Apresentação dos valores, seleção das formas de pagamento e acompanhamento autorizado |
| Provedores financeiros | Processamento e confirmação das operações integradas |
| Plataformas externas | Disponibilização das informações comerciais e financeiras |

As regras financeiras deverão permanecer centralizadas no Back-end.

Os cálculos monetários deverão utilizar BigDecimal e respeitar a precisão definida na modelagem.

As aplicações Front-end não deverão determinar independentemente valores financeiros definitivos.

#### 9.13.7. Testes previstos

A implementação das complementações deverá contemplar, entre outros, os seguintes cenários.

##### Pagamentos

- Registro de pagamento integral.
- Registro de pagamentos divididos.
- Tentativa de pagamento superior ao saldo disponível.
- Solicitações simultâneas de pagamento.
- Reserva de valores por tentativas pendentes.
- Repetição de uma solicitação com a mesma chave de idempotência.
- Reutilização de chave com dados diferentes.
- Confirmação repetida de pagamento.
- Confirmação tardia após cancelamento do pedido.
- Validação da referência externa.
- Cálculo de troco em pagamentos divididos.
- Tentativa de utilização de troco em forma incompatível.

##### Situação financeira

- Pedido sem pagamentos confirmados.
- Pedido parcialmente pago.
- Pedido integralmente pago.
- Pedido cancelado sem recebimento.
- Pedido cancelado com devolução pendente.
- Pedido cancelado com devolução integral.
- Redução do valor de um pedido anteriormente pago.
- Aumento do valor de um pedido anteriormente pago.
- Recebimento superior ao valor comercial devido.
- Pedido com valor total igual a zero.

##### Estornos

- Solicitação de estorno integral.
- Solicitação de estorno parcial.
- Solicitações simultâneas de estorno.
- Tentativa de devolução superior ao valor disponível.
- Reserva de valores por estornos pendentes.
- Repetição de solicitação de estorno.
- Confirmação repetida de devolução.
- Falha temporária durante processamento externo.
- Confirmação tardia de estorno.
- Atualização do estado do pagamento original.
- Prevenção de movimentações de caixa duplicadas.

##### Caixa físico

- Abertura do caixa do almoço.
- Fechamento do caixa do almoço.
- Abertura do caixa do jantar.
- Tentativa de abertura simultânea de dois caixas.
- Tentativa de duplicação do caixa por data e período.
- Registro de recebimento em dinheiro.
- Registro de recebimento com troco.
- Registro de suprimento.
- Registro de sangria.
- Tentativa de sangria superior ao saldo esperado.
- Registro de devolução em dinheiro.
- Fechamento sem divergência.
- Fechamento com sobra de dinheiro.
- Fechamento com falta de dinheiro.
- Tentativa de movimentação em caixa fechado.
- Movimentação simultânea ao fechamento.
- Separação entre recebimentos físicos e eletrônicos.

##### Repasses

- Registro de repasse previsto.
- Confirmação de repasse recebido.
- Registro de repasse divergente.
- Validação da composição financeira.
- Validação do período de referência.
- Tentativa de duplicação de referência externa.
- Separação dos repasses por plataforma.
- Preservação dos valores históricos.
- Prevenção de dupla contabilização no Dashboard.
- Separação entre repasses bancários e caixa físico.

Os testes deverão ser distribuídos entre os scripts de validação do banco de dados, os testes de concorrência, os testes de integração do Back-end e os testes dos provedores financeiros.

#### 9.13.8. Impacto na modelagem

As complementações desta seção não modificam a quantidade de tabelas, atributos, chaves primárias ou chaves estrangeiras do módulo.

| Elemento | Quantidade atual |
|---|---:|
| Tabelas de negócio | 6 |
| Atributos | 73 |
| Chaves primárias | 6 |
| Chaves estrangeiras | 9 |

Os atributos requisicao_hash das tabelas pagamentos e estornos_pagamento deverão possuir obrigatoriedade e validação de formato.

As restrições complementares deverão ser consideradas durante a elaboração das migrações iniciais.

A situação financeira consolidada deverá permanecer derivada dos registros existentes.

O controle dos repasses deverá permanecer consolidado na modelagem inicial.

A definição dos provedores financeiros, dos mecanismos de confirmação automática e das estruturas complementares de conciliação dependerá das integrações efetivamente disponibilizadas.

As definições desta seção deverão ser consideradas durante a elaboração dos scripts SQL, a implementação do Back-end e os testes de integridade financeira.

## 10. Administração da loja

Este módulo é responsável pelo armazenamento e gerenciamento das configurações institucionais, comerciais e operacionais do restaurante Lelé da Cuca.

A estrutura permitirá administrar os canais de venda, as informações gerais do estabelecimento, os horários de funcionamento, as modalidades de atendimento e as exceções aplicáveis a determinadas datas.

As configurações serão centralizadas no banco de dados e disponibilizadas pelo Back-end às aplicações autorizadas.

O Sistema da Loja será responsável pela administração dessas informações, enquanto o Web Site App utilizará as configurações públicas necessárias ao funcionamento da aplicação.

As quatro tabelas deste módulo serão implementadas na migração V005__administracao_loja.sql.

### 10.1. TB-25 — canais_venda

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | canais_venda |
| Identificação | TB-25 |
| Módulo | Administração da loja |
| Migração | V005 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 12 |

#### Descrição

Armazena os canais de venda utilizados pelo restaurante.

A estrutura permitirá identificar a origem comercial dos pedidos, controlar a disponibilidade dos canais, organizar sua apresentação e acompanhar a habilitação das integrações externas.

Cada canal possuirá um código de identificação próprio e uma classificação correspondente à sua natureza operacional.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador do canal |
| codigo | VARCHAR(20) | Sim | — | NN, UQ | Código comercial do canal |
| nome | VARCHAR(100) | Sim | — | NN | Nome apresentado nas aplicações |
| descricao | VARCHAR(255) | Não | — | — | Descrição complementar |
| tipo_canal | VARCHAR(30) | Sim | — | NN, CK | Classificação do canal |
| url_externa | VARCHAR(500) | Não | — | — | Endereço público do canal |
| aceita_pedidos | BOOLEAN | Sim | TRUE | NN | Habilitação operacional de novos pedidos |
| integracao_ativa | BOOLEAN | Sim | FALSE | NN | Habilitação administrativa da integração |
| ordem_exibicao | INTEGER | Sim | 0 | NN, CK | Ordem de apresentação |
| ativo | BOOLEAN | Sim | TRUE | NN | Situação cadastral do canal |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos — Tipo de canal

| Valor | Descrição |
|---|---|
| INTERNO | Canal utilizado nas operações internas do restaurante |
| PROPRIO_DIGITAL | Canal digital desenvolvido para o restaurante |
| EXTERNO | Plataforma comercial externa |

#### Configuração inicial

| Código | Nome | Tipo de canal |
|---|---|---|
| LOJ | Sistema da Loja | INTERNO |
| WEB | Web Site App | PROPRIO_DIGITAL |
| IFO | iFood | EXTERNO |
| 99F | 99Food | EXTERNO |

Os quatro registros iniciais serão inseridos na migração V015__dados_iniciais.sql.

#### Restrições e regras complementares

##### Identificação

- Todo canal deverá possuir um identificador único.
- O código deverá ser obrigatório, único e não poderá ser vazio.
- O nome deverá ser obrigatório e não poderá ser vazio.
- O tipo de canal deverá possuir um valor permitido.
- A ordem de exibição não poderá ser negativa.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.
- Os códigos utilizados na identificação comercial deverão permanecer estáveis.

##### Sistema da Loja

O canal LOJ será utilizado para identificar pedidos cadastrados diretamente pelo administrador.

Esse canal deverá atender:

- Consumo no local.
- Retirada no restaurante.
- Entrega própria.
- Pedidos recebidos por WhatsApp.
- Pedidos recebidos presencialmente.

Pedidos recebidos por WhatsApp ou presencialmente serão registrados pelo cadastro manual genérico.

Não será necessário criar canais adicionais para distinguir essas origens.

Pedidos de consumo no local deverão utilizar o nome do cliente como identificação, sem exigir número de mesa.

##### Web Site App

O canal WEB será utilizado para identificar os pedidos realizados diretamente pelos clientes na aplicação digital própria do restaurante.

Esse canal deverá atender:

- Consumo no local.
- Retirada no restaurante.
- Entrega própria.

O recebimento de pedidos dependerá da disponibilidade do canal, das configurações gerais da loja, dos horários autorizados e das regras aplicáveis ao tipo de atendimento.

A consulta ao cardápio poderá permanecer disponível mesmo quando o recebimento de novos pedidos estiver temporariamente desabilitado.

##### iFood e 99Food

Os canais IFO e 99F serão utilizados para identificar os pedidos provenientes das respectivas plataformas externas.

Na modelagem inicial, esses canais serão classificados como canais externos de entrega.

As entregas serão realizadas pelos entregadores das próprias plataformas.

Os pedidos externos não deverão consumir as vagas dos horários de entrega própria do restaurante.

A integração automática será priorizada, condicionada às permissões, credenciais e funcionalidades disponibilizadas pelas plataformas.

##### Identificação comercial dos pedidos

Cada canal possuirá sua própria sequência de identificação comercial.

| Canal | Prefixo | Exemplo |
|---|---|---|
| Sistema da Loja | LOJ | LOJ-001 |
| Web Site App | WEB | WEB-001 |
| iFood | IFO | IFO-001 |
| 99Food | 99F | 99F-001 |

As sequências serão independentes e contínuas, sem reinicialização diária.

A numeração poderá possuir lacunas decorrentes do funcionamento transacional do PostgreSQL.

Os códigos comerciais internos não deverão substituir os identificadores originais fornecidos pelas plataformas externas.

##### Situação cadastral

O atributo ativo representará a situação cadastral do canal.

Canais inativos deverão permanecer disponíveis para consultas históricas quando possuírem operações relacionadas.

A desativação não deverá excluir pedidos, pagamentos ou repasses anteriormente registrados.

Canais utilizados em operações comerciais não deverão ser excluídos fisicamente.

##### Recebimento de pedidos

O atributo aceita_pedidos representará a habilitação operacional do canal para novas operações.

A desabilitação deverá impedir a criação de novos pedidos próprios pelo canal correspondente.

Pedidos já confirmados deverão permanecer disponíveis para acompanhamento e conclusão.

A desabilitação não deverá cancelar automaticamente pedidos existentes.

Para canais externos, a configuração deverá controlar o comportamento interno do Lelé Conecta.

A configuração não deverá ser interpretada automaticamente como fechamento da loja na plataforma externa.

Pedidos externos já aceitos deverão continuar sendo tratados conforme as regras de sincronização e as obrigações comerciais existentes.

##### Integrações externas

O atributo integracao_ativa representará a habilitação administrativa da integração.

Esse atributo não representará, isoladamente, uma confirmação de que o serviço externo está conectado ou funcionando corretamente.

A integração deverá considerar:

- Autorização da plataforma.
- Credenciais válidas.
- Disponibilidade dos serviços externos.
- Configuração dos endpoints.
- Autenticação das comunicações.
- Tratamento de falhas.
- Prevenção de duplicidade.
- Sincronização de pedidos.
- Conciliação das informações recebidas.

A situação técnica da conexão deverá ser determinada por mecanismos próprios do Back-end.

A desativação de uma integração não deverá excluir os registros comerciais anteriormente sincronizados.

##### Endereço externo

O atributo url_externa poderá armazenar o endereço público da página comercial do restaurante em uma plataforma.

O endereço deverá ser validado antes de ser disponibilizado nas aplicações.

Credenciais, tokens privados e informações de autenticação não deverão ser armazenados nesse atributo.

##### Organização visual

A ordem de exibição deverá permitir organizar os canais na interface administrativa.

O Sistema da Loja poderá utilizar abas ou outros componentes de navegação para apresentar os pedidos de cada canal.

A organização visual não deverá modificar os identificadores comerciais nem os relacionamentos existentes.

#### Relacionamentos

| Tabela relacionada | Cardinalidade |
|---|---|
| pedidos | 1:0..N |
| repasses_plataformas | 1:0..N |

Um canal poderá possuir vários pedidos.

Um canal externo poderá possuir vários registros de repasse financeiro.

Cada pedido deverá possuir exatamente um canal de venda.

Cada repasse deverá pertencer a exatamente um canal externo.

### 10.2. TB-26 — configuracoes_loja

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | configuracoes_loja |
| Identificação | TB-26 |
| Módulo | Administração da loja |
| Migração | V005 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 28 |

#### Descrição

Armazena as configurações gerais do restaurante Lelé da Cuca.

A estrutura centralizará as informações institucionais, comerciais, operacionais e de entrega utilizadas pelo Sistema da Loja e pelo Web Site App.

A modelagem inicial será destinada a um único estabelecimento.

A tabela deverá possuir somente um registro de configuração geral.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | — | PK, CK | Identificador fixo da configuração |
| nome_fantasia | VARCHAR(150) | Sim | — | NN | Nome comercial do restaurante |
| razao_social | VARCHAR(150) | Não | — | — | Razão social do estabelecimento |
| cnpj | VARCHAR(14) | Não | — | CK | Identificação cadastral da empresa |
| descricao | TEXT | Não | — | — | Apresentação institucional |
| telefone | VARCHAR(20) | Não | — | — | Telefone comercial |
| whatsapp | VARCHAR(20) | Não | — | — | Número comercial de WhatsApp |
| email | VARCHAR(150) | Não | — | — | Endereço eletrônico comercial |
| cep | VARCHAR(8) | Não | — | CK | Código postal do estabelecimento |
| logradouro | VARCHAR(150) | Não | — | — | Rua ou avenida |
| numero | VARCHAR(20) | Não | — | — | Número do estabelecimento |
| complemento | VARCHAR(150) | Não | — | — | Complemento do endereço |
| bairro | VARCHAR(100) | Não | — | — | Bairro do estabelecimento |
| cidade | VARCHAR(100) | Não | — | — | Município |
| estado | CHAR(2) | Não | — | CK | Unidade federativa |
| logo_url | VARCHAR(500) | Não | — | — | Referência da identidade visual |
| instagram_url | VARCHAR(500) | Não | — | — | Endereço público do Instagram |
| fuso_horario | VARCHAR(60) | Sim | — | NN | Fuso horário operacional |
| aceita_entregas | BOOLEAN | Sim | TRUE | NN | Habilitação de novas entregas próprias |
| aceita_retiradas | BOOLEAN | Sim | TRUE | NN | Habilitação de retiradas |
| aceita_consumo_local | BOOLEAN | Sim | TRUE | NN | Habilitação de consumo no local |
| pedido_minimo | NUMERIC(10,2) | Sim | 0 | NN, CK | Valor mínimo configurado para pedidos |
| mensagem_loja_fechada | VARCHAR(255) | Não | — | — | Mensagem apresentada quando indisponível |
| distancia_entrega_gratis_km | NUMERIC(6,3) | Sim | 4.000 | NN, CK | Limite de distância para entrega gratuita |
| distancia_maxima_entrega_km | NUMERIC(6,3) | Sim | — | NN, CK | Limite máximo de entrega própria |
| antecedencia_minima_entrega_minutos | INTEGER | Sim | 30 | NN, CK | Antecedência mínima para agendamento |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Configuração inicial planejada

| Configuração | Valor inicial |
|---|---|
| id | 1 |
| nome_fantasia | Lelé da Cuca |
| fuso_horario | America/Sao_Paulo |
| aceita_entregas | TRUE |
| aceita_retiradas | TRUE |
| aceita_consumo_local | TRUE |
| pedido_minimo | 0.00 |
| distancia_entrega_gratis_km | 4.000 |
| distancia_maxima_entrega_km | 7.500 |
| antecedencia_minima_entrega_minutos | 30 |

O registro inicial será inserido na migração V015__dados_iniciais.sql.

As demais informações institucionais deverão ser preenchidas com dados oficiais fornecidos pelo restaurante.

Não deverão ser inseridos dados empresariais fictícios como informações oficiais.

#### Restrições e regras complementares

##### Registro único

A tabela utilizará uma chave primária fixa.

O atributo id deverá possuir exclusivamente o valor 1.

Não será utilizado incremento automático para esse identificador.

A restrição de identificação impedirá a existência de mais de um registro de configuração geral.

A existência do registro inicial deverá ser garantida pela migração de dados iniciais.

A aplicação deverá impedir sua exclusão durante as operações administrativas normais.

##### Informações institucionais

O nome fantasia será obrigatório.

A razão social, o CNPJ e as demais informações empresariais poderão ser cadastrados posteriormente.

O CNPJ deverá ser armazenado sem caracteres de formatação.

A validação dos dados empresariais deverá ser realizada pelo Back-end.

A ausência de informações opcionais não deverá resultar na apresentação de dados fictícios.

##### Informações de contato

As informações de telefone, WhatsApp e e-mail deverão representar os contatos comerciais autorizados pelo restaurante.

Esses dados poderão ser utilizados nas interfaces públicas quando apropriado.

O e-mail comercial não deverá ser confundido automaticamente com o e-mail de recuperação da conta administrativa.

A alteração de um contato comercial não deverá modificar as credenciais de autenticação.

##### Endereço do estabelecimento

O endereço armazenado representará a localização oficial do restaurante.

Essas informações poderão ser utilizadas para:

- Apresentação da localização do estabelecimento.
- Orientações para retirada.
- Identificação do ponto de origem das entregas.
- Cálculo de distância por rota.
- Informações institucionais.

O CEP deverá ser armazenado sem hífen.

A unidade federativa deverá utilizar uma sigla válida de dois caracteres.

O número deverá permitir valores alfanuméricos quando necessário.

O endereço deverá ser validado antes da utilização em serviços de cálculo de rotas.

A ausência de um endereço operacional válido deverá impedir o cálculo automático de entregas próprias.

##### Identidade visual

O atributo logo_url armazenará uma referência à imagem utilizada como identidade visual do restaurante.

O atributo instagram_url armazenará o endereço público do perfil comercial.

As aplicações deverão validar e tratar adequadamente essas referências.

Arquivos binários de imagens não serão armazenados diretamente nesses atributos.

##### Fuso horário

O fuso horário operacional inicial será America/Sao_Paulo.

O PostgreSQL utilizará TIMESTAMPTZ para representar instantes temporais.

As datas comerciais e os horários apresentados nas aplicações deverão considerar o fuso horário configurado.

Essa configuração deverá ser utilizada para:

- Determinação da data operacional.
- Identificação do dia da semana.
- Validação dos horários de funcionamento.
- Recebimento de pedidos.
- Agendamento de entregas.
- Validade das promoções.
- Abertura e fechamento de caixa.
- Consultas e relatórios do Dashboard.

O valor informado deverá corresponder a um identificador de fuso horário válido.

##### Recebimento geral de pedidos digitais

A autorização para recebimento de novos pedidos pelo Web Site App será centralizada na tabela canais_venda, por meio dos atributos ativo e aceita_pedidos do registro correspondente ao canal WEB.

Quando desabilitado, a aplicação deverá impedir a confirmação de novos pedidos digitais próprios.

O cardápio poderá permanecer disponível para consulta.

Pedidos já confirmados não deverão ser cancelados automaticamente.

O cadastro manual pelo Sistema da Loja não deverá ser bloqueado exclusivamente por essa configuração.

##### Relação com a configuração do canal

A modelagem possui dois controles relacionados ao recebimento de pedidos digitais:

- canais_venda.aceita_pedidos.

Como definição técnica proposta, o primeiro representará a autorização geral do restaurante para pedidos digitais próprios.

O segundo representará a habilitação operacional do canal WEB.

Ambos deverão estar habilitados para permitir novos pedidos pelo Web Site App.

A aplicação deverá evitar controles administrativos duplicados ou contraditórios.

A necessidade de manter ambos os atributos deverá ser confirmada durante a consolidação da modelagem.

##### Tipos de atendimento

| Atributo | Tipo de atendimento controlado |
|---|---|
| aceita_entregas | ENTREGA própria |
| aceita_retiradas | RETIRADA |
| aceita_consumo_local | CONSUMO_LOCAL |

A desabilitação de um tipo de atendimento deverá impedir novas operações próprias daquela modalidade.

Os demais tipos poderão permanecer disponíveis.

Pedidos anteriormente confirmados deverão continuar sendo acompanhados normalmente.

A desabilitação de entregas próprias não deverá ser interpretada automaticamente como desativação das entregas realizadas pelas plataformas externas.

##### Valor mínimo do pedido

O atributo pedido_minimo permitirá configurar um valor mínimo para operações comerciais próprias.

O valor não poderá ser negativo.

A configuração inicial será R$ 0,00.

Consequentemente, não haverá exigência de valor mínimo de compra na configuração inicial.

Uma eventual ativação futura deverá definir claramente quais modalidades serão afetadas e quais valores comporão a base de cálculo.

A validação deverá ser realizada pelo Back-end.

##### Entrega gratuita

A distância inicial de entrega gratuita será de 4,000 quilômetros.

Entregas próprias com distância válida de até 4 quilômetros não deverão possuir taxa de entrega.

A distância deverá ser calculada por rota, e não exclusivamente em linha reta.

O limite será inclusivo.

##### Distância máxima de entrega

A distância máxima inicial será de 7,500 quilômetros.

A distância máxima deverá ser maior ou igual ao limite de entrega gratuita.

A distância não poderá ser negativa.

Entregas próprias acima do limite máximo deverão ser bloqueadas.

A alteração da configuração deverá considerar as faixas de taxas existentes.

##### Taxas progressivas

Entregas próprias acima da distância gratuita e dentro do limite máximo deverão utilizar as faixas cadastradas na tabela taxas_entrega.

As faixas deverão possuir valores autorizados pelo restaurante.

Os valores oficiais das taxas progressivas ainda deverão ser definidos.

A ausência de uma faixa válida não deverá resultar em entrega gratuita automática.

A aplicação deverá informar a indisponibilidade do cálculo quando não houver configuração suficiente.

##### Antecedência mínima

A antecedência mínima inicial para entregas próprias será de 30 minutos.

O valor deverá ser maior ou igual a zero.

A configuração deverá ser utilizada na validação dos horários de entrega disponíveis.

A antecedência deverá considerar o horário operacional atual e o horário selecionado.

O limite será inclusivo.

Exemplo:

| Informação | Valor |
|---|---|
| Horário atual | 11:00 |
| Horário de entrega | 11:30 |
| Antecedência | 30 minutos |
| Resultado | Permitido, se as demais condições forem atendidas |

A validação da antecedência não substituirá a verificação de capacidade, funcionamento, distância e disponibilidade.

##### Mensagem de indisponibilidade

O atributo mensagem_loja_fechada permitirá configurar uma mensagem apresentada ao cliente quando o recebimento de pedidos estiver indisponível.

A mensagem deverá possuir caráter informativo.

Quando não houver mensagem personalizada, a aplicação poderá apresentar uma mensagem padrão adequada à situação.

O conteúdo deverá ser tratado como texto e não deverá executar códigos ou scripts.

##### Atualização das configurações

Alterações deverão ser realizadas exclusivamente por operações administrativas autorizadas.

O Back-end deverá validar a consistência dos valores antes de confirmar as modificações.

Alterações relacionadas a diferentes configurações dependentes deverão utilizar transações quando necessário.

O atributo atualizado_em deverá ser atualizado automaticamente.

##### Preservação das operações existentes

Alterações nas configurações gerais deverão afetar novas operações conforme as regras estabelecidas.

Não deverão modificar automaticamente:

- Valores de pedidos confirmados.
- Taxas de entrega anteriormente aplicadas.
- Pagamentos confirmados.
- Endereços históricos de entrega.
- Horários de entrega já reservados.
- Registros financeiros encerrados.

Eventuais alterações em pedidos existentes deverão utilizar os procedimentos específicos do módulo de pedidos.

#### Relacionamentos

A tabela configuracoes_loja não possuirá chaves estrangeiras na modelagem inicial.

Também não será necessário adicionar configuracao_loja_id às demais tabelas.

A configuração será consultada logicamente pelo Back-end.

Essa decisão está relacionada à existência de um único estabelecimento na modelagem atual.

Uma futura expansão para múltiplas unidades exigirá uma avaliação específica da arquitetura.

### 10.3. TB-27 — horarios_funcionamento

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | horarios_funcionamento |
| Identificação | TB-27 |
| Módulo | Administração da loja |
| Migração | V005 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 10 |

#### Descrição

Armazena os horários regulares de funcionamento do restaurante durante os dias da semana.

A estrutura permitirá configurar separadamente os períodos de atendimento e os horários autorizados para recebimento de pedidos pelo Web Site App.

O horário de funcionamento do estabelecimento não deverá ser confundido com o horário de recebimento de pedidos digitais.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da configuração semanal |
| dia_semana | SMALLINT | Sim | — | NN, CK, UQ COMPOSTA | Dia da semana |
| periodo | VARCHAR(30) | Sim | — | NN, CK, UQ COMPOSTA | Período de atendimento |
| hora_abertura | TIME | Sim | — | NN, CK | Início do funcionamento |
| hora_fechamento | TIME | Sim | — | NN, CK | Encerramento do funcionamento |
| inicio_pedidos_web | TIME | Não | — | CK | Início do recebimento de pedidos digitais |
| fim_pedidos_web | TIME | Não | — | CK | Encerramento do recebimento de pedidos digitais |
| ativo | BOOLEAN | Sim | TRUE | NN | Habilitação da configuração |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos — Dia da semana

A identificação dos dias utilizará a convenção ISO.

| Valor | Dia da semana |
|---:|---|
| 1 | Segunda-feira |
| 2 | Terça-feira |
| 3 | Quarta-feira |
| 4 | Quinta-feira |
| 5 | Sexta-feira |
| 6 | Sábado |
| 7 | Domingo |

#### Valores permitidos — Período

| Valor | Descrição |
|---|---|
| ALMOCO | Funcionamento durante o almoço |
| JANTAR | Funcionamento durante o jantar |

A configuração inicial utilizará exclusivamente ALMOCO e JANTAR.

A modelagem inicial admitirá exclusivamente os períodos ALMOCO e JANTAR, mantendo a compatibilidade entre os horários de funcionamento, o cardápio, os pedidos, as entregas, os caixas e as exceções de funcionamento.

A inclusão de novos períodos operacionais dependerá de revisão das regras de negócio e de uma nova migração do banco de dados.

Não deverá ser ativado sem a definição dessas regras.

#### Configuração semanal inicial

| Dia | Período | Abertura | Fechamento | Início dos pedidos Web | Fim dos pedidos Web |
|---|---|---|---|---|---|
| Segunda-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Terça-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Quarta-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Quarta-feira | JANTAR | 19:00 | 22:00 | 18:30 | 22:00 |
| Quinta-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Quinta-feira | JANTAR | 19:00 | 22:00 | 18:30 | 22:00 |
| Sexta-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Sexta-feira | JANTAR | 19:00 | 22:00 | 18:30 | 22:00 |

Serão inseridos oito registros iniciais na migração V015__dados_iniciais.sql.

Na configuração regular inicial, não haverá funcionamento aos sábados e domingos.

A ausência de uma configuração semanal ativa deverá representar indisponibilidade regular para o respectivo dia e período.

#### Restrições e regras complementares

##### Identificação e unicidade

- O dia da semana deverá possuir um valor entre 1 e 7.
- O período deverá possuir um valor permitido.
- A combinação entre dia_semana e periodo deverá ser única.
- Os horários de abertura e fechamento serão obrigatórios.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Consistência dos horários

O horário de fechamento deverá ser posterior ao horário de abertura.

A modelagem inicial utilizará períodos compreendidos dentro da mesma data operacional.

Funcionamentos que atravessem a meia-noite exigirão uma avaliação futura.

Os horários de recebimento de pedidos digitais deverão ser preenchidos em conjunto ou permanecer ambos nulos.

Quando preenchidos, o horário final deverá ser posterior ao horário inicial.

O encerramento dos pedidos digitais não deverá ultrapassar o fechamento do período correspondente.

O início dos pedidos digitais poderá ocorrer antes da abertura do restaurante.

##### Funcionamento do almoço

O restaurante funcionará regularmente de segunda a sexta-feira durante o almoço.

| Configuração | Horário |
|---|---|
| Início dos pedidos Web | 09:00 |
| Abertura do restaurante | 11:30 |
| Fechamento do restaurante | 14:00 |
| Encerramento dos pedidos Web | 14:00 |

O recebimento antecipado permitirá que os clientes realizem pedidos antes do início do atendimento presencial.

##### Funcionamento do jantar

O restaurante funcionará regularmente de quarta a sexta-feira durante o jantar.

| Configuração | Horário |
|---|---|
| Início dos pedidos Web | 18:30 |
| Abertura do restaurante | 19:00 |
| Fechamento do restaurante | 22:00 |
| Encerramento dos pedidos Web | 22:00 |

O recebimento antecipado permitirá organizar os pedidos antes do início do atendimento noturno.

##### Limites temporais

Como convenção técnica proposta, os intervalos de funcionamento utilizarão o horário inicial inclusivo e o horário final exclusivo.

Exemplo:

- Às 09:00, o recebimento de pedidos de almoço poderá iniciar.
- Às 13:59, o recebimento poderá permanecer disponível.
- Às 14:00, o recebimento de novos pedidos deverá ser encerrado.

Essa convenção deverá ser utilizada consistentemente pelo Back-end e validada nos testes.

##### Separação entre funcionamento e recebimento

O restaurante poderá estar fechado para atendimento presencial e, simultaneamente, estar recebendo pedidos antecipados pelo Web Site App.

O sistema deverá distinguir:

- Estabelecimento aberto para atendimento.
- Estabelecimento fechado para atendimento.
- Recebimento antecipado de pedidos disponível.
- Recebimento de novos pedidos indisponível.

A disponibilidade do recebimento não deverá significar que todos os horários de entrega estejam disponíveis.

##### Relação com os horários de entrega

A tabela horarios_funcionamento definirá os períodos gerais de operação.

A tabela horarios_entrega definirá os horários específicos de entrega própria.

Os horários de entrega deverão pertencer a um período operacional válido.

A disponibilidade deverá considerar:

- Data operacional.
- Período de atendimento.
- Horário de funcionamento efetivo.
- Antecedência mínima.
- Capacidade do horário.
- Exceções de funcionamento.
- Exceções de capacidade.
- Configurações gerais da loja.

O encerramento da última faixa de entrega não deverá necessariamente encerrar o recebimento de pedidos para retirada ou consumo no local.

##### Relação com o cardápio

O cardápio deverá respeitar a classificação dos produtos por período de venda.

Os produtos classificados como ALMOCO deverão estar disponíveis para operações do almoço.

Os produtos classificados como JANTAR deverão estar disponíveis para operações do jantar.

Os produtos classificados como AMBOS poderão ser utilizados nos dois períodos.

A consulta ao cardápio poderá permanecer disponível fora dos horários de recebimento.

A confirmação do pedido deverá validar o período selecionado e a disponibilidade comercial dos produtos.

##### Pedidos manuais

O cadastro manual poderá permitir o recebimento antecipado de pedidos para um período válido da mesma data operacional.

O cadastro manual não deverá depender exclusivamente dos horários de recebimento do Web Site App.

Deverá respeitar:

- Existência de um período operacional válido.
- Configurações gerais do restaurante.
- Disponibilidade dos tipos de atendimento.
- Regras de entrega.
- Exceções de funcionamento.
- Encerramento do período correspondente.

O recebimento antecipado não deverá representar autorização para cadastrar novos pedidos próprios após o encerramento do período.

##### Pedidos externos

A sincronização de pedidos externos deverá respeitar as informações oficiais das plataformas.

Os horários internos não deverão ser utilizados para descartar automaticamente pedidos externos já aceitos ou registros históricos válidos.

A configuração de funcionamento do Lelé Conecta não deverá ser interpretada automaticamente como alteração dos horários cadastrados nas plataformas externas.

##### Alteração da configuração semanal

O administrador poderá modificar os horários regulares conforme as necessidades do restaurante.

As alterações deverão validar a consistência dos intervalos e evitar sobreposições incompatíveis.

Alterações permanentes deverão ser realizadas nesta tabela.

Alterações temporárias para datas específicas deverão utilizar a tabela excecoes_funcionamento.

##### Desativação

Uma configuração semanal poderá ser desativada.

Configurações inativas não deverão autorizar o funcionamento regular do período correspondente.

A desativação não deverá excluir pedidos históricos.

Pedidos confirmados que sejam afetados por uma alteração deverão ser identificados para tratamento administrativo.

#### Relacionamentos

A tabela horarios_funcionamento não possuirá chaves estrangeiras.

Sua utilização ocorrerá por consultas lógicas realizadas pelo Back-end.

A relação com pedidos, horários de entrega, produtos e configurações gerais será determinada pelas regras de negócio.

### 10.4. TB-28 — excecoes_funcionamento

#### Identificação

| Propriedade | Definição |
|---|---|
| Nome da tabela | excecoes_funcionamento |
| Identificação | TB-28 |
| Módulo | Administração da loja |
| Migração | V005 |
| Chave primária | id |
| Chaves estrangeiras | Nenhuma |
| Quantidade de atributos | 12 |

#### Descrição

Armazena alterações temporárias de funcionamento aplicáveis a datas específicas.

A estrutura permitirá configurar fechamentos excepcionais, horários diferenciados e alterações temporárias no recebimento de pedidos digitais.

As exceções deverão possuir prioridade sobre a configuração semanal regular do período correspondente.

#### Atributos

| Atributo | Tipo de dado | Obrigatório | Valor padrão | Restrições | Finalidade |
|---|---|---|---|---|---|
| id | BIGINT | Sim | IDENTITY | PK | Identificador da exceção |
| data | DATE | Sim | — | NN, UQ COMPOSTA | Data de aplicação |
| periodo | VARCHAR(20) | Sim | — | NN, CK, UQ COMPOSTA | Período afetado |
| fechado | BOOLEAN | Sim | TRUE | NN | Indica fechamento excepcional |
| hora_abertura | TIME | Não | — | CK | Horário excepcional de abertura |
| hora_fechamento | TIME | Não | — | CK | Horário excepcional de fechamento |
| inicio_pedidos_web | TIME | Não | — | CK | Início excepcional dos pedidos digitais |
| fim_pedidos_web | TIME | Não | — | CK | Encerramento excepcional dos pedidos digitais |
| motivo | VARCHAR(255) | Não | — | — | Justificativa da alteração |
| ativo | BOOLEAN | Sim | TRUE | NN | Habilitação da exceção |
| criado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante de criação |
| atualizado_em | TIMESTAMPTZ | Sim | NOW() | NN | Instante da última alteração |

#### Valores permitidos — Período

| Valor | Descrição |
|---|---|
| ALMOCO | Exceção aplicada ao almoço |
| JANTAR | Exceção aplicada ao jantar |

#### Restrições e regras complementares

##### Identificação

- A data deverá ser obrigatória.
- O período deverá possuir um valor permitido.
- A combinação entre data e periodo deverá ser única.
- A exceção deverá possuir uma situação de ativação.
- Alterações deverão atualizar automaticamente o atributo atualizado_em.

##### Finalidade das exceções

As exceções poderão ser utilizadas em situações como:

- Feriados.
- Recessos.
- Manutenções.
- Eventos especiais.
- Fechamentos extraordinários.
- Redução temporária do horário.
- Ampliação temporária do horário.
- Funcionamento excepcional em dias normalmente fechados.

Essas situações não deverão exigir alterações permanentes na configuração semanal.

##### Fechamento excepcional

Quando fechado possuir valor TRUE, o período correspondente deverá ser considerado indisponível para novas operações próprias.

Os horários excepcionais deverão permanecer nulos.

O fechamento deverá impedir novos pedidos próprios para o período afetado.

O fechamento não deverá cancelar automaticamente pedidos anteriormente confirmados.

Pedidos existentes deverão ser apresentados ao administrador para tratamento adequado.

##### Horário excepcional

Quando fechado possuir valor FALSE, os horários de abertura e fechamento deverão ser informados.

O horário de fechamento deverá ser posterior ao horário de abertura.

Os horários de recebimento de pedidos digitais deverão ser informados em conjunto ou permanecer ambos nulos.

Quando ambos estiverem nulos, o recebimento digital não estará habilitado por aquela configuração excepcional.

O horário final dos pedidos digitais não deverá ultrapassar o fechamento excepcional.

O início dos pedidos digitais poderá ocorrer antes da abertura excepcional.

##### Substituição da configuração regular

A exceção ativa deverá substituir a configuração semanal correspondente à data e ao período.

Não deverá ocorrer uma combinação implícita de horários regulares e excepcionais.

Quando não existir exceção ativa, a aplicação deverá utilizar a configuração semanal regular.

Quando não existir configuração regular nem exceção de abertura válida, o período deverá ser considerado indisponível.

##### Fechamento durante o dia inteiro

A modelagem inicial utilizará registros separados por período.

Para fechar o restaurante durante um dia inteiro, deverão ser configuradas exceções para ALMOCO e JANTAR.

Exemplo demonstrativo:

| Data | Período | Fechado | Motivo |
|---|---|---|---|
| 25/12/2026 | ALMOCO | TRUE | Feriado |
| 25/12/2026 | JANTAR | TRUE | Feriado |

O exemplo não representa uma confirmação do calendário oficial de funcionamento do restaurante.

##### Funcionamento em dia normalmente fechado

Uma exceção poderá permitir funcionamento em uma data que não possua configuração semanal regular.

Nesse caso, os horários excepcionais deverão ser definidos integralmente.

A disponibilidade dos pedidos dependerá também das configurações gerais, dos canais de venda, dos produtos e das modalidades de atendimento.

A abertura excepcional não deverá criar automaticamente novos horários de entrega.

Os horários existentes deverão ser validados para a data e o período correspondente.

##### Prioridade das exceções

As exceções ativas deverão possuir prioridade sobre os horários semanais.

Entretanto, uma exceção de abertura não deverá ignorar:

- Desativação geral dos pedidos Web.
- Desativação do canal de venda.
- Desativação de um tipo de atendimento.
- Indisponibilidade dos produtos.
- Limites de distância de entrega.
- Capacidade dos horários.
- Antecedência mínima.
- Exceções específicas de capacidade.

A disponibilidade final deverá resultar da combinação consistente das regras aplicáveis.

##### Relação com exceções de entrega

A tabela excecoes_funcionamento controlará o funcionamento geral do período.

A tabela excecoes_horarios_entrega controlará a capacidade de horários específicos de entrega.

Uma exceção de funcionamento poderá tornar indisponíveis todos os horários de um período.

Uma exceção de capacidade poderá tornar indisponível somente uma faixa de entrega.

As duas estruturas deverão ser utilizadas de maneira complementar.

##### Preservação dos pedidos existentes

A criação ou alteração de uma exceção não deverá excluir pedidos anteriormente confirmados.

O sistema deverá identificar pedidos afetados.

O administrador deverá avaliar a necessidade de:

- Manter o atendimento.
- Alterar o horário.
- Comunicar o cliente.
- Cancelar o pedido com justificativa.
- Solicitar devolução financeira quando aplicável.

Essas operações deverão utilizar os procedimentos específicos de pedidos e pagamentos.

##### Desativação da exceção

Uma exceção poderá ser desativada.

Quando desativada, deixará de substituir a configuração semanal.

A configuração regular deverá voltar a ser considerada quando existir.

A desativação não deverá modificar automaticamente pedidos já registrados.

##### Histórico

As exceções deverão permanecer disponíveis para consultas administrativas conforme as políticas de retenção estabelecidas.

O atributo motivo permitirá identificar a justificativa da configuração.

Os registros não deverão ser utilizados para modificar artificialmente informações históricas de pedidos ou operações financeiras.

#### Relacionamentos

A tabela excecoes_funcionamento não possuirá chaves estrangeiras.

Sua relação com os horários regulares ocorrerá logicamente por meio da data, do dia da semana e do período de atendimento.

Não será necessário associar fisicamente cada exceção a um registro da tabela horarios_funcionamento.

Essa estrutura permitirá configurar funcionamento excepcional mesmo em dias sem configuração semanal regular.

### 10.5. Centralização das configurações

O PostgreSQL será a fonte central das configurações comerciais e operacionais do restaurante.

O Sistema da Loja deverá permitir a consulta e a alteração autorizada dessas configurações.

O Web Site App deverá consumir as informações públicas disponibilizadas pelo Back-end.

As aplicações não deverão manter configurações comerciais independentes e contraditórias.

Os valores apresentados no Front-end deverão corresponder às informações vigentes no Back-end.

#### Fluxo conceitual de atualização

1. O administrador altera uma configuração no Sistema da Loja.
2. O Front-end envia a solicitação à API.
3. O Back-end valida a autenticação e a autorização.
4. O Back-end valida os dados e as regras de negócio.
5. O PostgreSQL registra a alteração.
6. A transação é confirmada.
7. As aplicações consultam ou recebem as informações atualizadas.
8. Novas operações passam a considerar a configuração vigente.

As notificações de atualização deverão ocorrer somente após a confirmação das operações correspondentes.

### 10.6. Disponibilidade operacional dos pedidos

A disponibilidade de novos pedidos deverá ser calculada pelo Back-end.

A aplicação deverá considerar diferentes níveis de configuração.

| Nível | Informação consultada |
|---|---|
| Configuração geral | configuracoes_loja |
| Canal de venda | canais_venda |
| Funcionamento semanal | horarios_funcionamento |
| Funcionamento excepcional | excecoes_funcionamento |
| Disponibilidade dos produtos | categorias e produtos |
| Horários de entrega | horarios_entrega |
| Capacidade excepcional | excecoes_horarios_entrega |
| Distância e taxa | configuracoes_loja e taxas_entrega |
| Formas de pagamento | formas_pagamento |

Nem todas as verificações serão aplicáveis a todas as modalidades.

Pedidos de retirada não deverão consumir vagas de entrega.

Pedidos de consumo no local não deverão exigir endereço de entrega.

Pedidos externos não deverão utilizar automaticamente a capacidade de entrega própria.

A confirmação de um pedido deverá revalidar as condições aplicáveis no momento da operação.

### 10.7. Configuração operacional inicial

#### Horários regulares

| Período | Dias | Funcionamento | Recebimento Web |
|---|---|---|---|
| Almoço | Segunda a sexta-feira | 11:30 às 14:00 | 09:00 às 14:00 |
| Jantar | Quarta a sexta-feira | 19:00 às 22:00 | 18:30 às 22:00 |

#### Horários de entrega própria

| Almoço | Jantar | Capacidade por horário |
|---|---|---:|
| 11:30 | 19:30 | 5 |
| 12:00 | 20:00 | 5 |
| 12:30 | 20:30 | 5 |
| 13:00 | 21:00 | 5 |
| 13:30 | 21:30 | 5 |

A capacidade deverá ser compartilhada entre o Sistema da Loja e o Web Site App.

Pedidos de entrega das plataformas externas não deverão consumir essas vagas.

#### Capacidade teórica

| Período | Horários por dia | Capacidade por dia | Dias por semana | Capacidade semanal |
|---|---:|---:|---:|---:|
| Almoço | 5 | 25 | 5 | 125 |
| Jantar | 5 | 25 | 3 | 75 |
| Total | — | — | — | 200 |

A capacidade apresentada representa o limite teórico inicial de pedidos de entrega própria.

A capacidade efetiva dependerá das configurações vigentes, das exceções, da antecedência mínima e das condições operacionais.

Não representa uma previsão de vendas nem uma garantia de capacidade logística real.

#### Configurações de distância

| Configuração | Valor |
|---|---|
| Entrega gratuita | Até 4 km |
| Entrega com taxa | Acima de 4 km até 7,5 km |
| Entrega indisponível | Acima de 7,5 km |
| Antecedência mínima | 30 minutos |
| Agendamento | Mesma data operacional |

Os valores das taxas progressivas deverão ser definidos posteriormente pelo restaurante.

### 10.8. Exemplos de funcionamento

#### Exemplo 1 — Recebimento antecipado no almoço

| Informação | Valor |
|---|---|
| Dia | Segunda-feira |
| Horário atual | 10:00 |
| Atendimento presencial | Fechado |
| Recebimento Web | Disponível |
| Período | ALMOCO |

O cliente poderá realizar um pedido antecipado, desde que as demais condições sejam atendidas.

#### Exemplo 2 — Recebimento antecipado no jantar

| Informação | Valor |
|---|---|
| Dia | Quarta-feira |
| Horário atual | 18:45 |
| Atendimento presencial | Fechado |
| Recebimento Web | Disponível |
| Período | JANTAR |

O cliente poderá realizar um pedido para o período do jantar.

#### Exemplo 3 — Jantar indisponível

| Informação | Valor |
|---|---|
| Dia | Segunda-feira |
| Horário atual | 19:30 |
| Configuração regular de jantar | Inexistente |
| Exceção de abertura | Inexistente |

Resultado: novos pedidos próprios de jantar indisponíveis.

#### Exemplo 4 — Encerramento dos horários de entrega

| Informação | Valor |
|---|---|
| Dia | Sexta-feira |
| Horário atual | 13:15 |
| Último horário de entrega | 13:30 |
| Antecedência mínima | 30 minutos |

Resultado: nenhum horário restante de entrega própria atende à antecedência mínima.

O recebimento de pedidos para retirada ou consumo no local poderá permanecer disponível até o encerramento do período, respeitando as demais condições.

#### Exemplo 5 — Pedidos Web desabilitados

| Configuração | Valor |
|---|---|
| canais_venda.aceita_pedidos (canal WEB) | FALSE |
| Canal WEB ativo | TRUE |
| Canal WEB aceita_pedidos | TRUE |
| Funcionamento regular | Disponível |

Resultado: novos pedidos pelo Web Site App indisponíveis.

O cadastro manual poderá permanecer disponível conforme suas próprias regras.

#### Exemplo 6 — Entregas próprias desabilitadas

| Configuração | Valor |
|---|---|
| aceita_entregas | FALSE |
| aceita_retiradas | TRUE |
| aceita_consumo_local | TRUE |

Resultado: novas entregas próprias indisponíveis.

Retiradas e consumo no local poderão permanecer disponíveis.

#### Exemplo 7 — Fechamento excepcional

| Informação | Valor |
|---|---|
| Funcionamento semanal | Disponível |
| Exceção ativa | Sim |
| fechado | TRUE |

Resultado: período indisponível para novos pedidos próprios.

A exceção deverá prevalecer sobre a configuração semanal.

#### Exemplo 8 — Horário excepcional reduzido

| Informação | Valor |
|---|---|
| Funcionamento regular | 11:30 às 14:00 |
| Funcionamento excepcional | 11:30 às 13:00 |
| Recebimento Web excepcional | 09:00 às 13:00 |

Resultado: o funcionamento efetivo deverá considerar os horários excepcionais.

Os horários de entrega incompatíveis deverão ficar indisponíveis para novas reservas.

#### Exemplo 9 — Integração externa desabilitada

| Configuração | Valor |
|---|---|
| Canal | iFood |
| ativo | TRUE |
| integracao_ativa | FALSE |

Resultado: a integração automática estará administrativamente desabilitada.

Essa configuração não comprova que a loja esteja fechada no iFood.

Os registros históricos deverão permanecer disponíveis.

### 10.9. Segurança das configurações administrativas

As operações de alteração deverão exigir autenticação e autorização administrativa.

A API pública deverá disponibilizar somente as informações necessárias ao funcionamento do Web Site App.

Informações públicas poderão incluir:

- Nome comercial.
- Descrição institucional.
- Identidade visual.
- Contatos comerciais autorizados.
- Endereço público.
- Horários de funcionamento.
- Disponibilidade de pedidos.
- Modalidades de atendimento.
- Informações comerciais de entrega.
- Mensagens de indisponibilidade.

A API pública não deverá disponibilizar:

- Senhas.
- Hashes de autenticação.
- Tokens privados.
- Credenciais de integração.
- Informações internas de segurança.
- Configurações técnicas desnecessárias ao cliente.

As respostas públicas deverão utilizar estruturas específicas de transferência de dados.

O Back-end não deverá expor diretamente todas as propriedades das entidades administrativas.

### 10.10. Integração com as aplicações

#### Sistema da Loja

O Sistema da Loja deverá utilizar este módulo principalmente nas páginas de Canais de Venda e Configurações.

As funcionalidades previstas incluem:

- Consulta dos canais comerciais.
- Controle da disponibilidade dos canais.
- Configuração das integrações autorizadas.
- Alteração dos dados institucionais.
- Configuração dos tipos de atendimento.
- Controle do recebimento de pedidos digitais.
- Configuração dos horários regulares.
- Cadastro de exceções de funcionamento.
- Configuração dos limites de entrega.
- Consulta da disponibilidade operacional.

#### Web Site App

O Web Site App deverá utilizar as informações públicas para:

- Apresentar os dados do restaurante.
- Informar os horários de funcionamento.
- Apresentar a disponibilidade de pedidos.
- Identificar os períodos comerciais.
- Disponibilizar os tipos de atendimento autorizados.
- Consultar os horários de entrega.
- Calcular ou consultar as taxas aplicáveis.
- Apresentar mensagens de indisponibilidade.
- Impedir a confirmação de pedidos incompatíveis.

O Front-end deverá apresentar as informações de disponibilidade ao cliente.

A autorização definitiva das operações deverá permanecer sob responsabilidade do Back-end.

#### Atualização e cache

As configurações poderão utilizar mecanismos controlados de cache para reduzir consultas repetitivas.

Alterações administrativas deverão invalidar ou atualizar as informações armazenadas temporariamente.

O Web Site App não deverá depender exclusivamente de configurações antigas armazenadas pelo Service Worker.

As informações comerciais deverão ser revalidadas antes da confirmação de novos pedidos.

A utilização de cache não deverá comprometer a consistência operacional.

### 10.11. Resumo do módulo

| Identificação | Tabela | Atributos | Chaves estrangeiras |
|---|---|---:|---:|
| TB-25 | canais_venda | 12 | 0 |
| TB-26 | configuracoes_loja | 28 | 0 |
| TB-27 | horarios_funcionamento | 10 | 0 |
| TB-28 | excecoes_funcionamento | 12 | 0 |
| **Total** | **4 tabelas** | **62** | **0** |

As quatro tabelas serão implementadas na migração V005__administracao_loja.sql.

A tabela canais_venda deverá ser criada antes das tabelas pedidos e repasses_plataformas.

A tabela configuracoes_loja possuirá um único registro de configuração geral.

A tabela horarios_funcionamento armazenará a configuração semanal regular.

A tabela excecoes_funcionamento armazenará alterações temporárias aplicáveis a datas específicas.

Os horários de funcionamento serão independentes dos horários específicos de entrega.

As configurações gerais serão consultadas logicamente pelo Back-end.

A migração V015__dados_iniciais.sql deverá inserir os quatro canais de venda, o registro de configuração geral e os oito períodos semanais inicialmente definidos.

Os dados institucionais não fornecidos, as taxas progressivas e as credenciais de integração não deverão ser inventados.

As restrições complementares, os índices, os triggers e as views serão implementados nas migrações correspondentes.

A estrutura apresentada corresponde à modelagem planejada e deverá ser validada durante a implementação física e os testes.

### 10.12. Complementações técnicas e funcionais

As complementações apresentadas nesta seção correspondem aos apontamentos AT-17, AT-18, AT-19 e AT-20, aprovados durante a auditoria técnica e funcional da modelagem do banco de dados.

Essas definições reforçam a centralização das configurações comerciais, a organização dos períodos de atendimento, a consistência dos horários de funcionamento e a aplicação das regras de disponibilidade operacional.

#### 10.12.1. Centralização da autorização de pedidos Web — AT-17

O controle de recebimento de novos pedidos pelo Web Site App deverá permanecer centralizado na tabela canais_venda.

O atributo aceita_pedidos_web foi removido da tabela configuracoes_loja para evitar a duplicidade de configurações com a mesma finalidade.

A autorização operacional deverá utilizar o atributo aceita_pedidos do registro correspondente ao código WEB.

##### Responsabilidades dos atributos

| Atributo | Finalidade |
|---|---|
| ativo | Define se o canal permanece ativo no cadastro |
| aceita_pedidos | Define se o canal está autorizado a receber novos pedidos |
| integracao_ativa | Define se a integração correspondente está administrativamente habilitada |

Esses atributos possuem responsabilidades distintas e não deverão ser utilizados como equivalentes.

A habilitação administrativa de uma integração não deverá representar automaticamente a confirmação de que o serviço externo está conectado ou operacional.

##### Canais de venda

| Código | Canal | Tipo |
|---|---|---|
| LOJ | Sistema da Loja | INTERNO |
| WEB | Web Site App | PROPRIO_DIGITAL |
| IFO | iFood | EXTERNO |
| 99F | 99Food | EXTERNO |

Cada canal deverá possuir seu próprio controle de disponibilidade operacional.

A desativação do recebimento de pedidos pelo Web Site App não deverá desativar automaticamente o cadastro manual de pedidos pelo Sistema da Loja.

A desativação de um canal externo no Lelé Conecta não deverá ser interpretada automaticamente como fechamento do estabelecimento na plataforma correspondente.

O fechamento efetivo de uma loja em plataforma externa dependerá dos recursos disponibilizados pela integração autorizada.

##### Condições de disponibilidade

| Canal ativo | Aceita pedidos | Resultado para novos pedidos próprios |
|---|---|---|
| TRUE | TRUE | Prosseguir com as demais validações |
| TRUE | FALSE | Bloquear novos pedidos |
| FALSE | TRUE | Bloquear novos pedidos |
| FALSE | FALSE | Bloquear novos pedidos |

A autorização do canal não deverá substituir as demais validações comerciais e operacionais.

A existência de pedidos anteriormente confirmados não deverá impedir a desativação administrativa do recebimento de novos pedidos.

Os pedidos existentes deverão permanecer disponíveis para acompanhamento e tratamento operacional.

A importação e a sincronização de pedidos externos anteriormente confirmados deverão respeitar as condições específicas das respectivas integrações.

##### Integração com as aplicações

O Sistema da Loja deverá disponibilizar os controles administrativos dos canais de venda.

O Web Site App deverá consultar a disponibilidade do canal WEB por meio do Back-end.

A indisponibilidade do recebimento de pedidos não deverá impedir automaticamente a consulta pública ao cardápio.

O Back-end deverá revalidar a autorização do canal antes da confirmação de cada novo pedido.

Não deverá existir uma segunda configuração independente para controlar o recebimento de pedidos pelo Web Site App.

#### 10.12.2. Organização dos períodos de funcionamento — AT-18

A tabela horarios_funcionamento deverá utilizar exclusivamente os períodos ALMOCO e JANTAR.

O valor INTEGRAL foi removido dos valores permitidos para o atributo periodo.

##### Períodos permitidos

| Valor | Finalidade |
|---|---|
| ALMOCO | Identifica o período comercial de almoço |
| JANTAR | Identifica o período comercial de jantar |

A organização deverá permanecer compatível com os períodos utilizados nas tabelas pedidos, horarios_entrega, caixas e excecoes_funcionamento.

A classificação dos produtos poderá utilizar o valor AMBOS para indicar disponibilidade nos dois períodos.

O valor AMBOS não deverá ser utilizado como período operacional de um pedido, caixa ou horário de funcionamento.

##### Configuração semanal inicial

| Dia da semana | Período | Abertura | Fechamento | Início dos pedidos Web | Fim dos pedidos Web |
|---|---|---|---|---|---|
| Segunda-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Terça-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Quarta-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Quarta-feira | JANTAR | 19:00 | 22:00 | 18:30 | 22:00 |
| Quinta-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Quinta-feira | JANTAR | 19:00 | 22:00 | 18:30 | 22:00 |
| Sexta-feira | ALMOCO | 11:30 | 14:00 | 09:00 | 14:00 |
| Sexta-feira | JANTAR | 19:00 | 22:00 | 18:30 | 22:00 |

A configuração inicial deverá possuir oito registros semanais.

Os períodos não cadastrados ou desativados deverão ser considerados indisponíveis, salvo quando existir uma exceção ativa de funcionamento que autorize expressamente a abertura.

A configuração inicial deverá ser inserida na migração V015__dados_iniciais.sql.

##### Independência dos horários

Os horários de funcionamento do estabelecimento não deverão ser confundidos com os horários de recebimento de pedidos pelo Web Site App.

O recebimento antecipado de pedidos deverá ser permitido conforme a configuração do período correspondente.

A abertura antecipada do recebimento de pedidos não deverá representar automaticamente a abertura física do restaurante.

Os horários específicos de entrega deverão permanecer registrados na tabela horarios_entrega.

A disponibilidade de entregas deverá respeitar o funcionamento efetivo do período, a antecedência mínima, a capacidade e as demais regras comerciais.

#### 10.12.3. Prevenção da sobreposição de horários — AT-19

O Lelé Conecta deverá impedir configurações de funcionamento que produzam períodos operacionais incompatíveis ou sobrepostos.

A validação deverá considerar os horários semanais e as exceções aplicáveis a datas específicas.

##### Validação dos horários individuais

Cada período de funcionamento ativo deverá possuir horários válidos de abertura e fechamento.

O horário de abertura deverá ser anterior ao horário de fechamento.

A configuração inicial não deverá contemplar períodos que atravessem a meia-noite.

Os atributos inicio_pedidos_web e fim_pedidos_web deverão ser informados conjuntamente ou permanecer conjuntamente nulos.

Quando informados, o horário inicial de recebimento deverá ser anterior ao horário final.

O horário inicial de recebimento poderá ser anterior ao horário de abertura física do estabelecimento.

O horário final de recebimento não deverá ultrapassar o horário de fechamento do período correspondente.

Quando ambos os horários de recebimento Web estiverem nulos, o recebimento digital deverá permanecer indisponível naquele período.

##### Unicidade dos períodos semanais

A tabela horarios_funcionamento deverá possuir uma restrição de unicidade composta pelos atributos dia_semana e periodo.

Não deverão existir dois registros semanais para o mesmo dia da semana e período.

As alterações deverão atualizar o registro correspondente em vez de produzir registros duplicados.

##### Prevenção de sobreposição

Os períodos ativos de almoço e jantar não deverão possuir sobreposição dos respectivos horários de funcionamento em um mesmo dia.

As janelas ativas de recebimento de pedidos Web também deverão ser validadas para evitar ambiguidades entre os períodos comerciais.

Para a configuração inicial, o período de almoço deverá anteceder o período de jantar quando ambos estiverem disponíveis na mesma data.

O encerramento de um intervalo poderá coincidir com o início de outro sem representar sobreposição.

Os intervalos deverão considerar o horário inicial inclusivo e o horário final exclusivo para a autorização de novos pedidos.

##### Exemplos de validação

| Almoço | Jantar | Resultado |
|---|---|---|
| 11:30–14:00 | 19:00–22:00 | Permitido |
| 11:30–15:00 | 14:30–22:00 | Bloqueado |
| 11:30–14:00 | 14:00–22:00 | Permitido quanto à sobreposição |
| 14:00–11:30 | 19:00–22:00 | Bloqueado |

Os exemplos diferentes da configuração semanal inicial são exclusivamente demonstrativos.

A ausência de sobreposição não deverá substituir as demais validações operacionais.

##### Validação das exceções

A tabela excecoes_funcionamento deverá possuir uma restrição de unicidade composta pelos atributos data e periodo.

Uma exceção ativa deverá substituir a configuração semanal do período correspondente naquela data.

Uma exceção de fechamento deverá tornar o período indisponível.

Uma exceção de funcionamento especial deverá possuir horários válidos de abertura e fechamento.

Os horários de recebimento Web deverão respeitar as mesmas validações aplicáveis à configuração semanal.

O Back-end deverá verificar os horários efetivos dos dois períodos após a aplicação das exceções.

Uma exceção de funcionamento não deverá produzir sobreposição com outro período efetivamente disponível na mesma data.

##### Alterações da configuração semanal

Uma alteração dos horários semanais poderá afetar a compatibilidade com exceções futuras anteriormente cadastradas.

O Back-end deverá verificar as exceções ativas relevantes antes de confirmar alterações que possam produzir conflitos.

Caso exista incompatibilidade, a operação deverá ser bloqueada até que as configurações conflitantes sejam ajustadas.

O sistema não deverá excluir ou desativar automaticamente exceções anteriormente cadastradas para eliminar conflitos.

##### Controle de concorrência

A validação dos horários deverá ocorrer dentro de uma operação transacional.

Alterações simultâneas da configuração semanal e das exceções deverão utilizar uma estratégia de concorrência compatível.

O registro único da tabela configuracoes_loja poderá ser utilizado como ponto comum de bloqueio transacional para serializar alterações administrativas relacionadas ao funcionamento.

Após a obtenção do bloqueio, o Back-end deverá consultar novamente as configurações relevantes antes de confirmar a alteração.

A estratégia definitiva deverá ser validada durante a implementação dos serviços administrativos.

##### Responsabilidades do banco de dados

O PostgreSQL deverá garantir:

- Valores permitidos para os períodos.
- Valores permitidos para os dias da semana.
- Unicidade dos registros semanais.
- Unicidade das exceções por data e período.
- Validade dos horários individuais.
- Consistência dos campos obrigatórios e condicionais.

As validações que dependam da comparação entre diferentes registros deverão utilizar mecanismos transacionais apropriados.

Restrições CHECK não deverão ser utilizadas para consultar diretamente outros registros ou tabelas.

A implementação das restrições complementares deverá respeitar a organização das migrações planejadas.

#### 10.12.4. Prioridade das configurações e exceções — AT-20

A disponibilidade comercial do Lelé Conecta deverá ser determinada pela combinação das configurações gerais, dos canais de venda, dos horários efetivos de funcionamento, dos produtos e das condições específicas de atendimento.

Nenhuma configuração isolada deverá ser considerada suficiente para autorizar um novo pedido.

##### Configurações gerais

A tabela configuracoes_loja deverá manter um único registro de configuração geral.

Os atributos aceita_entregas, aceita_retiradas e aceita_consumo_local deverão controlar a disponibilidade das respectivas modalidades de atendimento próprio.

| Atributo | Modalidade |
|---|---|
| aceita_entregas | ENTREGA |
| aceita_retiradas | RETIRADA |
| aceita_consumo_local | CONSUMO_LOCAL |

A desativação de uma modalidade deverá impedir novos pedidos próprios daquela modalidade.

Os pedidos anteriormente confirmados deverão permanecer preservados.

As operações provenientes de plataformas externas deverão respeitar as condições comerciais e operacionais das respectivas integrações.

##### Determinação do funcionamento efetivo

O Back-end deverá identificar a data de referência e o período comercial solicitado.

A data e os horários deverão ser interpretados utilizando o fuso horário configurado para o estabelecimento.

A configuração inicial deverá utilizar America/Sao_Paulo.

A determinação do funcionamento efetivo deverá considerar:

- Configuração semanal correspondente ao dia da semana e período.
- Existência de uma exceção ativa para a data e período.
- Condição de fechamento ou abertura especial.
- Horários efetivos de funcionamento.
- Horários efetivos de recebimento de pedidos Web.

Uma exceção ativa deverá possuir prioridade sobre a configuração semanal correspondente.

Uma exceção desativada deverá ser desconsiderada.

##### Prioridade das exceções

| Configuração semanal | Exceção ativa | Resultado |
|---|---|---|
| Disponível | Inexistente | Utilizar horário semanal |
| Disponível | Fechamento | Período indisponível |
| Disponível | Horário especial | Utilizar horário especial |
| Indisponível | Abertura especial | Utilizar horário especial |
| Indisponível | Inexistente | Período indisponível |

A abertura especial deverá possuir uma configuração completa e válida para o período correspondente.

Uma exceção de abertura não deverá reativar automaticamente canais ou modalidades de atendimento desativados.

Uma exceção de fechamento não deverá cancelar automaticamente pedidos anteriormente confirmados.

O fechamento durante um período com pedidos existentes deverá exigir tratamento operacional pelo administrador.

##### Ordem de validação de novos pedidos próprios

O Back-end deverá considerar a seguinte ordem lógica de validação:

| Ordem | Validação |
|---:|---|
| 1 | Canal de venda ativo e autorizado |
| 2 | Modalidade de atendimento permitida |
| 3 | Funcionamento efetivo da data e período |
| 4 | Janela de recebimento aplicável ao canal |
| 5 | Disponibilidade e período comercial dos produtos |
| 6 | Validação dos itens, preços e promoções |
| 7 | Horário de entrega válido, quando aplicável |
| 8 | Distância e taxa de entrega, quando aplicável |
| 9 | Antecedência mínima de entrega, quando aplicável |
| 10 | Capacidade disponível, quando aplicável |
| 11 | Demais validações comerciais e financeiras |

A aprovação de uma validação não deverá dispensar as validações posteriores.

A ordem apresentada representa a organização lógica das regras e não deverá impedir otimizações internas que preservem o mesmo resultado.

A capacidade de entrega deverá ser revalidada dentro da transação responsável pela confirmação do pedido.

##### Recebimento antecipado

O Web Site App deverá permitir o recebimento antecipado de pedidos dentro das janelas configuradas.

O cadastro manual pelo Sistema da Loja poderá ocorrer antes do início da janela de recebimento Web, desde que corresponda a um período válido da mesma data.

O cadastro manual de novos pedidos não deverá ignorar o fechamento efetivo do período, as restrições de atendimento ou as regras de entrega.

A autorização administrativa não deverá representar uma permissão irrestrita para desconsiderar as regras comerciais.

A importação histórica de pedidos externos deverá utilizar um fluxo específico de validação.

##### Exceções de horários de entrega

A tabela excecoes_horarios_entrega deverá modificar a capacidade padrão de um horário específico em determinada data.

Uma exceção de capacidade não deverá modificar os horários de funcionamento do estabelecimento.

Uma exceção de capacidade não deverá reabrir um período fechado.

Uma exceção de capacidade não deverá reativar uma modalidade de entrega desativada.

A capacidade igual a zero deverá impedir novas reservas para o horário correspondente.

A redução da capacidade não deverá cancelar automaticamente reservas anteriormente confirmadas.

##### Configurações de distância e taxa

A autorização da modalidade ENTREGA não deverá garantir automaticamente que qualquer endereço possa ser atendido.

O Back-end deverá validar:

- Distância calculada da rota.
- Limite de entrega gratuita.
- Distância máxima permitida.
- Existência de uma faixa de cobrança válida.
- Consistência das taxas configuradas.
- Disponibilidade operacional do horário solicitado.

As configurações iniciais deverão considerar entrega gratuita até 4,000 km e distância máxima de 7,500 km.

Os valores oficiais das taxas progressivas deverão ser definidos posteriormente.

A ausência de uma faixa válida para uma distância sujeita à cobrança deverá impedir a confirmação da entrega própria.

##### Preservação dos pedidos existentes

Alterações administrativas não deverão modificar automaticamente as condições comerciais dos pedidos anteriormente confirmados.

A desativação de um canal, modalidade, período ou produto deverá impedir novas operações incompatíveis.

Os registros históricos deverão permanecer preservados.

Eventuais cancelamentos, alterações de horário ou devoluções deverão utilizar os procedimentos específicos definidos nos módulos correspondentes.

##### Revalidação das configurações

As informações apresentadas pelas aplicações Front-end deverão ser consideradas informações de consulta.

A autorização definitiva de uma operação deverá ocorrer no Back-end.

As configurações relevantes deverão ser revalidadas antes da confirmação do pedido.

As alterações administrativas deverão invalidar ou atualizar os mecanismos de cache correspondentes.

O Service Worker do Web Site App não deverá utilizar informações comerciais desatualizadas para autorizar novos pedidos.

#### 10.12.5. Segurança das configurações administrativas

As operações de alteração das configurações deverão exigir autenticação e autorização administrativa.

As aplicações públicas não deverão possuir permissão para modificar diretamente os registros administrativos.

O Back-end deverá validar os dados recebidos antes da persistência.

As informações públicas deverão ser disponibilizadas por estruturas específicas de transferência de dados.

As respostas públicas não deverão incluir credenciais privadas, tokens de integração ou informações internas de segurança.

As credenciais utilizadas nas integrações deverão permanecer em configurações protegidas.

As alterações administrativas relevantes deverão possuir mecanismos apropriados de rastreabilidade.

A necessidade de estruturas complementares de auditoria administrativa deverá ser avaliada durante a implementação.

#### 10.12.6. Responsabilidades de implementação

| Camada | Responsabilidade |
|---|---|
| PostgreSQL | Persistência, unicidade, restrições e integridade transacional |
| Back-end | Validação das configurações, horários, exceções e disponibilidade |
| Sistema da Loja | Administração dos canais, horários e configurações |
| Web Site App | Consulta e apresentação das informações públicas |
| Integrações externas | Comunicação com os serviços autorizados |

As regras comerciais e operacionais deverão permanecer centralizadas no Back-end.

As aplicações Front-end não deverão determinar independentemente a autorização definitiva dos pedidos.

#### 10.12.7. Testes previstos

A implementação das complementações deverá contemplar os seguintes cenários.

##### Canais de venda

- Canal ativo e autorizado.
- Canal ativo com recebimento desativado.
- Canal inativo.
- Desativação do canal WEB sem desativar o canal LOJ.
- Consulta pública ao cardápio com recebimento desativado.
- Preservação dos pedidos anteriormente confirmados.
- Separação entre habilitação administrativa e disponibilidade efetiva da integração.

##### Horários de funcionamento

- Cadastro de período ALMOCO.
- Cadastro de período JANTAR.
- Rejeição do período INTEGRAL.
- Tentativa de duplicação de dia e período.
- Horário de abertura posterior ao fechamento.
- Horário de abertura igual ao fechamento.
- Recebimento Web antecipado.
- Recebimento Web posterior ao fechamento.
- Preenchimento parcial da janela de recebimento.
- Ausência de janela de recebimento Web.
- Sobreposição entre períodos ativos.
- Sobreposição entre janelas de recebimento Web.
- Alterações administrativas simultâneas.

##### Exceções de funcionamento

- Fechamento excepcional do almoço.
- Fechamento excepcional do jantar.
- Fechamento integral de uma data por meio de dois registros.
- Abertura especial em data sem funcionamento semanal.
- Alteração excepcional dos horários.
- Exceção desativada.
- Tentativa de duplicação de data e período.
- Sobreposição causada por horário excepcional.
- Alteração semanal incompatível com exceção futura.
- Preservação dos pedidos anteriormente confirmados.

##### Prioridade das configurações

- Canal WEB desativado durante funcionamento regular.
- Modalidade ENTREGA desativada durante funcionamento regular.
- Exceção de abertura com canal desativado.
- Exceção de abertura com modalidade desativada.
- Exceção de fechamento com horário de entrega ativo.
- Horário de entrega com capacidade igual a zero.
- Horário de entrega sem vagas disponíveis.
- Produto indisponível durante funcionamento regular.
- Produto incompatível com o período comercial.
- Endereço acima da distância máxima permitida.
- Ausência de faixa válida de cobrança.
- Tentativa de confirmação com configurações desatualizadas.
- Cadastro manual antecipado em período válido.
- Tentativa de novo pedido após o fechamento.

Os testes deverão ser distribuídos entre os scripts de validação do banco de dados, os testes de concorrência e os testes de integração do Back-end.

#### 10.12.8. Impacto na modelagem

As complementações desta seção preservam as quatro tabelas do módulo de administração da loja.

A remoção do atributo aceita_pedidos_web foi realizada anteriormente durante as correções estruturais.

A remoção do valor INTEGRAL modifica somente os valores permitidos para o atributo periodo.

| Elemento | Quantidade atual |
|---|---:|
| Tabelas de negócio | 4 |
| Atributos | 62 |
| Chaves primárias | 4 |
| Chaves estrangeiras | 0 |

As tabelas permanecerão organizadas na migração V005__administracao_loja.sql.

As restrições complementares deverão ser implementadas nas migrações correspondentes.

A configuração inicial dos canais de venda, das informações gerais e dos horários semanais deverá ser inserida na migração V015__dados_iniciais.sql.

Os valores institucionais não fornecidos, as credenciais de integração e as taxas oficiais de entrega não deverão ser inventados.

As definições desta seção deverão ser consideradas durante a elaboração dos scripts SQL, a implementação do Back-end e os testes de integridade administrativa e operacional.


## 11. Consolidação final — decisões de 17/12/2026

### 11.1. AT-06 — contexto promocional

Para pedidos próprios, registrar no momento da confirmação um objeto JSONB versionado com a condição promocional aplicável (ou indicação explícita de ausência de promoção), identificação, tipo, quantidade mínima, preço promocional e conjunto de IDs de produtos elegíveis no contexto original. Esta última informação permite avaliar produtos adicionados posteriormente, inclusive quando o pedido original tinha apenas uma marmita. O contexto não muda em edições. Para pedidos externos, não aplicar promoção própria; contexto pode ser nulo. A elegibilidade de cada item é registrada em elegivel_promocao_marmita. Novas unidades exigem disponibilidade atual; itens existentes preservam preço normal registrado e novos produtos usam preço normal vigente. Recalcular com a condição original, apresentar diferenças e registrar histórico. Não aplicar retroativamente promoção criada depois. A estrutura interna do JSON é uma convenção técnica proposta para implementação.

### 11.2. AT-09/10 — novas tentativas

Preservar a primeira saída e a reserva original. Não liberar vaga consumida nem reagendar para outra faixa após a saída. Registrar nova tentativa no histórico, sem nova reserva; a tentativa depende de viabilidade operacional e não constitui promessa de outro horário. Futuras reservas múltiplas exigirão revisão estrutural.

### 11.3. AT-12/14 — estornos concorrentes

Bloquear o pedido antes dos pagamentos, em ordem estável. Limitar nova solicitação ao menor valor entre saldo estornável do pagamento e obrigação líquida de devolução do pedido menos estornos pendentes/em processamento de todos os pagamentos. Estornos confirmados já reduzem o líquido recebido e não devem ser subtraídos duas vezes. Confirmar de forma idempotente; registrar recebimentos reais tardios e tratar excesso. Não realizar chamadas externas mantendo bloqueios longos.
