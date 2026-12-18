
# Lelé Conecta — Banco de Dados

## 1. Apresentação

Este diretório contém a estrutura, os scripts SQL, as migrações, a documentação, as consultas, os testes e os recursos de manutenção do banco de dados do projeto Lelé Conecta, desenvolvido para o restaurante Lelé da Cuca.

O banco de dados é responsável pelo armazenamento centralizado das informações utilizadas pelo Web Site App, pelo Sistema da Loja e pelo Back-end da aplicação.

## 2. Objetivos

- Centralizar as informações do restaurante.
- Garantir a integridade, a consistência e a segurança dos dados.
- Gerenciar clientes, produtos, pedidos, entregas e pagamentos.
- Controlar as configurações administrativas e operacionais da loja.
- Permitir a integração entre os canais de venda.
- Facilitar a manutenção e a evolução da aplicação.
- Garantir o versionamento da estrutura do banco de dados.

## 3. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| PostgreSQL 18 | Sistema gerenciador de banco de dados relacional |
| SQL | Definição, manipulação e consulta dos dados |
| Flyway | Gerenciamento e versionamento das migrações |
| Java 21 | Linguagem de desenvolvimento do Back-end |
| Spring Boot | Framework utilizado no Back-end |
| Spring Data JPA | Persistência e acesso aos dados |
| Hibernate ORM | Mapeamento objeto-relacional |
| Maven | Gerenciamento de dependências e compilação |
| Mermaid | Representação dos diagramas |
| Visual Studio Code | Ambiente de desenvolvimento |
| pgAdmin 4 | Administração do PostgreSQL |

## 4. Arquitetura

O banco de dados utiliza uma arquitetura relacional centralizada, sendo acessado pelo Back-end do Lelé Conecta.

O Web Site App e o Sistema da Loja não acessam diretamente o PostgreSQL. A comunicação com o banco de dados ocorre por meio da API desenvolvida em Java com Spring Boot.

```mermaid
flowchart TD
    A[Web Site App] --> C[API REST - Spring Boot]
    B[Sistema da Loja] --> C
    C --> D[Spring Data JPA e Hibernate]
    D --> E[(PostgreSQL)]
    F[Flyway] --> E
```

## 5. Configurações do ambiente de desenvolvimento

| Propriedade | Valor |
|---|---|
| Banco de dados | lele_da_cuca_db |
| Servidor | localhost |
| Porta | 5433 |
| Schema | public |
| SGBD | PostgreSQL 18 |
| Back-end | lele-conecta-api |
| Porta da API | 8080 |

A senha de conexão é fornecida por meio da variável de ambiente DB_PASSWORD e não deve ser armazenada diretamente nos arquivos do projeto.

As configurações apresentadas nesta seção correspondem ao ambiente local de desenvolvimento.

## 6. Estrutura do diretório

```text
database/
├── backups/
├── docs/
├── maintenance/
├── migrations/
├── queries/
├── seeds/
├── tests/
└── README.md
```

| Diretório | Responsabilidade |
|---|---|
| backups | Armazenamento local de cópias de segurança |
| docs | Documentação técnica do banco de dados |
| maintenance | Scripts de manutenção e verificação |
| migrations | Scripts SQL versionados pelo Flyway |
| queries | Consultas SQL reutilizáveis |
| seeds | Dados demonstrativos para desenvolvimento |
| tests | Scripts de testes do banco de dados |

## 7. Módulos do banco de dados

A modelagem inicial está organizada nos seguintes módulos:

| Módulo | Quantidade de tabelas |
|---|---:|
| Usuários, clientes e segurança | 7 |
| Cardápio e promoções | 3 |
| Administração da loja | 4 |
| Horários e taxas de entrega | 3 |
| Pedidos | 4 |
| Entregas | 1 |
| Pagamentos e financeiro | 6 |
| Total | 28 |

A estrutura de negócio prevê 28 tabelas e 29 chaves estrangeiras.

A tabela técnica flyway_schema_history será criada pelo Flyway quando as migrações forem executadas.

## 8. Migrações

As migrações são armazenadas no diretório migrations e seguem o padrão de versionamento:

