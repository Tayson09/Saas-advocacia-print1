import { DbClient, defaultDb } from "../../lib/db.js";
import { DeadlineInputCreate } from "./deadline.schema.js";

export const DeadlineRepository = {
  async create(
    data: DeadlineInputCreate,
    createdById: string,
    db: DbClient = defaultDb,
  ) {
    return await db.deadline.create({
      data: {
        ...data,
        createdById,
      },
    });
  },
};
