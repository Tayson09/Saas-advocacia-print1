import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { TaskService } from "./task.service.js";
import type { TaskInputCreate } from "./task.schema.js";

export const taskController = {
  async create(req: Request, res: Response) {
    const input = req.body as TaskInputCreate;

    const createdById = res.locals.userId;
    const officeId = res.locals.officeId;
    const userRole = res.locals.role;

    const result = await TaskService.create(
      input,
      createdById,
      officeId,
      userRole,
    );

    return res.status(StatusCodes.CREATED).json(result);
  },

  async list(req: Request, res: Response) {
    const { userId, officeId, role } = res.locals;

    const result = await TaskService.findAccessibleTasks({ userId, officeId, role});

    return res.status(StatusCodes.OK).json(result);
  }
};
