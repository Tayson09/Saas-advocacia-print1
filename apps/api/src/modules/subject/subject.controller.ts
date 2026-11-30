import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { SubjectInput } from "./subject.schema.js";
import { SubjectService } from "./subject.service.js";

export const SubjectController = {
  async create(req: Request, res: Response) {
    const data = req.body as SubjectInput;
    const { officeId, role } = res.locals;
    const subject = await SubjectService.create(data, officeId, role);

    return res.status(StatusCodes.CREATED).json({
      status: "success",
      data: subject,
    });
  },

  async list(_req: Request, res: Response) {
    const officeId = res.locals.officeId;

    const subjects = await SubjectService.list(officeId);

    res.status(StatusCodes.OK).json({
      data: subjects,
    });
  },
};
