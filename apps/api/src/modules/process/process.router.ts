import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { requireAdmin } from "../../middlewares/requireAdmin.js";
import { validate } from "../../middlewares/validate.js";
import { ProcessController } from "./process.controller.js";
import { processSchema } from "./process.schema.js";

const router = Router();

router.post(
  "/",
  authenticate,
  validate({ body: processSchema.create.body }),
  ProcessController.create,
);

router.get("/", authenticate, requireAdmin, ProcessController.listAll);

export default router;
