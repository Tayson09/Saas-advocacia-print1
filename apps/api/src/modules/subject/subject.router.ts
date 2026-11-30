import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { subjectSchema } from "./subject.schema.js";
import { SubjectController } from "./subject.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  validate({ body: subjectSchema.create.body }),
  SubjectController.create,
);

router.get("/", authenticate, SubjectController.list);

export default router;
