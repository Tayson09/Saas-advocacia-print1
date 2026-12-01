# Contexto do projeto Verum — Módulo de documentos e sincronização offline

Estou desenvolvendo o Verum, um SaaS para gerenciamento de escritórios de advocacia. Quero continuar a implementação do módulo de documentos, especialmente a parte de armazenamento local e sincronização offline no aplicativo desktop.

Antes de propor ou implementar qualquer alteração, considere o contexto abaixo. É importante preservar as decisões arquiteturais já tomadas e não reimplementar funcionalidades que já existem.

---

## 1. Arquitetura geral

O projeto possui:

- **Backend:** Node.js, Express 5, TypeScript, Prisma 7 e PostgreSQL.
- **Desktop:** Electron, React, TypeScript e electron-vite.
- **Armazenamento de arquivos na nuvem:** Supabase Storage.
- **Armazenamento local:** SQLite, utilizando `better-sqlite3`, e filesystem do dispositivo.

A arquitetura de armazenamento foi definida da seguinte maneira:

| Componente | Responsabilidade |
|---|---|
| PostgreSQL | Armazenar os metadados dos documentos e demais entidades do sistema. |
| Supabase Storage | Armazenar os arquivos dos documentos na nuvem. |
| SQLite | Armazenar metadados locais, estado de sincronização e fila de operações. |
| Filesystem | Armazenar fisicamente os arquivos no computador do usuário. |

O PostgreSQL é a fonte central dos dados compartilhados. O SQLite mantém os dados necessários para o funcionamento local e a sincronização.

O aplicativo utiliza uma estratégia cloud-first: os documentos são baixados sob demanda, mas o usuário poderá selecionar documentos para mantê-los disponíveis offline.

Não haverá exclusão automática de cópias locais sem uma política explícita.

### 1.1. Autenticação e autorização

O sistema possui três perfis:

- `ADMIN`
- `LAWYER`
- `SECRETARY`

O `ADMIN` é um advogado com privilégios administrativos, não um perfil separado de advogado.

O backend utiliza autenticação JWT. O middleware `authenticate` disponibiliza:

- `res.locals.userId`
- `res.locals.officeId`
- `res.locals.role`

O `officeId` deve sempre vir do contexto autenticado, nunca de informações enviadas pelo cliente.

As regras de acesso aos clientes são:

- **ADMIN:** pode acessar todos os clientes do escritório.
- **LAWYER:** pode acessar os clientes cujo `responsibleLawyerId` corresponde ao seu usuário.
- **SECRETARY:** pode acessar os clientes cujo advogado responsável possui vínculo ativo com ela.

Existe uma relação `LawyerSecretaryLink`, cuja validade considera `startDate`, `endDate` e `canceledAt`.

Essas regras também são relevantes para o módulo de documentos.

---

## 2. O que já foi implementado no backend

O módulo de documentos do backend já está implementado.

A estrutura possui:

- `DocumentRepository`
- `StorageService`
- `DocumentService`
- Controllers
- Rotas

### 2.1. DocumentRepository

O repositório implementa operações para:

- Criar metadados de documentos.
- Buscar documento por ID, considerando o escritório.
- Listar documentos de um cliente.
- Realizar exclusão lógica.
- Restaurar documentos excluídos logicamente.

As consultas consideram o escritório e, quando aplicável, `deletedAt: null`.

O campo `size` é convertido para `BigInt` na persistência.

### 2.2. StorageService

O `StorageService` é responsável pela comunicação com o Supabase Storage.

O bucket utilizado é privado.

Já existem operações para:

- Enviar arquivos.
- Remover arquivos.
- Gerar URLs assinadas para download.

O download utiliza `createSignedUrl`, com a opção `download: true`.

### 2.3. DocumentService

O serviço implementa as regras de negócio do módulo.

Já estão implementados:

