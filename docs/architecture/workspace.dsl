workspace "Verum" "Arquitetura C4 do sistema de gestão para escritórios de advocacia" {

    model {
        # Pessoas
        admin = person "Administrador" "Gerencia o escritório, usuários e vínculos"
        advogado = person "Advogado" "Cadastra e acompanha clientes e processos"
        secretaria = person "Secretária" "Auxilia advogados com os quais possui vínculo ativo"

        # Sistema principal
        sistema = softwareSystem "Sistema de Advocacia" "Gerencia clientes, processos, assuntos e vínculos entre advogados e secretárias" {

            webapp = container "Aplicação Web" "Interface para administradores, advogados e secretárias" "Front-end" "WebBrowser"

            api = container "API" "Expõe as funcionalidades via REST/JSON" "Node.js, Express, TypeScript" {

                processRoutes = component "process.routes" "Rotas /processes com autenticação e validação" "Express Router"
                processController = component "ProcessController" "Recebe requisições HTTP e devolve respostas" "Express Controller"
                processService = component "ProcessService" "Regras de negócio de processos e permissões por perfil" "TypeScript Service"
                processRepository = component "ProcessRepository" "Acesso aos dados de processos" "Prisma"
                linkRepository = component "linkRepository" "Vínculos ativos entre advogados e secretárias" "Prisma"
                processSchema = component "processSchema" "Validação de entrada das requisições" "Zod"
            }

            banco = container "Banco de Dados" "Armazena escritórios, usuários, clientes, processos e vínculos" "PostgreSQL" "Database"
        }

        # Relacionamentos - contexto
        admin -> sistema "Administra o escritório"
        advogado -> sistema "Gerencia clientes e processos"
        secretaria -> sistema "Auxilia no cadastro de processos"

        # Relacionamentos - contêineres
        admin -> webapp "Acessa" "HTTPS"
        advogado -> webapp "Acessa" "HTTPS"
        secretaria -> webapp "Acessa" "HTTPS"
        webapp -> api "Faz chamadas" "JSON/HTTPS"
        api -> banco "Lê e grava" "Prisma / SQL"

        # Relacionamentos - componentes
        webapp -> processRoutes "Chama" "JSON/HTTPS"
        processRoutes -> processSchema "Valida entrada com"
        processRoutes -> processController "Encaminha para"
        processController -> processService "Delega para"
        processService -> processRepository "Usa"
        processService -> linkRepository "Verifica vínculo com"
        processRepository -> banco "Lê e grava" "Prisma / SQL"
        linkRepository -> banco "Lê" "Prisma / SQL"
    }

    views {
        properties {
            "plantuml.url" "http://localhost:8082"
        }

        # Nível 4 - Código (referencia arquivo PlantUML)
        image processService "Codigo_Process" {
            plantuml codigo-process.puml
            title "Nível 4 - Código: módulo Process"
            description "Controller, service, repository e dependências"
        }
    }
}