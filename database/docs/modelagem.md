# Lelé Conecta — Modelagem do Banco de Dados

## 1. Introdução

Este documento apresenta a arquitetura, a organização e as decisões técnicas relacionadas à modelagem do banco de dados do Lelé Conecta, desenvolvido para o restaurante Lelé da Cuca.

A modelagem foi elaborada considerando as necessidades administrativas, comerciais, financeiras e operacionais do restaurante, permitindo a integração entre o Web Site App, o Sistema da Loja e os canais externos de venda.

O banco de dados será responsável pelo armazenamento centralizado das informações, garantindo consistência, integridade, segurança e disponibilidade dos dados utilizados pela aplicação.

## 2. Objetivos da modelagem

- Representar as necessidades reais do restaurante.
- Centralizar os dados utilizados pelos diferentes canais de venda.
- Evitar duplicações desnecessárias de informações.
- Garantir a integridade dos relacionamentos.
- Preservar o histórico das operações comerciais.
- Permitir o gerenciamento de clientes, produtos, pedidos e entregas.
- Organizar os pagamentos e as movimentações financeiras.
- Proteger informações pessoais e administrativas.
- Facilitar a manutenção e a evolução do sistema.

## 3. Arquitetura do banco de dados

O Lelé Conecta utiliza uma arquitetura relacional centralizada, baseada no PostgreSQL.

O acesso ao banco de dados será realizado exclusivamente pelo Back-end da aplicação e por ferramentas administrativas autorizadas.

O Web Site App e o Sistema da Loja realizarão suas operações por meio da API REST, desenvolvida em Java com Spring Boot.

```mermaid
flowchart TD
    A[Web Site App]
    B[Sistema da Loja]
    C[iFood]
    D[99Food]
    E[API REST - Spring Boot]
    F[Serviços e regras de negócio]
    G[Spring Data JPA e Hibernate]
    H[(PostgreSQL)]
    I[Flyway]

    A --> E
    B --> E
    C -. Integração prevista .-> E
    D -. Integração prevista .-> E
    E --> F
    F --> G
    G --> H
    I --> H
```

As integrações automáticas com iFood e 99Food dependem da disponibilidade, autorização e condições de acesso às respectivas APIs.

A arquitetura não prevê acesso direto dos sistemas Front-end ao PostgreSQL.

## 4. Níveis da modelagem

### 4.1. Modelagem conceitual

A modelagem conceitual identifica as principais entidades do sistema e suas responsabilidades dentro do contexto do restaurante.

As entidades representam usuários administrativos, clientes, produtos, categorias, promoções, pedidos, entregas, pagamentos, canais de venda e demais informações necessárias à operação.

### 4.2. Modelagem lógica

A modelagem lógica define:

- Entidades e atributos.
- Chaves primárias.
- Chaves estrangeiras.
- Cardinalidades.
- Obrigatoriedade dos atributos.
- Relacionamentos.
- Restrições de integridade.
- Regras de negócio.

A estrutura lógica inicial contempla 28 tabelas e 29 chaves estrangeiras.

### 4.3. Modelagem física

A modelagem física corresponde à implementação da estrutura no PostgreSQL por meio de scripts SQL.

Essa implementação será organizada em migrações versionadas pelo Flyway, contemplando:

- Extensões.
- Funções auxiliares.
- Tabelas.
- Restrições.
- Sequências.
- Índices.
- Triggers.
- Views.
- Dados iniciais.

A implementação física será realizada após a conclusão da documentação e da organização dos arquivos SQL.

## 5. Organização dos módulos

A estrutura do banco de dados está dividida em sete módulos funcionais.

| Módulo | Quantidade de tabelas |
|---|---:|
| Usuários, clientes e segurança | 7 |
| Cardápio e promoções | 3 |
| Pedidos | 4 |
| Entregas e horários | 4 |
| Pagamentos e financeiro | 6 |
| Administração da loja | 4 |
| Total | 28 |

Para fins de execução das migrações, o módulo de entregas e horários será dividido entre as versões V006 e V008.

## 6. Entidades do banco de dados

### 6.1. Usuários, clientes e segurança