```text
V001__extensoes.sql
V002__funcoes_auxiliares.sql
V003__usuarios_clientes_seguranca.sql
V004__cardapio_promocoes.sql
V005__administracao_loja.sql
V006__horarios_taxas_entrega.sql
V007__pedidos.sql
V008__entregas.sql
V009__pagamentos_financeiro.sql
V010__sequencias_comerciais.sql
V011__restricoes_complementares.sql
V012__indices.sql
V013__triggers.sql
V014__views.sql
V015__dados_iniciais.sql
```

Os arquivos originais são mantidos exclusivamente no diretório database/migrations.

Durante o processamento dos recursos do Maven, os arquivos são copiados automaticamente para target/classes/db/migration, tornando-se disponíveis no classpath da aplicação.

Os arquivos gerados no diretório target não devem ser modificados manualmente.

Após a execução bem-sucedida de uma migração, seu conteúdo não deverá ser alterado. Novas alterações estruturais deverão ser realizadas por meio de novas versões.

## 9. Execução das migrações

A execução das migrações será gerenciada pelo Flyway durante a inicialização do Back-end.

Durante a preparação e implementação dos scripts SQL, o Flyway permanecerá desativado:

```properties
spring.flyway.enabled=false
```

A ativação ocorrerá somente após a conclusão e revisão dos scripts de migração.

A ordem detalhada de execução está disponível no documento docs/ordem_execucao.md.

## 10. Dados iniciais e demonstrativos

Os dados oficiais iniciais do sistema serão inseridos pela migração V015__dados_iniciais.sql.

Os dados demonstrativos serão mantidos separadamente no diretório seeds e utilizados exclusivamente em ambientes apropriados de desenvolvimento e testes.

Dados fictícios não deverão ser inseridos automaticamente no ambiente de produção.

## 11. Segurança

- Não armazenar senhas diretamente nos arquivos do projeto.
- Utilizar variáveis de ambiente para informações sensíveis.
- Armazenar senhas de usuários e clientes utilizando hashes seguros.
- Restringir o acesso direto ao banco de dados.
- Utilizar permissões adequadas para cada ambiente.
- Proteger os dados pessoais dos clientes.
- Não armazenar dados sensíveis de cartões bancários.
- Manter cópias de segurança protegidas.
- Respeitar os requisitos aplicáveis da LGPD.

## 12. Documentação técnica

| Documento | Descrição |
|---|---|
| [modelagem.md](docs/modelagem.md) | Arquitetura e modelagem do banco de dados |
| [dicionario_dados.md](docs/dicionario_dados.md) | Tabelas, atributos e tipos de dados |
| [relacionamentos.md](docs/relacionamentos.md) | Chaves estrangeiras e cardinalidades |
| [regras_negocio.md](docs/regras_negocio.md) | Regras de negócio e integridade |
| [der.mmd](docs/der.mmd) | Diagrama Entidade-Relacionamento |
| [ordem_execucao.md](docs/ordem_execucao.md) | Ordem e dependências das migrações |
| [historico_alteracoes.md](docs/historico_alteracoes.md) | Histórico de decisões e alterações |

## 13. Testes e manutenção

Os scripts de testes serão organizados no diretório tests, contemplando a estrutura, a integridade, a segurança, o cardápio, os pedidos, as entregas, o financeiro e a concorrência.

Os scripts de manutenção serão organizados no diretório maintenance.

As consultas reutilizáveis serão mantidas no diretório queries.

Os testes que modificam dados deverão ser realizados em um banco de dados separado do ambiente de produção.

## 14. Situação atual

- Modelagem inicial definida.
- Estrutura de pastas e arquivos criada.
- Padronização dos scripts SQL definida.
- Flyway instalado e configurado.
- Compilação do Back-end validada.
- Conexão com o PostgreSQL validada.
- Ordem de execução das migrações definida.
- Documentação técnica em desenvolvimento.
- Implementação dos scripts SQL pendente.
- Execução das migrações pendente.
- Testes de integridade pendentes.

## 15. Projeto

**Projeto:** Lelé Conecta  
**Empresa:** Restaurante Lelé da Cuca  
**Desenvolvedor:** Vítor Saraiva de Souza  
**Curso:** Análise e Desenvolvimento de Sistemas  
**Instituição:** Universidade Senac
