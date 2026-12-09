import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { deadlineSchema } from "./deadline.schema.js";
import { DeadlineController } from "./deadline.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  validate({ body: deadlineSchema.create.body }),
  DeadlineController.create,
);

export default router;