| Identificação | Tabela | Responsabilidade |
|---|---|---|
| TB-01 | usuarios | Armazenar a conta administrativa do Sistema da Loja |
| TB-02 | recuperacoes_senha | Controlar a recuperação de acesso administrativo |
| TB-03 | eventos_seguranca | Registrar eventos relacionados à segurança |
| TB-04 | clientes | Armazenar os dados cadastrais dos clientes |
| TB-05 | enderecos | Gerenciar os endereços cadastrados pelos clientes |
| TB-06 | recuperacoes_senha_clientes | Controlar a recuperação de acesso dos clientes |
| TB-07 | verificacoes_email_clientes | Controlar a verificação dos e-mails dos clientes |

O Sistema da Loja possuirá somente uma conta administrativa.

As contas dos clientes serão independentes da conta administrativa.

O cadastro de clientes será opcional para a realização de pedidos. Entretanto, a criação de uma conta exigirá a verificação do endereço de e-mail.

A estrutura não contempla uma área de gerenciamento de funcionários.

### 6.2. Cardápio e promoções

| Identificação | Tabela | Responsabilidade |
|---|---|---|
| TB-08 | categorias | Organizar os produtos em categorias |
| TB-09 | produtos | Armazenar os produtos comercializados pelo restaurante |
| TB-10 | promocoes | Gerenciar as regras promocionais |

Os produtos poderão ser classificados por categoria, disponibilidade, destaque, ordem de exibição e período de venda.

Os períodos de comercialização serão almoço, jantar ou ambos.

Os produtos serão comercializados com os ingredientes definidos no cardápio, sem uma estrutura específica para adicionais.

A promoção da Marmita do Dia será controlada pela tabela promocoes, considerando os produtos elegíveis cadastrados na tabela produtos.

Quando a promoção estiver ativa, a compra de duas ou mais marmitas elegíveis permitirá a aplicação do preço promocional de R$ 19,00 por unidade, inclusive quando forem escolhidas marmitas diferentes.

O preço promocional poderá ser configurado administrativamente, respeitando as regras de negócio.

### 6.3. Pedidos

| Identificação | Tabela | Responsabilidade |
|---|---|---|
| TB-11 | pedidos | Armazenar as informações principais dos pedidos |
| TB-12 | itens_pedido | Armazenar os produtos e valores de cada pedido |
| TB-13 | historico_status_pedido | Registrar as alterações de status dos pedidos |
| TB-14 | historico_alteracoes_pedido | Registrar alterações realizadas nos pedidos |

Os pedidos poderão ser originados pelos seguintes canais:

- Sistema da Loja.
- Web Site App.
- iFood.
- 99Food.

Os tipos de atendimento serão:

- Consumo no local.
- Retirada.
- Entrega.

Os pedidos manuais realizados pelo Sistema da Loja não exigirão a identificação de uma origem específica, como WhatsApp ou atendimento presencial.

Os pedidos de consumo no local serão identificados pelo nome do cliente, sem utilização de números de mesa.

Cada pedido deverá possuir pelo menos um item e um registro inicial em seu histórico de status.

A numeração comercial será independente para cada canal de venda.

### 6.4. Entregas e horários

| Identificação | Tabela | Responsabilidade |
|---|---|---|
| TB-15 | horarios_entrega | Definir os horários e capacidades de entrega |
| TB-16 | entregas | Armazenar as informações específicas das entregas |
| TB-17 | taxas_entrega | Definir as taxas de entrega por distância |
| TB-18 | excecoes_horarios_entrega | Permitir alterações de capacidade em datas específicas |

As entregas próprias serão controladas por horários e capacidades máximas.

Os horários iniciais de entrega serão:

| Almoço | Jantar |
|---|---|
| 11:30 | 19:30 |
| 12:00 | 20:00 |
| 12:30 | 20:30 |
| 13:00 | 21:00 |
| 13:30 | 21:30 |

Cada horário possuirá capacidade inicial de cinco pedidos.

A capacidade será compartilhada entre o Web Site App e o Sistema da Loja para as entregas próprias.

As entregas realizadas pelas plataformas externas não ocuparão as vagas destinadas às entregas próprias.

O agendamento deverá respeitar a antecedência mínima configurada, inicialmente definida em 30 minutos, e será permitido somente para o mesmo dia.

A distância será calculada considerando o percurso de entrega, e não apenas a distância em linha reta.

As entregas próprias possuirão gratuidade até 4 km e distância máxima inicial de 7,5 km.

Os valores das taxas progressivas serão definidos posteriormente pelo restaurante.

### 6.5. Pagamentos e financeiro

