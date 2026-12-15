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
 *     description: |
 *       Cadastra um prazo vinculado a um processo do mesmo escritório.
 *
 *       Regras de acesso:
 *       - ADMIN: pode cadastrar prazos em qualquer processo do escritório.
 *       - LAWYER: pode cadastrar prazos apenas nos processos em que é o advogado responsável.
 *       - SECRETARY: pode cadastrar prazos nos processos cujos advogados responsáveis possuem vínculo ativo com ela.
 *
 *       O responsável pelo prazo, quando informado, deve ser um usuário ativo do mesmo escritório e respeitar as regras de atribuição.
 *     tags:
 *       - Deadlines
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDeadline'
 *     responses:
 *       201:
 *         description: Prazo cadastrado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeadlineResponse'
 *       400:
 *         description: Dados enviados inválidos, responsável inexistente ou inativo, ou data de vencimento anterior à data atual.
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário não possui permissão para cadastrar prazo neste processo ou atribuí-lo ao responsável informado.
 *       404:
 *         description: Processo não encontrado.
 */
router.post(
  "/",
  authenticate,
  validate({ body: deadlineSchema.create.body }),
  DeadlineController.create,
);

/**
 * @swagger
 * /api/deadlines/accessible:
 *   get:
 *     summary: Listar prazos acessíveis
 *     description: |
 *       Retorna os prazos que o usuário autenticado tem permissão para visualizar.
 *
 *       Regras de acesso:
 *       - ADMIN: visualiza todos os prazos do próprio escritório.
 *       - LAWYER: visualiza os prazos dos processos em que é o advogado responsável.
 *       - SECRETARY: visualiza os prazos dos processos cujos advogados responsáveis possuem vínculo ativo com ela.
 *     tags:
 *       - Deadlines
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Prazos listados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AccessibleDeadlinesResponse'
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário não possui permissão para visualizar os prazos.
 */
router.get("/accessible", authenticate, DeadlineController.listAccessible);

export default router;
