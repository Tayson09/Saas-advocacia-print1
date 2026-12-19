import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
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

router.get("/", authenticate, ProcessController.listAccessible);

router.get(
    "/client/:clientId",
    authenticate,
    validate({ params: processSchema.list.params }),
    ProcessController.listByClient
);

export default router;