| Identificação | Tabela | Responsabilidade |
|---|---|---|
| TB-19 | formas_pagamento | Armazenar as formas de pagamento disponíveis |
| TB-20 | pagamentos | Registrar os pagamentos dos pedidos |
| TB-21 | estornos_pagamento | Controlar as solicitações e confirmações de estorno |
| TB-22 | repasses_plataformas | Registrar os repasses financeiros das plataformas externas |
| TB-23 | caixas | Controlar a abertura e o fechamento do caixa |
| TB-24 | movimentacoes_caixa | Registrar as movimentações financeiras do caixa físico |

As formas de pagamento previstas são:

- Pix.
- Dinheiro.
- Cartão de crédito.
- Cartão de débito.
- Banricompras.
- Vale-refeição.
- Vale-alimentação.
- Voucher.

Uma forma técnica de pagamento também será utilizada para representar pagamentos processados pelas plataformas externas.

Um pedido poderá possuir mais de um pagamento, permitindo a divisão do valor total entre diferentes formas de pagamento.

O controle de troco será exclusivo para pagamentos em dinheiro.

Os pagamentos poderão ocorrer no atendimento, de forma on-line ou por intermédio das plataformas externas.

Os descontos manuais não serão permitidos. Os descontos deverão ser provenientes das regras promocionais ou das informações comerciais das plataformas externas.

O controle de caixa será separado entre os períodos de almoço e jantar.

Somente as operações que movimentarem dinheiro físico deverão afetar o saldo do caixa físico.

Os pagamentos, estornos e repasses serão registrados separadamente, preservando o histórico financeiro.

### 6.6. Administração da loja

| Identificação | Tabela | Responsabilidade |
|---|---|---|
| TB-25 | canais_venda | Gerenciar os canais de comercialização |
| TB-26 | configuracoes_loja | Armazenar as configurações gerais do restaurante |
| TB-27 | horarios_funcionamento | Definir os horários regulares de funcionamento |
| TB-28 | excecoes_funcionamento | Controlar alterações de funcionamento em datas específicas |

As configurações administrativas serão centralizadas em um único registro na tabela configuracoes_loja.

Os horários de funcionamento do restaurante serão independentes dos horários de recebimento de pedidos pelo Web Site App.

Os horários iniciais previstos são:

| Período | Dias | Funcionamento | Recebimento de pedidos Web |
|---|---|---|---|
| Almoço | Segunda a sexta-feira | 11:30 às 14:00 | 09:00 às 14:00 |
| Jantar | Quarta a sexta-feira | 19:00 às 22:00 | 18:30 às 22:00 |

As exceções de funcionamento permitirão configurar fechamentos, feriados e alterações temporárias de horários.

A desativação de um canal externo dentro do Lelé Conecta não implica necessariamente o fechamento automático da loja na plataforma correspondente.

## 7. Relacionamentos entre os módulos

A tabela pedidos representa uma das entidades centrais do sistema, relacionando informações de clientes, canais de venda, horários de entrega, itens, históricos, entregas e pagamentos.

```mermaid
flowchart TD
    A[Usuários, clientes e segurança]
    B[Cardápio e promoções]
    C[Administração da loja]
    D[Horários de entrega]
    E[Pedidos]
    F[Entregas]
    G[Pagamentos e financeiro]

    A --> E
    B --> E
    C --> E
    D --> E
    E --> F
    E --> G
    A --> F
    A --> G
    C --> G
```

As setas representam a direção das dependências, partindo dos módulos que fornecem informações para os módulos que as utilizam.

A descrição individual dos 29 relacionamentos estará disponível no arquivo relacionamentos.md.

O Diagrama Entidade-Relacionamento completo estará disponível no arquivo der.mmd.

## 8. Normalização dos dados

A modelagem adota os princípios de normalização relacional, buscando reduzir redundâncias e evitar inconsistências.

### 8.1. Primeira Forma Normal — 1FN

Os atributos deverão representar valores individuais, evitando grupos repetitivos de informações dentro de uma mesma coluna.

Os produtos de um pedido serão armazenados individualmente na tabela itens_pedido, em vez de serem registrados em um único campo textual na tabela pedidos.

### 8.2. Segunda Forma Normal — 2FN

Os atributos não pertencentes às chaves deverão depender integralmente da chave da entidade.

A estrutura utiliza identificadores próprios para as entidades e restrições de unicidade para representar as chaves de negócio.

### 8.3. Terceira Forma Normal — 3FN

