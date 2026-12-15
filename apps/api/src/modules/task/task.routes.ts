
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { taskSchema } from "./task.schema.js";
import { taskController } from "./task.controller.js";

const router = Router();

/**
 * @openapi
 * /tasks:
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

export default router;