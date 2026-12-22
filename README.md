# Verum

**SaaS de gestão jurídica para escritórios de advocacia.**

Aplicação desktop, em desenvolvimento, para organização da rotina de escritórios de advocacia. O escopo previsto abrange usuários, clientes, processos, tarefas, compromissos e documentos, com isolamento de dados entre escritórios (multi-tenancy).

## Sumário

- [Stack tecnológica](#stack-tecnológica)
- [Pré-requisitos](#pré-requisitos)
- [Configuração do ambiente](#configuração-do-ambiente)
  - [1. Clonar o repositório](#1-clonar-o-repositório)
  - [2. Configurar as variáveis de ambiente](#2-configurar-as-variáveis-de-ambiente)
  - [3. Iniciar o PostgreSQL](#3-iniciar-o-postgresql)
  - [4. Preparar o backend](#4-preparar-o-backend)
  - [5. Executar a API](#5-executar-a-api)
  - [6. Executar o aplicativo desktop](#6-executar-o-aplicativo-desktop)
- [Dados de desenvolvimento](#dados-de-desenvolvimento)
- [Documentação do banco de dados](#documentação-do-banco-de-dados)
- [Testes](#testes)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Comandos de referência](#comandos-de-referência)
- [Encerrar o ambiente](#encerrar-o-ambiente)
- [Solução de problemas](#solução-de-problemas)

## Stack tecnológica

### Desktop (`apps/desktop`)

| Categoria  | Tecnologia                                                              |
| ---------- | ----------------------------------------------------------------------- |
| Plataforma | Electron 39 (empacotamento e atualizações com electron-builder e electron-updater) |
| Interface  | React 19 e React Router DOM 7, com CSS puro baseado em design tokens    |
| Build      | Vite 7 via electron-vite                                                |
| Ícones     | lucide-react                                                            |
| Linguagem  | TypeScript                                                              |

### Backend (`apps/api`)

| Categoria                | Tecnologia                                                        |
| ------------------------ | ----------------------------------------------------------------- |
| Runtime e linguagem      | Node.js e TypeScript (ESM), com `tsx` em desenvolvimento          |
| Framework web            | Express 5                                                         |
| ORM e migrations         | Prisma 7 com driver adapter `@prisma/adapter-pg` (driver `pg`)    |
| Autenticação e segurança | Argon2 (hash de senha), JWT (access e refresh token) e rate limiting no login (express-rate-limit) |
| E-mail transacional      | SMTP (Gmail)                                                      |
| Validação                | Zod                                                               |

### Banco de dados e infraestrutura

- **Banco de dados:** PostgreSQL 17
- **Infraestrutura local:** Docker e Docker Compose
- **Documentação do banco:** SchemaSpy (documentação técnica) e ChartDB (diagrama do modelo relacional)
- **Armazenamento de arquivos:** Supabase

### Testes e qualidade

- **Testes end-to-end:** Playwright sobre o Electron
- **Padronização de código:** ESLint 9 e Prettier

## Pré-requisitos

Verifique se as ferramentas abaixo estão disponíveis no terminal:

```powershell
git --version
node -v
npm -v
docker --version
docker compose version
```

> **Importante:** O Docker Desktop deve estar em execução antes de iniciar o banco de dados.

Os comandos deste guia utilizam a sintaxe do **PowerShell**. Em Linux ou macOS, substitua `Copy-Item` por `cp` e use `/` como separador de caminhos.

## Configuração do ambiente

### 1. Clonar o repositório

```powershell
git clone <URL_DO_REPOSITORIO>
cd <NOME_DA_PASTA_DO_REPOSITORIO>
```

Os comandos do Docker Compose descritos neste guia devem ser executados a partir da **raiz do repositório**.

### 2. Configurar as variáveis de ambiente

Cada desenvolvedor mantém seus próprios arquivos `.env` locais. Esses arquivos não devem ser versionados.

#### 2.1. Docker e PostgreSQL

Na raiz do repositório, copie o arquivo de exemplo:

```powershell
Copy-Item .env.example .env
```

Edite o `.env` e defina os valores locais:

```dotenv
COMPOSE_FILE=./infrastructure/docker-compose.yml

POSTGRES_PORT=5433
POSTGRES_DB=sistema_advocacia
POSTGRES_USER=sistema_dev
POSTGRES_PASSWORD=defina_sua_senha_local
```

- Defina `POSTGRES_PASSWORD` antes de iniciar o banco pela primeira vez.
- `POSTGRES_PORT` é a porta exposta na máquina local. Caso `5433` esteja ocupada, escolha outra porta disponível.

#### 2.2. Backend

Copie o arquivo de exemplo da API:

```powershell
Copy-Item .\apps\api\.env.example .\apps\api\.env
```

Edite `apps/api/.env`:

```dotenv
# Servidor
PORT=3000
NODE_ENV=development

# Banco de dados (PostgreSQL)
DATABASE_URL="postgresql://<USUARIO>:<SENHA>@localhost:<PORTA>/<NOME_DO_BANCO>?schema=public"

# Autenticação (JWT)
JWT_SECRET="insira_aqui_uma_chave_secreta_de_pelo_menos_32_caracteres"
REFRESH_SECRET="insira_aqui_outra_chave_secreta_de_pelo_menos_32_caracteres"
JWT_ISSUER="sistema-advocacia-api"
JWT_AUDIENCE="electron-client-app"

# E-mail (Gmail SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=465
SMTP_USER="seuemail@gmail.com"
SMTP_PASS="xxxxxxxxxxxxxxxx"
EMAIL_FROM="Verum <seuemail@gmail.com>"
FRONTEND_URL="http://localhost:5173"

# Supabase (valores fornecidos pela equipe)
SUPABASE_URL="xxxxxx"
SUPABASE_SERVICE_ROLE_KEY="xxxxx"
SUPABASE_BUCKET_NAME="xxxxxx"
```

##### Variáveis

| Variável                                     | Descrição                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `PORT`                                       | Porta em que a API Express escuta.                                                                |
| `NODE_ENV`                                   | Ambiente de execução (`development` em máquina local).                                            |
| `DATABASE_URL`                               | String de conexão com o PostgreSQL.                                                               |
| `JWT_SECRET`                                 | Chave de assinatura do access token.                                                              |
| `REFRESH_SECRET`                             | Chave de assinatura do refresh token. Deve ser diferente de `JWT_SECRET`.                         |
| `JWT_ISSUER`, `JWT_AUDIENCE`                 | Emissor e audiência validados de forma estrita em cada token.                                     |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Credenciais do servidor SMTP usado nos e-mails de convite (configuração de senha) e de redefinição de senha. |
| `EMAIL_FROM`                                 | Remetente exibido. Use o mesmo e-mail de `SMTP_USER`, pois o Gmail reescreve o remetente.         |
| `FRONTEND_URL`                               | URL do front-end, usada para montar os links enviados por e-mail.                                 |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET_NAME` | URL do projeto, chave de serviço e nome do bucket do Supabase. Solicite os valores à equipe. |

##### Banco de dados

Os valores de `<USUARIO>`, `<SENHA>`, `<PORTA>` e `<NOME_DO_BANCO>` devem corresponder, respectivamente, a `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` e `POSTGRES_DB` definidos no `.env` da raiz.

Se a senha contiver caracteres especiais, codifique-os no formato URL (por exemplo, `*` vira `%2A`).

##### Segredos JWT

Use chaves distintas, com pelo menos 32 caracteres. Para gerar uma chave forte de 256 bits:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

##### E-mail (Gmail SMTP)

O envio por Gmail é gratuito e aceita qualquer destinatário, com limite aproximado de 500 e-mails por dia. Para configurar:

1. Ative a verificação em duas etapas na sua Conta Google.
2. Gere uma "senha de app" em <https://myaccount.google.com/apppasswords>.
3. Cole os 16 caracteres gerados, sem espaços, em `SMTP_PASS`.

##### Supabase

As variáveis `SUPABASE_*` não são geradas localmente: solicite os valores à equipe.

> **Atenção:** `SUPABASE_SERVICE_ROLE_KEY` é uma chave privilegiada. Mantenha-a apenas no `.env` da API, nunca a versione e nunca a exponha ao aplicativo desktop.

### 3. Iniciar o PostgreSQL

Com o Docker Desktop em execução, na raiz do repositório:

```powershell
docker compose up -d
```

O Compose utiliza o arquivo indicado em `COMPOSE_FILE`. Para conferir o estado dos contêineres:

```powershell
docker compose ps
```

Para acompanhar os logs do PostgreSQL:

```powershell
docker compose logs -f postgres
```

Pressione `Ctrl + C` para encerrar o acompanhamento. Isso interrompe apenas a exibição dos logs; o banco continua em execução.

Antes de iniciar a API, confirme que o PostgreSQL está saudável e aceitando conexões.

### 4. Preparar o backend

Acesse a pasta da API e instale as dependências:

```powershell
cd .\apps\api
npm ci
```

Gere o Prisma Client:

```powershell
npx prisma generate
```

#### 4.1. Aplicar as migrations

As migrations são versionadas no Git, em `apps/api/prisma/migrations/`. Aplique as migrations pendentes e gere o client novamente:

```powershell
npx prisma migrate dev
npx prisma generate
```

#### 4.2. Popular o banco (seed)

Esta etapa é opcional e destina-se a ambientes de desenvolvimento. Consulte [Dados de desenvolvimento](#dados-de-desenvolvimento) para o que é criado.

```powershell
npx tsx prisma/seed.ts
```

### 5. Executar a API

Na pasta `apps/api`:

```powershell
npm run dev
```

Para verificar o funcionamento, acesse o endpoint de saúde: <http://localhost:3000/health>.

### 6. Executar o aplicativo desktop

Em um **segundo terminal**, a partir da raiz do repositório:

```powershell
cd .\apps\desktop
npm ci
npm run dev
```

A janela do aplicativo será aberta. Mantenha a API em execução enquanto testa funcionalidades que dependem do backend.

## Dados de desenvolvimento

### Seed

A seed popula o banco com dados de teste para facilitar o desenvolvimento e a validação de funcionalidades, inclusive das regras de isolamento entre escritórios (multi-tenancy). O script está em `apps/api/prisma/seed.ts`.

Ela cria dois escritórios, **Alfa** e **Beta**, cada um com:

| Entidade              | Quantidade por escritório |
| --------------------- | ------------------------- |
| Administradores       | 1                         |
| Advogados             | 3                         |
| Secretários           | 3                         |
| Clientes              | 3                         |
| Assuntos              | 10                        |
| Processos             | 9 (3 por cliente)         |
| Assuntos por processo | 5                         |

Ao todo, são criados 6 vínculos entre advogados e secretários (3 por escritório).

> **Atenção:** a seed destina-se exclusivamente a ambientes de desenvolvimento e teste. Não a execute em produção: ela cria e atualiza registros de demonstração.

#### Credenciais de acesso

Todos os usuários de teste estão ativos, com a configuração de senha já concluída, e fazem login diretamente com e-mail e senha:

| Login (e-mail) | Senha | Perfil | Escritório |
| -------------- | ----- | ------ | ---------- |
| `admin@alfa.verum.test` | `Verum@123456` | Administrador | Alfa |
| `advogado1@alfa.verum.test` | `Verum@123456` | Advogado | Alfa |
| `advogado2@alfa.verum.test` | `Verum@123456` | Advogado | Alfa |
| `advogado3@alfa.verum.test` | `Verum@123456` | Advogado | Alfa |
| `secretario1@alfa.verum.test` | `Verum@123456` | Secretário | Alfa |
| `secretario2@alfa.verum.test` | `Verum@123456` | Secretário | Alfa |
| `secretario3@alfa.verum.test` | `Verum@123456` | Secretário | Alfa |
| `admin@beta.verum.test` | `Verum@123456` | Administrador | Beta |
| `advogado1@beta.verum.test` | `Verum@123456` | Advogado | Beta |
| `advogado2@beta.verum.test` | `Verum@123456` | Advogado | Beta |
| `advogado3@beta.verum.test` | `Verum@123456` | Advogado | Beta |
| `secretario1@beta.verum.test` | `Verum@123456` | Secretário | Beta |
| `secretario2@beta.verum.test` | `Verum@123456` | Secretário | Beta |
| `secretario3@beta.verum.test` | `Verum@123456` | Secretário | Beta |

> **Atenção:** estas credenciais são públicas e exclusivas de desenvolvimento. Nunca as utilize em ambientes compartilhados ou de produção.

#### Reexecução

- A seed usa operações de criação ou atualização (*upsert*), portanto pode ser executada repetidas vezes sem duplicar registros.
- A cada execução, a senha dos usuários de teste é redefinida para o valor acima e as associações de assuntos de cada processo são recriadas.
- Os dados já existentes, incluindo os do escritório Verum, não são removidos.

### Restaurar o estado inicial

Para remover todos os usuários, tokens e registros de auditoria e devolver o sistema ao estado de instalação inicial (a tela volta a solicitar o cadastro do primeiro administrador), execute na pasta `apps/api`:

```powershell
npm run db:reset
```

Para recarregar os dados de demonstração em seguida:

```powershell
npx tsx prisma/seed.ts
```

> **Cuidado:** `db:reset` apaga dados de forma irreversível. Utilize-o somente em ambiente local.

## Documentação do banco de dados

O projeto utiliza duas ferramentas complementares para documentar e visualizar a estrutura do PostgreSQL: **SchemaSpy** e **ChartDB**.

> **Importante:** SchemaSpy e ChartDB são ferramentas de documentação e modelagem visual. Não fazem parte da execução da API. Os comandos desta seção devem ser executados na pasta `apps/api`, com o Docker Desktop em execução.

### SchemaSpy — documentação técnica

O SchemaSpy analisa o esquema do banco de dados e gera uma documentação HTML contendo informações como:

- Tabelas e colunas;
- Tipos de dados e nulabilidade;
- Chaves primárias e estrangeiras;
- Índices e restrições;
- Relacionamentos entre tabelas.

A documentação gerada fica disponível em `docs/database/index.html`.

Para gerar ou atualizar a documentação, execute em `apps/api`:

```powershell
npm run docs:db
```

O comando executa o SchemaSpy em um contêiner Docker (perfil `docs` do Compose), utilizando a estrutura atual do PostgreSQL. O PostgreSQL precisa estar em execução.

### ChartDB — diagrama do modelo relacional

O ChartDB permite visualizar e organizar graficamente o modelo relacional do banco de dados. O diagrama representa:

- Tabelas e seus atributos;
- Chaves primárias (PK);
- Chaves estrangeiras (FK);
- Relacionamentos entre tabelas.

A ferramenta facilita a compreensão da estrutura do banco, especialmente das relações entre entidades do sistema, como escritórios, usuários, clientes e processos.

Para iniciar o ChartDB, execute em `apps/api`:

```powershell
npm run docs:chartdb
```

Após a inicialização do contêiner, acesse <http://localhost:8080>.

Para parar o ChartDB sem remover o contêiner:

```powershell
npm run docs:chartdb:stop
```

Para usá-lo novamente, execute `npm run docs:chartdb`.

#### Exportação do esquema para o ChartDB

A importação do esquema PostgreSQL é feita por meio de uma consulta SQL armazenada em `docs/chartdb/chartdb_query.sql`.

Para gerar o arquivo JSON utilizado na importação, execute em `apps/api`:

```powershell
npm run docs:export-chartdb
```

O script `docs/chartdb/export-chartdb.ps1` executa a consulta no PostgreSQL e salva o resultado em `docs/chartdb/chartdb_result.json`. Em seguida, utilize o conteúdo desse arquivo na funcionalidade de importação do ChartDB.

#### Persistência dos diagramas

O serviço `chartdb` do Compose não possui volume persistente. Por isso:

- `docker compose down` remove o contêiner, e os dados armazenados no sistema de arquivos dele são perdidos.
- Os diagramas salvos no armazenamento local do navegador podem continuar disponíveis, pois não dependem do contêiner. Limpar os dados do navegador, porém, os apaga.
- `docker compose down -v` também remove os volumes nomeados do Compose.

Para não depender do armazenamento do navegador, exporte o projeto do ChartDB em JSON e mantenha uma cópia em um diretório versionado, como `docs/database/`.

#### Observações

- O PostgreSQL precisa estar em execução antes da exportação.
- O script de exportação é um arquivo PowerShell (`.ps1`). Em Linux ou macOS, é necessário ter o PowerShell instalado para executá-lo.
- O arquivo `chartdb_result.json` é gerado localmente e pode ser recriado sempre que necessário. Por ser apenas um arquivo temporário de importação, não deve ser versionado: adicione-o ao `.gitignore`.
- `chartdb_query.sql` e `export-chartdb.ps1` devem ser versionados, pois fazem parte do processo reproduzível de documentação do projeto.
- O diagrama do ChartDB é uma representação visual do esquema importado. Alterações feitas visualmente na ferramenta **não** modificam o banco de dados.

### Arquivos relacionados

| Caminho                              | Responsabilidade                                                  |
| ------------------------------------ | ----------------------------------------------------------------- |
| `docs/database/`                     | Documentação HTML gerada pelo SchemaSpy                           |
| `docs/chartdb/chartdb_query.sql`         | Consulta SQL utilizada para exportar o esquema                    |
| `docs/chartdb/export-chartdb.ps1`        | Script PowerShell de exportação                                   |
| `docs/chartdb/chartdb_result.json`       | Resultado da exportação, para importação no ChartDB (não versionado) |
| `infrastructure/docker-compose.yml`  | Configuração dos contêineres PostgreSQL, SchemaSpy e ChartDB      |

## Testes

Os testes end-to-end são executados com Playwright sobre o Electron. Eles **não dependem da API nem do banco de dados**, pois as chamadas HTTP são simuladas (*mocks*).

Na pasta `apps/desktop`:

```powershell
npm run test:e2e
```

## Estrutura do projeto

```text
.
├── apps/
│   ├── api/                        # Backend da aplicação
│   │   ├── prisma/
│   │   │   ├── migrations/         # Histórico de migrations e comentários SQL (COMMENT ON)
│   │   │   └── schema.prisma       # Modelagem do banco de dados (Prisma)
│   │   ├── src/                    # Código-fonte da API
│   │   ├── chartdb_query.sql       # Query de extração de metadados para o ChartDB
│   │   ├── export-chartdb.ps1      # Script auxiliar para exportar o JSON do diagrama
│   │   ├── package.json            # Dependências e scripts da API (ex.: docs:db, docs:chartdb)
│   │   └── .env.example            # Exemplo de variáveis de ambiente da API
│   │
│   └── desktop/                    # Aplicação desktop
│       └── ...
│
├── docs/                           # Documentação técnica e de negócio
│   └── database/
│       └── index.html              # Dicionário de dados HTML gerado pelo SchemaSpy
│
├── infrastructure/                 # Configuração de containers e ambiente local
│   ├── postgres/                   # Scripts de inicialização automática do PostgreSQL
│   └── docker-compose.yml          # Orquestração dos serviços (Postgres, SchemaSpy, ChartDB)
│
├── .env.example                    # Exemplo de variáveis de ambiente da infraestrutura
├── .gitignore                      # Arquivos e pastas ignorados pelo Git
└── README.md                       # Documentação principal do projeto
```

| Caminho            | Responsabilidade                                                                   |
| ------------------ | ---------------------------------------------------------------------------------- |
| `apps/desktop`     | Aplicativo Electron e interface React                                              |
| `apps/api`         | API Express, regras de negócio e integração com o Prisma                           |
| `apps/api/prisma`  | Schema, histórico de migrations e seed do banco                                    |
| `docs/database`    | Documentação HTML do banco, gerada pelo SchemaSpy                                  |
| `infrastructure`   | Configuração dos serviços locais: PostgreSQL, SchemaSpy e ChartDB                  |

O desktop se comunica com a API por HTTP/REST. A interface não acessa o banco de dados diretamente.

## Comandos de referência

| Comando                          | Diretório       | Descrição                                                    |
| -------------------------------- | --------------- | ------------------------------------------------------------ |
| `docker compose up -d`           | raiz            | Inicia o PostgreSQL                                          |
| `docker compose stop`            | raiz            | Para os contêineres, preservando os dados                    |
| `docker compose down`            | raiz            | Remove contêineres e rede, preservando volumes               |
| `npx prisma generate`            | `apps/api`      | Gera o Prisma Client                                         |
| `npx prisma migrate dev`         | `apps/api`      | Aplica as migrations pendentes                               |
| `npx tsx prisma/seed.ts`         | `apps/api`      | Popula o banco com dados de desenvolvimento                  |
| `npm run db:reset`               | `apps/api`      | Restaura o estado de instalação inicial                      |
| `npm run dev`                    | `apps/api`      | Inicia a API em modo de desenvolvimento                      |
| `npm run docs:db`                | `apps/api`      | Gera a documentação técnica do banco com SchemaSpy          |
| `npm run docs:chartdb`           | `apps/api`      | Inicia o contêiner do ChartDB                                |
| `npm run docs:chartdb:stop`      | `apps/api`      | Para o contêiner do ChartDB, sem removê-lo                   |
| `npm run docs:export-chartdb`    | `apps/api`      | Exporta o esquema PostgreSQL para JSON, para importação no ChartDB |
| `npm run dev`                    | `apps/desktop`  | Inicia o aplicativo Electron                                 |
| `npm run test:e2e`               | `apps/desktop`  | Executa os testes end-to-end                                 |

## Encerrar o ambiente

Para parar os contêineres sem remover os dados persistidos:

```powershell
docker compose stop
```

Para remover os contêineres e a rede criada pelo Compose, mantendo os volumes nomeados:

```powershell
docker compose down
```

> **Observação:** `docker compose down` também encerra e remove os serviços de documentação iniciados pelo Compose (como o ChartDB), preservando os volumes nomeados. Veja [Persistência dos diagramas](#persistência-dos-diagramas) para não perder seus diagramas. Para parar apenas o ChartDB, use `npm run docs:chartdb:stop` em `apps/api`.

Para retomar o trabalho:

```powershell
docker compose up -d
```

## Solução de problemas

**A API não conecta ao banco ou retorna erro de autenticação.**
Confirme que usuário, senha, porta e nome do banco em `DATABASE_URL` (`apps/api/.env`) são idênticos aos definidos no `.env` da raiz. O PostgreSQL só aplica `POSTGRES_USER` e `POSTGRES_PASSWORD` na primeira inicialização do volume; alterá-los depois não modifica um banco já criado.

**A autenticação falha mesmo com a senha correta.**
Se a senha do banco contém caracteres especiais (como `*`, `@` ou `#`), ela precisa estar codificada no formato URL dentro de `DATABASE_URL` (por exemplo, `*` vira `%2A`).

**Os e-mails de convite ou de redefinição de senha não são enviados.**
Confirme que a verificação em duas etapas está ativa na Conta Google, que `SMTP_PASS` contém a senha de app de 16 caracteres (sem espaços) e que `EMAIL_FROM` usa o mesmo endereço de `SMTP_USER`.

**O comando `docker compose` falha ou não encontra o daemon.**
Verifique se o Docker Desktop está em execução e execute o comando a partir da raiz do repositório.

**A porta do PostgreSQL já está em uso.**
Altere `POSTGRES_PORT` no `.env` da raiz, atualize a porta em `DATABASE_URL` e reinicie os contêineres.

**Erro ao importar `generated/prisma` ou tipos do Prisma ausentes.**
Execute `npx prisma generate` na pasta `apps/api`.

**`npm run docs:db` ou `npm run docs:export-chartdb` falha.**
Confirme que o Docker Desktop e o PostgreSQL estão em execução e que o `.env` da raiz está preenchido. Execute os comandos a partir de `apps/api`.