import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { deadlineSchema } from "./deadline.schema.js";
import { DeadlineController } from "./deadline.controller.js";

const router = Router();

/**
 * @openapi
 * /deadlines:
 *   post:
 *     summary: Cadastra um prazo
 *     description: Cadastra um prazo vinculado a um processo acessível ao usuário autenticado.
 *     tags:
 *       - Deadlines
 *     security:
 *       - bearerAuth: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDeadline'
 *
 *     responses:
 *       201:
 *         description: Prazo cadastrado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeadlineResponse'
 *
 *       400:
 *         description: Dados enviados inválidos ou data de vencimento anterior à data atual.
 *
 *       401:
 *         description: Usuário não autenticado.
 *
 *       403:
 *         description: Usuário não possui permissão para cadastrar prazo neste processo ou atribuí-lo ao responsável informado.
 *
 *       404:
 *         description: Processo não encontrado.
 */
router.post(
  "/",
  authenticate,
  validate({ body: deadlineSchema.create.body }),
  DeadlineController.create,
);

export default router;
