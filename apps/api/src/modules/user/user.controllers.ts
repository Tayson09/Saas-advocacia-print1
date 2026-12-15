import type { Request, Response, RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { UserService } from "./user.service.js";
import { CreateUserInput } from "./user.service.js";
import type { ListUsersQuery } from "./user.schema.js";
import { UserRole } from "../../generated/prisma/enums.js";

export const UserController = {
  async list(req: Request, res: Response) {
    const query = req.query as ListUsersQuery;

    const users = await UserService.list(query);

    return res.status(StatusCodes.OK).json({ users });
  },

    async listAvailableAssignees(_req: Request, res: Response) {
    const officeId = res.locals.officeId as string;
    const userId = res.locals.userId as string;
    const role = res.locals.role as UserRole;

    const users = await UserService.listAvailableAssignees(
      officeId,
      userId,
      role,
    );

    return res.status(StatusCodes.OK).json({ users });
  },

  async create(req: Request, res: Response) {
    const adminId = res.locals.userId as string;
    const officeId = res.locals.officeId as string;
    const input = req.body as CreateUserInput;

    const result = await UserService.create(input, adminId, officeId, req.ip);

    return res
      .status(StatusCodes.CREATED)
      .json({ user: result.user, emailSent: result.emailSent });
  },

  async completePasswordSetup(req: Request, res: Response) {
    await UserService.completePasswordSetup(req.body);

    return res
      .status(StatusCodes.OK)
      .json({ message: "Senha configurada com sucesso!" });
  },
};
