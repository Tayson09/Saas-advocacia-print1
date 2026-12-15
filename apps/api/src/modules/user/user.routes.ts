import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { requireAdmin } from "../../middlewares/requireAdmin.js";
import { requireAdminOrSecretary } from "../../middlewares/requireAdminOrSecretary.js";
import { validate } from "../../middlewares/validate.js";
import {
  completePasswordSetupSchema,
  createUserSchema,
  listUsersQuerySchema,
} from "./user.schema.js";
import { UserController } from "./user.controllers.js";

const router = Router();

router.get(
  "/",
  authenticate,
  requireAdminOrSecretary,
  validate({ query: listUsersQuerySchema }),
  UserController.list,
);

/**
 * @openapi
 * /api/users/available-assignees:
 *   get:
 *     summary: Listar responsáveis disponíveis para tarefas
 *     description: |
 *       Retorna os usuários ativos do mesmo escritório que podem ser
 *       atribuídos como responsáveis por uma tarefa, conforme o perfil
 *       e os vínculos ativos do usuário autenticado.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Responsáveis disponíveis retornados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/AvailableAssigneesResponse"
 *       401:
 *         description: Usuário não autenticado.
 *       403:
 *         description: Usuário não autorizado a consultar os responsáveis.
 */ 
router.get(
  "/available-assignees",
  authenticate,
  UserController.listAvailableAssignees,
);

router.post(
  "/register",
  authenticate,
  requireAdmin,
  validate({ body: createUserSchema }),
  UserController.create,
);

router.post(
  "/complete-setup",
  validate({ body: completePasswordSetupSchema }),
  UserController.completePasswordSetup,
);

export default router;