- Upload de documentos.
- Validação dos arquivos.
- Validação de existência do cliente.
- Verificação de autorização do usuário.
- Persistência dos metadados no PostgreSQL.
- Listagem de documentos por cliente.
- Download por URL assinada.
- Exclusão de documentos.

Os tipos de arquivo atualmente aceitos são PDF e DOCX.

No upload, o fluxo é:

1. Validar o arquivo.
2. Validar o cliente e a autorização do usuário.
3. Enviar o arquivo ao Supabase Storage.
4. Salvar os metadados no PostgreSQL.
5. Se a persistência no banco falhar, tentar remover o arquivo enviado ao Supabase.

Na exclusão, existe uma lógica de exclusão lógica no banco e remoção do arquivo no Storage. Caso a remoção no Storage falhe, o serviço tenta restaurar o registro.

As permissões atuais de **upload** são:

- `ADMIN` pode enviar documentos para qualquer cliente do escritório.
- `LAWYER` pode enviar documentos para clientes sob sua responsabilidade.
- `SECRETARY` pode enviar documentos para clientes cujo advogado responsável possui vínculo ativo com ela.

Para **exclusão**:

- `ADMIN` pode excluir documentos de qualquer cliente do escritório.
- `LAWYER` pode excluir documentos dos clientes sob sua responsabilidade.
- `SECRETARY` não pode excluir documentos.

A autorização de exclusão está centralizada em `authorizeDocumentDeletion`.

O upload utiliza Multer com `single("file")`.

A rota de upload é `POST /api/documents`, e a exclusão utiliza `DELETE /api/documents/:documentId`.

Também existem operações de listagem e download. Consulte as rotas existentes no código antes de presumir seus caminhos.

---

## 3. O que já foi implementado no Electron

A parte local do módulo de documentos também já possui uma implementação inicial.

Ainda não existe sincronização real com o backend, mas já implementamos a persistência local, o armazenamento físico e o registro das operações pendentes.

### 3.1. Banco SQLite

Foi instalado:

```bash
npm install better-sqlite3
npm install -D @types/better-sqlite3
```

O banco é armazenado no diretório de dados do aplicativo, utilizando `app.getPath('userData')`.

Atualmente, o caminho utilizado durante os testes foi:

```text
%APPDATA%/hello-electron/database/verum.sqlite
```

O nome `hello-electron` ainda vem do template do Electron. A identidade do aplicativo poderá ser alterada posteriormente, mas é necessário considerar a migração dos dados existentes caso isso seja feito.

O SQLite possui duas tabelas principais.

#### Tabela `local_documents`

Armazena os metadados locais dos documentos.

Campos:

- `local_id`: identificador local, UUID.
- `remote_id`: identificador do documento no PostgreSQL. É nulo quando o documento ainda não foi sincronizado.
- `client_id`: identificador do cliente.
- `type`: tipo do documento.
- `original_name`: nome original.
- `mime_type`: MIME type.
- `size`: tamanho do arquivo.
- `local_path`: caminho físico do arquivo.
- `checksum`: checksum opcional.
- `offline_available`: indica se o documento deve permanecer disponível offline.
- `sync_status`: estado da sincronização.
- `created_at`
- `updated_at`

Os estados possíveis de `sync_status` são:

- `PENDING_UPLOAD`
- `SYNCED`
- `PENDING_DELETE`

Existem índices para `client_id` e `sync_status`.

#### Tabela `sync_queue`

Armazena as operações que precisam ser executadas quando houver conexão.

Campos:

- `operation_id`: UUID da operação.
- `operation`: tipo da operação.
- `local_document_id`: documento relacionado.
- `payload`: dados adicionais em JSON.
- `status`: estado da operação.
- `attempts`: quantidade de tentativas.
- `last_error`: última mensagem de erro.
- `created_at`
- `updated_at`

Os tipos de operação são:

- `UPLOAD`
- `DELETE_REMOTE`

Os estados possíveis são:

