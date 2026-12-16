import { Router } from "express";
import setupRoutes from "./modules/setup/setup.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import linkRoutes from "./modules/lawyer-secretary-links/lawyer-secretary-links.routes.js";
import clientRoutes from "./modules/clients/clients.routes.js";
import documentRoutes from "./modules/document/document.router.js";
import subjectRoutes from "./modules/subject/subject.router.js";
import processRoutes from "./modules/process/process.routes.js";
import deadlineRoutes from "./modules/deadline/deadline.routes.js";
import taskRoutes from "./modules/task/task.routes.js";

const router = Router();

router.use("/setup", setupRoutes);
router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/link", linkRoutes);
router.use("/clients", clientRoutes);
router.use("/document", documentRoutes);
router.use("/subject", subjectRoutes); 
router.use("/process", processRoutes); 
router.use("/deadline", deadlineRoutes);
router.use("/task", taskRoutes);

export default router;