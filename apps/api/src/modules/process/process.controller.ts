import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { ProcessInput, ProcessInputList } from "./process.schema.js";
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

  async listAccessible(req: Request, res: Response) {
    const processes = await ProcessService.listAccessible(
      res.locals.officeId,
      res.locals.userId,
      res.locals.role,
    );

    return res.status(StatusCodes.OK).json({
      status: "success",
      results: processes.length,
      data: processes,
    });
  },

  async listByClient(req: Request, res: Response) {
    const { clientId } = req.params as ProcessInputList;

    const processes = await ProcessService.listByClient(
        clientId,
        res.locals.officeId,
        res.locals.userId,
        res.locals.role,
    );

    return res.status(StatusCodes.OK).json({
      status: "success",
      results: processes.length,
      data: processes,
    });
  },
};
