import { DbClient, defaultDb } from "../../lib/db.js";
import { DeadlineInputCreate } from "./deadline.schema.js";

export const DeadlineRepository = {
  async create(
    data: DeadlineInputCreate,
    createdById: string,
    db: DbClient = defaultDb,
  ) {
    const assignedToId = data.assignedToId ?? createdById;
    return await db.deadline.create({
      
      data: {
        ...data,
        assignedToId,
        createdById,
        status: "PENDING",
        completedAt: null,
      },
    });
  },
};