- `PENDING`
- `PROCESSING`
- `FAILED`
- `COMPLETED`

Existe uma chave estrangeira de `local_document_id` para `local_documents(local_id)`, com `ON DELETE RESTRICT`.

A tabela possui índices para `(status, created_at)` e `local_document_id`.

A primeira migração foi criada e validada. O `user_version` está sendo utilizado para controlar as versões do banco.

### 3.2. Inicialização do banco

A inicialização do SQLite ocorre no processo principal do Electron, dentro de `app.whenReady()`.

Já existe:

- Inicialização do banco.
- Execução de migrações.
- Função `getDatabase()`.
- Controle para impedir acesso ao banco antes da inicialização.

As migrações são importadas utilizando `?raw` do Vite e executadas dentro de transações.

### 3.3. LocalDocumentRepository

Já foi implementado um repositório para `local_documents`.

Ele possui:

- `create()`
- `findById()`
- `findByClient()`
- `findByRemoteId()`
- `update()`
- `delete()`

O repositório realiza o mapeamento entre os campos do SQLite e as propriedades TypeScript.

Também converte o booleano `offlineAvailable` para inteiro no SQLite e vice-versa.

O método `update()` utiliza um `columnMap` com whitelist para evitar que nomes de colunas sejam inseridos livremente na consulta SQL.

O método `delete()` remove apenas o registro do banco. Ele não remove o arquivo físico.

### 3.4. SyncQueueRepository

Também já existe o repositório da fila de sincronização.

Métodos implementados:

- `create()`
- `findById()`
- `findByDocumentId()`
- `findPending()`
- `update()`
- `incrementAttempts()`
- `delete()`
- `deleteByDocumentId()`

O método `findPending()` busca operações com status `PENDING` e `FAILED`, ordenadas pela data de criação.

As operações concluídas devem ser removidas da fila, conforme a decisão arquitetural atual. O status `COMPLETED` existe no schema, mas não pretendemos manter permanentemente as operações concluídas.

### 3.5. DocumentStorage

Foi implementada a classe `DocumentStorage`, responsável pelo armazenamento físico local.

Ela utiliza:

```text
app.getPath('userData')/documents
```

Métodos:

- `save(buffer, originalName)`
- `read(filePath)`
- `exists(filePath)`
- `remove(filePath)`

O método `save()`:

1. Valida se o Buffer não está vazio.
2. Verifica a extensão PDF ou DOCX.
3. Gera um UUID para a pasta do documento.
4. Salva o arquivo fisicamente.
5. Retorna o caminho absoluto.

O método `read()` recupera os bytes do arquivo.

O método `remove()` remove o arquivo e tenta remover sua pasta individual.

Existe validação de caminho para impedir path traversal e operações fora da pasta de documentos.

> **Importante:** a validação atual do armazenamento local considera a extensão do arquivo, não sua assinatura binária. A validação mais rigorosa continua sendo responsabilidade do backend.

### 3.6. LocalDocumentService

Já foi implementado um serviço para operações locais.

Ele possui:

```typescript
export interface AttachDocumentData {
  fileBuffer: Buffer;
  originalName: string;
  mimeType: string;
  clientId: string;
  type: string;
}
```

#### Método `attach()`

O método executa:

1. Salva o arquivo no filesystem utilizando `DocumentStorage`.
2. Cria o registro em `local_documents`.
3. Cria uma operação `UPLOAD` em `sync_queue`.
4. Armazena `clientId` e `type` no payload JSON da operação.

As operações no SQLite são feitas em transação.

Caso a transação falhe, o serviço tenta remover o arquivo físico que havia sido salvo.

#### Método `remove()`

A exclusão considera se o documento já foi sincronizado.

**Caso 1: documento ainda não sincronizado**

Se `remoteId` for nulo:

- Cancela as operações pendentes associadas.
- Remove o registro local.
- Remove o arquivo físico.

