workspace "Verum" "Arquitetura C4 do sistema de gestão para escritórios de advocacia" {

    model {
        # Pessoas
        admin = person "Administrador" "Gerencia o escritório, usuários e vínculos"
        advogado = person "Advogado" "Cadastra e acompanha clientes e processos"
        secretaria = person "Secretária" "Auxilia advogados com os quais possui vínculo ativo"

        # Sistemas externos
        supabase = softwareSystem "Supabase Storage" "Serviço de armazenamento de arquivos em nuvem, utilizado para armazenar, remover e disponibilizar acesso temporário aos documentos dos clientes." "Externo"
        gmail = softwareSystem "Serviço de E-mail Gmail" "Serviço externo de envio de e-mails, utilizado para entregar mensagens transacionais, como convites de cadastro e links de configuração ou redefinição de senhas." "Externo"

        # Sistema principal
        sistema = softwareSystem "Sistema de Advocacia" "Gerencia clientes, processos, assuntos e vínculos entre advogados e secretárias" {

            desktop = container "Aplicativo Desktop" "Interface gráfica do sistema" "Electron, React, TypeScript" "Desktop"

            api = container "API Rest" "Expõe as funcionalidades via REST/JSON" "Node.js, Express, TypeScript" {
                appHttp = component "Aplicação HTTP" "Configura e inicializa a aplicação Express, registrando os middlewares globais e as rotas da API REST." "Node.js, Express, TypeScript" "Entrada"
                rotas = component "Central de Rotas" "Centraliza e registra as rotas dos módulos, organizando os endpoints e direcionando as requisições." "Express Router, TypeScript" "Entrada"
                erros = component "Tratamento Global de Erros" "Captura erros propagados e padroniza as respostas de erro HTTP da API." "Express Middleware, TypeScript" "Middleware"
                swagger = component "Documentação da API" "Disponibiliza a documentação interativa dos endpoints, com a especificação OpenAPI gerada pelo Swagger." "Swagger/OpenAPI, API Reference Middleware, Express" "Documentacao"
                middlewares = component "Middlewares Compartilhados" "Autenticação, autorização, validação de dados, limitação de requisições e upload de arquivos." "Express Middleware, Node.js, TypeScript" "Middleware"

                group "Módulo de negócios" {
                    auth = component "Auth" "Gerencia a autenticação de usuários, incluindo login, renovação de sessões e redefinição de senhas." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    audit = component "Audit" "Realizar auditoria" "Node.js, Express, TypeScript, Prisma" "Modulo"
                    clients = component "Clients" "Gerencia o cadastro, consulta, atualização e exclusão de clientes do escritório, incluindo informações pessoais ou empresariais, dados de contato e endereços." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    links = component "LawyerSecretaryLinks" "Gerencia os vínculos profissionais entre advogados e secretários do escritório, incluindo criação, consulta, encerramento e registro de motivos de cancelamento." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    setup = component "Setup" "Gerencia o processo de configuração inicial do sistema, incluindo o cadastro do primeiro administrador e o controle do estado de conclusão da configuração do escritório." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    documents = component "Document" "Gerencia o cadastro, consulta, download e exclusão de documentos associados aos clientes do escritório." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    processes = component "Processes" "Gerencia o cadastro, consulta, atualização e acompanhamento dos processos jurídicos do escritório, permitindo associá-los aos respectivos clientes e assuntos jurídicos." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    subjects = component "Subjects" "Gerenciamento de Assuntos Jurídicos" "Node.js, Express, TypeScript, Prisma" "Modulo"
                    users = component "User" "Gerencia o cadastro, consulta, atualização e gerenciamento dos usuários do escritório, incluindo a atribuição de papéis de acesso (ADMIN, LAWYER e SECRETARY)." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    tasks = component "Task" "Gerencia o cadastro, consulta, atualização e acompanhamento das tarefas do escritório." "Node.js, Express, TypeScript, Prisma" "Modulo"
                    deadlines = component "Deadline" "Gerencia o cadastro, consulta e acompanhamento dos prazos do escritório." "Node.js, Express, TypeScript, Prisma" "Modulo"
                }

                email = component "Serviço de email" "Centraliza o envio de e-mails transacionais, incluindo convites e links de configuração ou redefinição de senhas." "Node.js, TypeScript, Prisma" "Infra"
                storage = component "Storage" "Abstrai o armazenamento de arquivos: envio, remoção e geração de URLs temporárias de acesso." "Node.js, TypeScript, Prisma" "Infra"
                tokens = component "Tokens" "Gera, armazena, renova e revoga tokens de autenticação, com controle de sessões e rotação de refresh tokens." "Node.js, TypeScript, Prisma" "Infra"
                office = component "Office" "Gerencia os dados cadastrais dos escritórios de advocacia (CNPJ, nome e nome fantasia)." "Node.js, TypeScript, Prisma" "Infra"
                prisma = component "Client Prisma" "Interface de acesso ao banco de dados para consultas e operações de persistência." "Prisma ORM" "Infra"
            }

            banco = container "Banco de Dados Relacional" "Armazena persistentemente os dados da aplicação: usuários, escritórios, clientes, processos, documentos e demais informações." "PostgreSQL" "Database"
        }

        # Contexto
        admin -> sistema "Administra o escritório"
        advogado -> sistema "Gerencia clientes e processos"
        secretaria -> sistema "Auxilia no cadastro de processos"

        # Contêineres
        admin -> desktop "Acessa"
        advogado -> desktop "Acessa"
        secretaria -> desktop "Acessa"
        desktop -> api "Requisições" "HTTP/JSON"
        api -> banco "Lê e grava" "Prisma / SQL"

        # Componentes
        desktop -> appHttp "Requisições" "HTTP/JSON"
        appHttp -> erros "Registra o middleware global de tratamento de erros"
        appHttp -> swagger "Disponibiliza a documentação interativa no endpoint api-docs"
        appHttp -> rotas "Registra e disponibiliza as rotas da API Rest"

        # Central de Rotas -> módulos
        rotas -> auth "Encaminha requisições HTTP"
        rotas -> audit "Encaminha requisições HTTP"
        rotas -> clients "Encaminha requisições HTTP"
        rotas -> links "Encaminha requisições HTTP"
        rotas -> setup "Encaminha requisições HTTP"
        rotas -> documents "Encaminha requisições HTTP"
        rotas -> processes "Encaminha requisições HTTP"
        rotas -> subjects "Encaminha requisições HTTP"
        rotas -> users "Encaminha requisições HTTP"
        rotas -> tasks "Encaminha requisições HTTP"
        rotas -> deadlines "Encaminha requisições HTTP"

        # Módulos -> middlewares
        auth -> middlewares "Utiliza"
        audit -> middlewares "Utiliza"
        clients -> middlewares "Utiliza"
        links -> middlewares "Utiliza"
        setup -> middlewares "Utiliza"
        documents -> middlewares "Utiliza"
        processes -> middlewares "Utiliza"
        subjects -> middlewares "Utiliza"
        users -> middlewares "Utiliza"
        tasks -> middlewares "Utiliza"
        deadlines -> middlewares "Utiliza"

        # Módulos -> Prisma
        auth -> prisma "Utiliza o cliente de persistência"
        audit -> prisma "Utiliza o cliente de persistência"
        clients -> prisma "Utiliza o cliente de persistência"
        links -> prisma "Utiliza o cliente de persistência"
        setup -> prisma "Utiliza o cliente de persistência"
        documents -> prisma "Utiliza o cliente de persistência"
        processes -> prisma "Utiliza o cliente de persistência"
        subjects -> prisma "Utiliza o cliente de persistência"
        users -> prisma "Utiliza o cliente de persistência"
        tasks -> prisma "Utiliza o cliente de persistência"
        deadlines -> prisma "Utiliza o cliente de persistência"

        auth -> email "Solicita o envio de mensagens para redefinição de senha"
        users -> email "Solicita o envio de convites para configuração inicial de senha"
        documents -> storage "Envia e remove documentos e gera URLs temporárias de download"

        email -> prisma "Utiliza o cliente de persistência"
        tokens -> prisma "Armazena, consulta e revoga tokens de autenticação"
        office -> prisma "Realiza operações de cadastro dos dados dos escritórios"
        prisma -> banco "Executa consultas e operações no banco"

        storage -> supabase "Armazena e disponibiliza arquivos" "Supabase Storage, Cloud Storage"
        email -> gmail "Utiliza o servidor SMTP do Gmail para enviar e-mails" "SMTP"
    }

    views {
        properties {
            "plantuml.url" "http://localhost:8082"
        }

        systemContext sistema "Contexto" {
            include *
            autoLayout lr
        }

        container sistema "Conteineres" {
            include *
            autoLayout lr
        }

        component api "Componentes" {
            title "[Components] API Rest - VERUM"
            description "Visão de componentes da aplicação API do VERUM"
            include *
            autoLayout lr 500 300
        }

        # Nível 4 - Código (referencia arquivo PlantUML)
        image processes "Codigo_Process" {
            plantuml codigo-process.puml
            title "Nível 4 - Código: módulo Process"
            description "Controller, service, repository e dependências"
        }

        styles {
            element "Person" {
                shape Person
                background #08427b
                color #ffffff
            }
            element "Software System" {
                background #1168bd
                color #ffffff
            }
            element "Container" {
                background #438dd5
                color #ffffff
            }
            element "Desktop" {
                shape Window
            }
            element "Database" {
                shape Cylinder
            }
            element "Externo" {
                background #8b8496
            }
            element "Entrada" {
                background #d5e8d4
                color #000000
            }
            element "Modulo" {
                background #fff2cc
                color #000000
            }
            element "Infra" {
                background #dae8fc
                color #000000
            }
            element "Middleware" {
                background #76608a
                color #ffffff
            }
            element "Documentacao" {
                background #f5f5f5
                color #333333
            }
        }
    }
}
