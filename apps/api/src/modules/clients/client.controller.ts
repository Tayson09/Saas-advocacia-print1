import { ClientService } from "./client.service.js";
import { StatusCodes } from "http-status-codes";
import type { Request, Response } from "express";
import { CreateClientInput } from "./client.schema.js";
import type { UserRole } from "../../generated/prisma/enums.js";

export const ClientController = {
  async create(req: Request, res: Response) {
    const input = req.body as CreateClientInput;
    const officeId = res.locals.officeId as string;
    const userId = res.locals.userId as string;

    const clients = await ClientService.create(input, officeId, userId);

    return res.status(StatusCodes.CREATED).json(clients);
  },

  async list(_req: Request, res: Response) {
    const officeId = res.locals.officeId as string;
    const userId = res.locals.userId as string;
    const role = res.locals.role as UserRole;

    const clients = await ClientService.list(officeId, userId, role);

    return res.status(StatusCodes.OK).json({ clients });
  },
};
