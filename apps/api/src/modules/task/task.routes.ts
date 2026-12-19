
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { taskSchema } from "./task.schema.js";
import { taskController } from "./task.controller.js";

const router = Router();

/**
 * @openapi
 * /task:
 *   post:
 *     summary: Criar tarefa
 *     description: Cria uma tarefa no escritório do usuário autenticado.
 *     tags:
 *       - Tarefas
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateTask"
 *     responses:
 *       201:
 *         description: Tarefa criada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/TaskResponse"
 *       400:
 *         description: Dados inválidos ou associação inconsistente.
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário sem permissão.
 *       404:
 *         description: Prazo, processo, cliente ou responsável não encontrado.
 */
router.post(
    "/",
    authenticate,
    validate({ body: taskSchema.create.body }),
    taskController.create,
);

/**
 * @openapi
 * /task:
 *   get:
 *     summary: Listar tarefas acessíveis
 *     description: |
 *       Retorna as tarefas que o usuário autenticado tem permissão para visualizar.
 *
 *       - ADMIN: visualiza todas as tarefas do escritório.
 *       - LAWYER: visualiza tarefas criadas por ele, atribuídas a ele ou vinculadas aos seus processos e clientes.
 *       - SECRETARY: visualiza tarefas próprias, atribuídas a ela ou vinculadas aos processos e clientes dos advogados com vínculo ativo.
 *     tags:
 *       - Tarefas
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de tarefas acessíveis ao usuário.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/TasksResponse"
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário sem permissão.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get(
    "/",
    authenticate,
    taskController.list,
);

router.get(
    "/process/:processId",
    authenticate,
    validate({ params: taskSchema.list.params }),
    taskController.listAllByProcess
);

export default router;