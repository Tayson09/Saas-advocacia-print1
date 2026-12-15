import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { ClientController } from "./client.controller.js";
import { clientSchema } from "./client.schema.js";

const router = Router();

/**
 * @openapi
 * /clients:
 *   post:
 *     summary: Cadastra um cliente
 *     description: Cadastra uma pessoa física ou jurídica no escritório do usuário autenticado.
 *     tags:
 *       - Clients
 *     security:
 *       - bearerAuth: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - $ref: '#/components/schemas/CreateIndividualClient'
 *               - $ref: '#/components/schemas/CreateCompanyClient'
 *             discriminator:
 *               propertyName: type
 *               mapping:
 *                 INDIVIDUAL: '#/components/schemas/CreateIndividualClient'
 *                 COMPANY: '#/components/schemas/CreateCompanyClient'
 *
 *     responses:
 *       201:
 *         description: Cliente cadastrado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClientResponse'
 *
 *       400:
 *         description: Dados enviados inválidos.
 *
 *       401:
 *         description: Usuário não autenticado.
 *
 *       409:
 *         description: Já existe um cliente com esse CPF/CNPJ neste escritório.
 */
router.post(
  "/",
  authenticate,
  validate({ body: clientSchema.create.body }),
  ClientController.create,
);

/**
 * @openapi
 * /clients:
 *   get:
 *     summary: Lista os clientes do escritório
 *     description: >
 *       Retorna os clientes visíveis ao usuário autenticado conforme o perfil:
 *       ADMIN vê todos; LAWYER vê os seus; SECRETARY vê os dos advogados com
 *       quem possui vínculo ativo.
 *     tags:
 *       - Clients
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de clientes.
 *       401:
 *         description: Usuário não autenticado.
 */
router.get("/", authenticate, ClientController.list);

export default router;