Não é necessário chamar o backend, pois o documento ainda não existe na nuvem.

**Caso 2: documento já sincronizado**

Se `remoteId` estiver preenchido:

- Marca o documento como `PENDING_DELETE`.
- Cria uma operação `DELETE_REMOTE`.
- Preserva o registro local e o arquivo físico até a sincronização.

Se já existir uma operação de exclusão pendente, o serviço evita criar outra.

Se houver uma operação em estado `PROCESSING`, a exclusão é bloqueada para evitar conflito com o sincronizador.

---

## 4. Testes já realizados

Foi criado um teste temporário:

```text
apps/desktop/src/main/tests/localDocumentService.test.ts
```

Ele executa três cenários:

### Teste 1 — Anexar documento offline

Verifica:

- Arquivo salvo no filesystem.
- Registro criado no SQLite.
- `localId` gerado.
- `remoteId` nulo.
- `syncStatus` igual a `PENDING_UPLOAD`.
- Operação `UPLOAD` criada na fila.

### Teste 2 — Excluir documento ainda não sincronizado

Verifica:

- Registro removido.
- Operação `UPLOAD` cancelada.
- Arquivo físico removido.

### Teste 3 — Excluir documento já sincronizado

O teste simula a sincronização atribuindo um `remoteId` fictício e alterando o estado do documento para `SYNCED`.

Depois verifica:

- Documento marcado como `PENDING_DELETE`.
- Operação `DELETE_REMOTE` criada.
- Arquivo local preservado.

**Os três testes passaram.**

Entretanto, é importante entender que esses testes validam a camada local. O terceiro teste simula a existência de um documento remoto; não realiza uma requisição real ao backend.

Após validar os testes, a chamada automática de `runLocalDocumentServiceTests()` no `index.ts` deve ser removida. Os testes não devem ser executados em toda inicialização do aplicativo.

---

## 5. Decisões arquiteturais já estabelecidas

É importante preservar estas decisões:

1. PostgreSQL é a fonte central dos metadados.
2. Supabase Storage armazena os arquivos na nuvem.
3. SQLite armazena metadados locais e operações pendentes.
4. Filesystem armazena os arquivos no computador.
5. O caminho físico local nunca deve ser enviado ao backend.
6. `localId` identifica o documento localmente.
7. `remoteId` identifica o documento no backend.
8. `operationId` identifica uma operação da fila.
9. O payload da fila deve conter apenas os dados necessários à operação.
10. O `localPath` já está em `local_documents`, portanto não precisa ser duplicado no payload.
11. A fila não é um histórico permanente. Operações concluídas são removidas.
12. Falhas de rede não devem apagar operações pendentes.
13. A exclusão remota só deve ser considerada concluída depois da confirmação do backend.
14. Documentos criados offline e ainda não sincronizados não precisam gerar uma exclusão remota.
15. A aplicação deve manter os documentos selecionados pelo usuário para acesso offline, sem limpeza automática arbitrária.

---

## 6. O que ainda precisa ser implementado

A implementação atual ainda não realiza a sincronização real com o backend.

O próximo grande componente é o `SyncService`.

Quero desenvolver essa parte de forma organizada, reutilizando a infraestrutura existente.

### 6.1. Antes de implementar: revisar alguns pontos

Existem algumas questões que precisam ser avaliadas.

#### A. Semântica de `offlineAvailable`

A implementação anterior de `LocalDocumentService.attach()` utiliza `offlineAvailable: true`.

Entretanto, precisamos distinguir duas coisas:

- Um arquivo precisa estar localmente disponível enquanto aguarda o primeiro upload.
- Um arquivo deve permanecer localmente disponível depois de sincronizado porque o usuário escolheu mantê-lo offline.

Essas situações não são equivalentes.

A recomendação é revisar essa semântica e evitar que todo documento anexado seja automaticamente considerado uma cópia que o usuário deseja manter offline permanentemente.