A organização das entidades busca evitar dependências transitivas desnecessárias entre atributos.

Informações de categorias, canais de venda, formas de pagamento e clientes serão armazenadas em suas respectivas tabelas.

### 8.4. Redundâncias controladas

Determinadas informações serão preservadas nos registros comerciais para garantir a integridade histórica.

Entre elas:

- Nome do cliente no momento do pedido.
- Nome do produto no momento da compra.
- Preço unitário aplicado.
- Descontos aplicados.
- Endereço utilizado na entrega.
- Taxa de entrega aplicada.
- Valores financeiros consolidados.

Esses registros históricos não deverão ser atualizados automaticamente quando os dados cadastrais originais forem modificados.

A utilização dessas redundâncias é intencional e deverá ser acompanhada de regras de consistência.

## 9. Padronização das entidades e atributos

### 9.1. Nomenclatura

- Nomes de tabelas em português.
- Nomes de tabelas preferencialmente no plural.
- Nomes de atributos em português.
- Utilização do padrão snake_case.
- Utilização de letras minúsculas.
- Ausência de espaços, acentos e caracteres especiais.
- Identificadores técnicos com nomes descritivos.

### 9.2. Chaves primárias

As tabelas utilizarão, como padrão, identificadores do tipo BIGINT.

Os identificadores serão gerados automaticamente pelo PostgreSQL por meio de GENERATED ALWAYS AS IDENTITY.

As tabelas usuarios e configuracoes_loja serão exceções, utilizando o identificador fixo igual a 1.

Essa restrição permitirá a existência de, no máximo, um registro em cada uma dessas tabelas.

### 9.3. Chaves estrangeiras

As chaves estrangeiras utilizarão o mesmo tipo de dados das respectivas chaves primárias.

Os relacionamentos serão protegidos por restrições de integridade referencial.

As políticas de exclusão serão definidas individualmente, considerando a natureza dos dados relacionados.

### 9.4. Tipos de dados

| Tipo | Aplicação |
|---|---|
| BIGINT | Identificadores e relacionamentos |
| INTEGER | Quantidades, capacidades e ordenações |
| SMALLINT | Valores inteiros de pequena amplitude |
| VARCHAR | Informações textuais com limite de caracteres |
| CHAR | Informações textuais de tamanho fixo |
| TEXT | Descrições e observações extensas |
| NUMERIC | Valores monetários e distâncias |
| BOOLEAN | Indicadores lógicos |
| DATE | Datas |
| TIME | Horários |
| TIMESTAMPTZ | Registros de eventos com referência temporal |
| UUID | Identificadores de idempotência |
| JSONB | Informações estruturadas de alterações |
| INET | Endereços IP |

Os valores monetários utilizarão, como padrão, NUMERIC(10,2).

As distâncias utilizarão precisão decimal apropriada, conforme definido no dicionário de dados.

## 10. Integridade dos dados

A integridade será garantida pela combinação de mecanismos do PostgreSQL e validações implementadas no Back-end.

### 10.1. Integridade estrutural

Serão utilizadas as seguintes restrições:

- PRIMARY KEY.
- FOREIGN KEY.
- NOT NULL.
- UNIQUE.
- CHECK.
- EXCLUDE.
- Índices únicos parciais.

Essas restrições permitirão controlar identificadores, relacionamentos, obrigatoriedade, unicidade, valores permitidos e sobreposição de intervalos.

### 10.2. Integridade operacional

As operações que envolvem múltiplos registros serão realizadas por meio de transações.

Entre as principais operações transacionais estão:

- Criação de pedidos e seus itens.
- Registro do histórico inicial dos pedidos.
- Reserva de horários de entrega.
- Alteração de pedidos.
- Aplicação de promoções.
- Registro de pagamentos.
- Solicitação e confirmação de estornos.
- Abertura e fechamento de caixa.

As regras que dependem da consulta de múltiplos registros ou de condições operacionais serão validadas pelo Back-end, utilizando mecanismos de concorrência quando necessário.

## 11. Controle de concorrência

O sistema deverá garantir que operações simultâneas não provoquem inconsistências.

O controle de concorrência será especialmente importante para:

- Reserva das vagas de entrega.
- Registro de pagamentos.
- Solicitação de estornos.
- Abertura de caixa.
- Alterações simultâneas de pedidos.
- Ordenação de produtos.

