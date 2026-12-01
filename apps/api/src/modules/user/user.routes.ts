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
