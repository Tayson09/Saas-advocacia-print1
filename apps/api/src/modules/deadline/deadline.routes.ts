import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { deadlineSchema } from "./deadline.schema.js";
import { DeadlineController } from "./deadline.controller.js";

const router = Router();

/**
 * @openapi
 * /deadline:
 *   post:
 *     summary: Cadastra um prazo
 *     description: |
 *       Cadastra um prazo no escritório, que pode ser:
 *       - Vinculado a um processo;
 *       - Vinculado diretamente a um cliente, sem processo judicial;
 *       - Interno, sem vínculo com processo ou cliente.
 *
 *       Um prazo não pode estar vinculado simultaneamente a um processo e a um cliente.
 *
 *       Regras de acesso:
 *       - ADMIN: pode cadastrar prazos em qualquer processo ou cliente do escritório, além de prazos internos.
 *       - LAWYER: pode cadastrar prazos nos processos e clientes pelos quais é responsável, além de prazos internos.
 *       - SECRETARY: pode cadastrar prazos nos processos e clientes dos advogados com os quais possui vínculo ativo, além de prazos internos.
 *
 *       Regras de atribuição:
 *       - ADMIN: pode atribuir o prazo a qualquer usuário ativo do escritório.
 *       - LAWYER: pode atribuir o prazo a si próprio ou a secretários com vínculo ativo.
 *       - SECRETARY: pode atribuir o prazo a advogados com os quais possui vínculo ativo, respeitadas as regras de contexto.
 *
 *       Quando o responsável não for informado, o prazo será atribuído automaticamente ao usuário que o cadastrou.
 *
 *       A data de vencimento não pode ser anterior à data atual.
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
 *         description: Dados inválidos, responsável inexistente ou inativo, ou data de vencimento anterior à data atual.
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário não possui permissão para cadastrar o prazo ou atribuí-lo ao responsável informado.
 *       404:
 *         description: Processo ou cliente não encontrado no escritório.
 */
router.post(
  "/",
  authenticate,
  validate({ body: deadlineSchema.create.body }),
  DeadlineController.create,
);

/**
 * @swagger
 * /deadline/accessible:
 *   get:
 *     summary: Listar prazos acessíveis
 *     description: |
 *       Retorna os prazos que o usuário autenticado tem permissão para visualizar.
 *
 *       Regras de acesso:
 *       - ADMIN: visualiza todos os prazos do escritório.
 *       - LAWYER: visualiza os prazos atribuídos a ele ou vinculados aos seus processos e clientes.
 *       - SECRETARY: visualiza os prazos atribuídos a ela ou vinculados aos processos e clientes dos advogados com vínculo ativo.
 *
 *       Inclui prazos internos, vinculados a processos ou diretamente a clientes.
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

/**
 * @openapi
 * /deadline/process/{processId}:
 *   get:
 *     summary: Listar prazos de um processo
 *     description: |
 *       Retorna todos os prazos vinculados ao processo informado.
 *
 *       Regras de acesso:
 *       - ADMIN: pode visualizar os prazos de qualquer processo do escritório.
 *       - LAWYER: pode visualizar os prazos dos processos pelos quais é responsável.
 *       - SECRETARY: pode visualizar os prazos dos processos dos advogados com os quais possui vínculo ativo.
 *
 *       O processo deve existir e pertencer ao escritório do usuário autenticado.
 *     tags:
 *       - Deadlines
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: processId
 *         required: true
 *         description: ID do processo cujos prazos serão listados.
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Prazos do processo listados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeadlinesByProcessResponse'
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário não possui permissão para acessar este processo.
 *       404:
 *         description: Processo não encontrado no escritório.
 *       422:
 *         description: ID do processo inválido.
 */
router.get(
    "/process/:processId",
    authenticate,
    validate({ params: deadlineSchema.list.params }),
    DeadlineController.listByProcessId
);

export default router;