A reserva de horários de entrega utilizará transações e bloqueios de registros para evitar que a capacidade máxima seja ultrapassada.

Os pedidos, pagamentos e estornos utilizarão mecanismos de idempotência, conforme as regras definidas para cada operação.

As chaves de idempotência permitirão identificar solicitações repetidas e evitar registros comerciais duplicados.

O hash da requisição permitirá verificar se uma chave de idempotência está sendo reutilizada com informações diferentes.

## 12. Preservação do histórico

Os registros comerciais deverão ser preservados mesmo quando ocorrerem alterações nos cadastros originais.

A exclusão lógica será utilizada nas entidades comerciais que necessitam de desativação sem perda do histórico.

Pedidos cancelados não deverão ser excluídos como parte das operações comerciais comuns.

Os pagamentos confirmados e os estornos deverão permanecer registrados para fins de controle financeiro.

Os históricos de status e de alterações dos pedidos permitirão acompanhar a evolução das operações.

A preservação de dados pessoais deverá respeitar as finalidades de tratamento, os prazos de retenção aplicáveis e os requisitos da LGPD.

## 13. Segurança e proteção dos dados

A arquitetura prevê a implementação de mecanismos de segurança no Back-end e no banco de dados.

Entre as principais decisões estão:

- Existência de somente uma conta administrativa.
- Utilização de senha administrativa forte.
- Utilização de PIN para desbloqueio rápido de uma sessão administrativa válida.
- Separação entre contas administrativas e contas de clientes.
- Armazenamento de senhas utilizando hashes seguros.
- Recuperação de acesso por e-mail ou SMS.
- Verificação obrigatória do e-mail das contas dos clientes.
- Controle de tentativas de autenticação.
- Registro de eventos de segurança.
- Autenticação baseada em sessões no servidor.
- Utilização de cookies protegidos.
- Controle de acesso aos dados de cada cliente.
- Proteção contra requisições não autorizadas.
- Utilização de variáveis de ambiente para informações sensíveis.

A implementação da autenticação será realizada posteriormente com Spring Security.

O banco de dados não deverá armazenar números completos de cartões, códigos de segurança bancários ou credenciais financeiras dos clientes.

As integrações externas deverão utilizar mecanismos de autenticação e comunicação segura.

## 14. Desempenho e otimização

A modelagem considera mecanismos de otimização adequados ao volume de operações previsto para o restaurante.

### 14.1. Índices

Os índices serão utilizados para melhorar consultas relacionadas a:

- Produtos e categorias.
- Pesquisa de clientes.
- Pesquisa de produtos.
- Pedidos por canal.
- Pedidos por status.
- Pedidos por período.
- Horários de entrega.
- Pagamentos.
- Movimentações financeiras.
- Históricos.
- Eventos de segurança.

A criação de índices deverá considerar aqueles gerados automaticamente pelas restrições do PostgreSQL, evitando duplicações desnecessárias.

### 14.2. Extensões

Serão utilizadas as extensões:

| Extensão | Finalidade |
|---|---|
| pg_trgm | Apoiar pesquisas textuais por similaridade |
| unaccent | Apoiar a normalização de textos para pesquisa |

Os campos nome_busca serão utilizados para armazenar representações normalizadas dos nomes de clientes e produtos.

### 14.3. Paginação

As consultas que retornam listas de registros deverão utilizar paginação.

A quantidade padrão será de 20 registros por página, com opções de 10, 20 e 50 registros e limite máximo de 100 registros por solicitação.

### 14.4. Consultas e views

As views serão utilizadas para disponibilizar consultas reutilizáveis e informações consolidadas.

As consultas do Dashboard deverão utilizar agregações e filtros adequados, evitando o carregamento desnecessário de registros.

A implementação inicial não prevê views materializadas, particionamento de tabelas ou mecanismos externos de pesquisa.

## 15. Datas, horários e valores monetários

### 15.1. Datas e horários

O fuso horário operacional inicial será America/Sao_Paulo.

Os registros de eventos utilizarão TIMESTAMPTZ, permitindo o armazenamento consistente dos instantes em que as operações ocorrerem.

Os horários comerciais utilizarão TIME.

As datas de referência operacional utilizarão DATE.

### 15.2. Valores monetários

Os valores monetários serão armazenados utilizando NUMERIC(10,2).

O Back-end utilizará BigDecimal para os cálculos financeiros.

Os valores comerciais deverão ser calculados e validados pelo Back-end, evitando depender exclusivamente dos cálculos realizados no Front-end.

