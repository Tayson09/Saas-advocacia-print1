import { DbClient, defaultDb } from "../../lib/db.js";
import { TaskInputCreate } from "./task.schema.js";

export type TaskCreateData = TaskInputCreate & {
  officeId: string;
  createdById: string;
};

export const taskRepository = {
  findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.task.findFirst({
      where: {
        id,
        officeId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        deadline: true,
        process: true,
        client: true,
      },
    });
  },

  create(data: TaskCreateData, db: DbClient = defaultDb) {
    return db.task.create({
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        deadline: true,
        process: true,
        client: true,
      },
    });
  },

  list(officeId: string, db: DbClient = defaultDb) {
    const tasks = db.task.findMany({
      where: {
        officeId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        deadline: true,
        process: true,
        client: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return tasks;
  },
};

