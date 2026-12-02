import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { ProcessInput } from "./process.schema.js";
import { ProcessService } from "./process.service.js";

export const ProcessController = {
  async create(req: Request, res: Response) {
    const data = req.body as ProcessInput;
    const process = await ProcessService.create(
      data,
      res.locals.officeId,
      res.locals.userId,
      res.locals.role,
    );

    return res.status(StatusCodes.CREATED).json({
      status: "success",
      data: process,
    });
  },

  async listAll(req: Request, res: Response) {
    const processes = await ProcessService.listAll(
      res.locals.officeId,
      res.locals.role,
      res.locals.userId,
    );

    return res.status(StatusCodes.OK).json({
      status: "success",
      results: processes.length,
      data: processes,
    });
  },
};