Os arredondamentos deverão seguir critérios consistentes, utilizando HALF_UP quando aplicável.

## 16. Versionamento da estrutura

A estrutura física será gerenciada pelo Flyway.

As migrações serão armazenadas no diretório database/migrations.

O Maven será responsável pela cópia automática dos arquivos SQL para o classpath do Back-end.

As versões iniciais serão organizadas de V001 até V015.

Após a execução bem-sucedida de uma migração, novas alterações deverão ser realizadas por meio de versões posteriores.

A tabela técnica flyway_schema_history será utilizada para registrar o histórico das migrações executadas.

O Hibernate será configurado para validar a estrutura existente, sem realizar alterações automáticas no banco de dados.

## 17. Escalabilidade e manutenção

A arquitetura inicial utiliza um único banco de dados relacional centralizado.

Essa abordagem foi escolhida considerando:

- O contexto operacional do restaurante.
- A centralização das informações.
- A facilidade de manutenção.
- A redução da complexidade de infraestrutura.
- A necessidade de consistência entre os canais de venda.
- A possibilidade de evolução gradual do sistema.

A estrutura inicial não prevê:

- Arquitetura de microsserviços.
- Múltiplos bancos de dados comerciais.
- Redis.
- Elasticsearch.
- Particionamento de tabelas.
- Gerenciamento de múltiplos restaurantes.

Esses recursos poderão ser avaliados futuramente caso existam necessidades operacionais que justifiquem sua implementação.

## 18. Limites e definições pendentes

As seguintes questões serão tratadas nas etapas posteriores do desenvolvimento:

- Definição dos valores oficiais das taxas progressivas de entrega.
- Escolha do serviço de cálculo de rotas e distâncias.
- Escolha dos provedores de envio de e-mail e SMS.
- Escolha dos provedores de pagamento on-line.
- Implementação da confirmação automática de pagamentos Pix.
- Autorização e disponibilidade das integrações com iFood e 99Food.
- Definição dos prazos de retenção de dados pessoais.
- Implementação dos mecanismos de autenticação e verificação.
- Avaliação da necessidade de tabelas técnicas complementares.
- Implementação e validação das migrações SQL.
- Testes de integridade, desempenho e concorrência.

Essas definições não deverão ser substituídas por dados fictícios no ambiente de produção.

## 19. Resumo da modelagem

| Propriedade | Definição |
|---|---|
| Modelo | Relacional |
| SGBD | PostgreSQL 18 |
| Arquitetura | Centralizada |
| Banco de dados | lele_da_cuca_db |
| Schema | public |
| Tabelas de negócio | 28 |
| Chaves estrangeiras | 29 |
| Migrações iniciais | 15 |
| Regras de negócio catalogadas | 170 |
| Ajustes complementares | 7 |
| Gerenciamento de migrações | Flyway |
| Persistência | Spring Data JPA e Hibernate |
| Conta administrativa | Única |
| Cadastro de clientes | Opcional para realizar pedidos |
| Controle de caixa | Separado por período |
| Fuso horário operacional | America/Sao_Paulo |

A tabela técnica do Flyway não está incluída na quantidade de tabelas de negócio.

As quantidades apresentadas correspondem à modelagem inicial e deverão ser conferidas após a implementação física.

## 20. Documentos complementares

| Documento | Finalidade |
|---|---|
| [README.md](../README.md) | Apresentação geral do banco de dados |
| [dicionario_dados.md](dicionario_dados.md) | Especificação das tabelas e atributos |
| [relacionamentos.md](relacionamentos.md) | Especificação das chaves estrangeiras |
| [regras_negocio.md](regras_negocio.md) | Regras de negócio e integridade |
| [der.mmd](der.mmd) | Diagrama Entidade-Relacionamento |
| [ordem_execucao.md](ordem_execucao.md) | Ordem de execução das migrações |
| [historico_alteracoes.md](historico_alteracoes.md) | Histórico das decisões e alterações |

## 21. Identificação do projeto

**Projeto:** Lelé Conecta  
**Empresa:** Restaurante Lelé da Cuca  
**Desenvolvedor:** Vítor Saraiva de Souza  
**Curso:** Análise e Desenvolvimento de Sistemas  
**Instituição:** Universidade Senac  

**Situação:** Modelagem definida, documentação em desenvolvimento e implementação física pendente.
