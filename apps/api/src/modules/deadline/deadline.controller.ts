import type { Request, Response } from "express";
import { DeadlineService } from "./deadline.service.js";
import { StatusCodes } from "http-status-codes";
import { DeadlineInputCreate } from "./deadline.schema.js";

export const DeadlineController = {
  async create(req: Request, res: Response) {
    const data = req.body as DeadlineInputCreate;
    const result = await DeadlineService.create(
      data,
      res.locals.userId,
      res.locals.officeId,
      res.locals.role,
    );

    return res.status(StatusCodes.CREATED).json(result);
  },

  async listAccessible(req: Request, res: Response) {
    const result = await DeadlineService.listAccessible(
      res.locals.officeId,
      res.locals.userId,
      res.locals.role,
    );

    return res.status(StatusCodes.OK).json({
      status: "success",
      results: result.length,
      data: result,
    });
  },
};