#### B. Concorrência na fila

O serviço local atual verifica as operações antes de iniciar algumas exclusões.

Existe risco de corrida entre essa verificação e uma futura execução do sincronizador.

Precisamos considerar operações atômicas, transações e uma estratégia segura para reivindicar operações da fila.

#### C. Recuperação após encerramento inesperado

Se o aplicativo fechar enquanto uma operação estiver em `PROCESSING`, precisamos definir como recuperar essa operação na próxima inicialização.

Não devemos simplesmente presumir que toda operação `PROCESSING` pode ser executada novamente sem avaliar seus efeitos.

#### D. Idempotência

Existe um problema importante no upload:

Imagine que o backend receba um documento, salve o arquivo no Supabase e grave seus metadados no PostgreSQL, mas a resposta HTTP se perca por uma falha de rede.

O desktop não saberá que o upload foi concluído e poderá tentar enviá-lo novamente.

Isso pode gerar documentos duplicados.

Precisamos avaliar uma estratégia de idempotência, preferencialmente utilizando o `operationId` como identificador da operação de upload, com suporte correspondente no backend.

> Não implemente uma solução de idempotência apenas no desktop: ela precisa ser reconhecida pelo servidor.

### 6.2. Implementar `SyncService`

O sincronizador deverá:

1. Buscar operações pendentes na fila.
2. Reivindicar uma operação com segurança.
3. Atualizar seu estado para `PROCESSING`.
4. Incrementar o número de tentativas.
5. Executar a operação correspondente.
6. Remover a operação da fila quando concluída.
7. Registrar falhas e manter a operação para nova tentativa.

#### Operação `UPLOAD`

O fluxo esperado:

1. Buscar o documento local pelo `localDocumentId`.
2. Ler o arquivo usando `DocumentStorage.read()`.
3. Recuperar `clientId` e `type` do documento/payload.
4. Montar uma requisição multipart/form-data.
5. Enviar o arquivo para `POST /api/documents`.
6. Enviar os metadados necessários.
7. Receber o identificador remoto retornado pelo backend.
8. Atualizar `remoteId` no SQLite.
9. Alterar `syncStatus` para `SYNCED`.
10. Remover a operação da fila.

A integração precisa utilizar a autenticação já existente no desktop.

**Antes de implementar a requisição HTTP, examine como o aplicativo atualmente gerencia tokens, refresh token, API base URL e requisições autenticadas.**

Não crie um cliente HTTP isolado que ignore a autenticação existente.

Também não presuma que o backend aceita qualquer formato de multipart: examine o controller, o middleware Multer e o serviço existentes.

#### Operação `DELETE_REMOTE`

O fluxo esperado:

1. Buscar o documento local.
2. Recuperar seu `remoteId`.
3. Chamar `DELETE /api/documents/:documentId`.
4. Aguardar confirmação do backend.
5. Remover o arquivo físico local.
6. Remover a operação da fila.
7. Remover o registro local.

É importante respeitar a chave estrangeira `ON DELETE RESTRICT`: a operação da fila deve ser removida antes do registro em `local_documents`, preferencialmente dentro de uma mesma transação SQLite.

O arquivo físico só deve ser removido depois da confirmação da exclusão remota.

Se a rede falhar, o documento deve continuar registrado localmente como pendente de exclusão.

### 6.3. Retry e recuperação

Precisamos implementar:

- Nova tentativa de operações com falha.
- Tratamento de erros de rede.
- Estratégia de backoff para evitar tentativas excessivamente frequentes.
- Recuperação de operações interrompidas em `PROCESSING`.
- Proteção contra execução simultânea da mesma operação.
- Tratamento de respostas HTTP de erro.

Não devemos tratar todos os erros como falhas temporárias.

Por exemplo, erros de validação ou autorização podem exigir intervenção do usuário, enquanto erros de rede normalmente permitem nova tentativa.

