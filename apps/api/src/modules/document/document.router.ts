import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { documentSchemas } from "./document.schema.js";
import { DocumentController } from "./document.controller.js";
import { upload } from "../../middlewares/upload.js";

const router = Router();

router.post(
  "/",
  authenticate,
  upload.single("file"),
  validate({ body: documentSchemas.create }),
  DocumentController.create,
);

router.get(
  "/:clientId",
  authenticate,
  validate({ params: documentSchemas.clientIdParam }),
  DocumentController.listByClient,
);

router.get(
  "/:documentId/download",
  authenticate,
  validate({ params: documentSchemas.documentIdParam }),
  DocumentController.getDownloadUrl,
);

router.delete(
  "/:documentId/remove",
  authenticate,
  validate({ params: documentSchemas.documentIdParam }),
  DocumentController.remove,
);

export default router;