### 6.4. Integração do armazenamento offline com download

Depois do upload, ainda precisamos implementar o caminho inverso: baixar documentos remotos para o computador.

O fluxo esperado:

1. Usuário solicita que determinado documento fique disponível offline.
2. Desktop solicita o download ao backend.
3. Backend gera uma URL assinada do Supabase.
4. Desktop baixa o arquivo.
5. Desktop salva o arquivo pelo `DocumentStorage`.
6. SQLite atualiza `localPath` e `offlineAvailable`.

É importante respeitar a expiração das URLs assinadas e as permissões do usuário.

### 6.5. IPC, preload e frontend React

As operações do banco, filesystem e sincronização devem continuar no processo principal do Electron.

O frontend React não deve acessar diretamente:

- SQLite.
- `better-sqlite3`.
- Filesystem.
- Tokens privados do processo principal.

Precisamos expor as operações necessárias por meio de IPC e preload, seguindo a estrutura de segurança já utilizada no projeto.

O frontend deverá permitir:

- Anexar documentos.
- Listar documentos.
- Baixar documentos.
- Marcar documentos para permanecer offline.
- Excluir documentos.
- Visualizar o estado de sincronização.
- Informar quando uma operação falhar.
- Permitir novas tentativas quando apropriado.

---

## 7. Uma observação sobre o futuro módulo de processos

O Verum também terá um módulo de processos judiciais.

Existe uma história específica para cadastrar processos, com número CNJ, advogado responsável, status inicial e vínculo com cliente.

Decidi implementar primeiro essa história de processos, sem misturar sua implementação com a associação de documentos.

Posteriormente, os documentos poderão ser associados tanto diretamente ao cliente quanto a um processo específico.

Portanto, **não implemente agora `processId` no modelo de documentos, no SQLite, no payload de upload ou no SyncService**.

A associação entre documentos e processos será tratada em uma história posterior, quando o módulo de processos estiver implementado.

A implementação atual deve continuar trabalhando com `clientId`.

---

## 8. Como quero continuar o desenvolvimento

Quero que você atue como um engenheiro de software experiente, mas explique as decisões arquiteturais e técnicas de maneira didática.

Não quero simplesmente receber grandes blocos de código sem entender o que está acontecendo.

Siga estas orientações:

1. Primeiro, examine a estrutura atual do projeto e os arquivos relevantes.
2. Não presuma que os arquivos, funções ou métodos possuem exatamente os nomes descritos neste documento sem verificá-los.
3. Identifique o que já está implementado e o que realmente falta.
4. Antes de modificar arquivos, explique a estratégia proposta.
5. Implemente em etapas pequenas e coerentes.
6. Explique a responsabilidade de cada classe e método.
7. Evite duplicação de lógica e respeite a separação entre Repository, Service, Controller e IPC.
8. Reutilize a autenticação e os mecanismos de requisição já existentes.
9. Não modifique funcionalidades já concluídas sem uma justificativa concreta.
10. Não antecipe a associação com processos.
11. Crie testes para cada etapa importante.
12. Diferencie claramente testes locais simulados de testes que realmente integram com o backend e o Supabase.

### Primeira tarefa

Antes de escrever o `SyncService`, quero que você examine o código atual e identifique:

- Como o desktop realiza requisições autenticadas ao backend.
- Como o refresh token é tratado.
- Onde ficam as configurações da API.
- Como o processo principal pode acessar esses recursos.
- Como o backend recebe o multipart do upload.
- Qual formato de resposta o backend retorna após criar um documento.
- Quais são os riscos de concorrência e duplicidade na sincronização atual.

Depois dessa análise, apresente uma proposta de implementação do `SyncService`, dividida em etapas.

**Não comece reescrevendo o módulo de documentos nem implementando tudo de uma vez. Primeiro analise a arquitetura existente e apresente o plano.**
