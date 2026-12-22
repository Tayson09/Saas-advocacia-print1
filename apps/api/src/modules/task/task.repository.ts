import { DbClient, defaultDb } from "../../lib/db.js";
import { TaskInputCreate } from "./task.schema.js";

export type TaskCreateData = TaskInputCreate & {
  officeId: string;
  createdById: string;
};

const taskInclude = {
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
  deadline: {
    select: { id: true, title: true, dueDate: true, type: true, status: true}
  },
  process: {
    select: { id: true, cnj: true, status: true, clientId: true, responsibleLawyerId: true }
  },
  client: {
    select: { id: true, name: true, type: true, responsibleLawyerId: true }
  },
}

export const taskRepository = {
  findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.task.findFirst({
      where: {
        id,
        officeId,
      },
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
    });
  },

  create(data: TaskCreateData, db: DbClient = defaultDb) {
    return db.task.create({
      data,
      include: taskInclude,
    });
  },

  findAllByOffice(officeId: string, db: DbClient = defaultDb) {
    const tasks = db.task.findMany({
      where: {
        officeId,
      },
      include: taskInclude,
      orderBy: {  createdAt: "desc" },
    });

    return tasks;
  },

  async findAllByLawyer(officeId: string, lawyerId: string, db: DbClient = defaultDb) {
    const tasks = db.task.findMany({
      where: {
        officeId,
        OR: [
          {createdById: lawyerId},
          {assignedToId: lawyerId},
          {
            process: {responsibleLawyerId: lawyerId},
          },
          {
            client: {responsibleLawyerId: lawyerId},
          }
        ],
      },
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
    });

    return tasks;
  },

  async findAllByLawyerIds(officeId: string, secretaryId: string, lawyerIds: string[], db: DbClient = defaultDb) {
    const tasks = db.task.findMany({
      where: {
        officeId,
        OR: [
          { createdById: secretaryId },
          { assignedToId: secretaryId },
          {
            process: { responsibleLawyerId: { in: lawyerIds } },
          },
          {
            client: {responsibleLawyerId: { in: lawyerIds } },
          },
        ],
      },
      include: taskInclude,
      orderBy: { createdAt: 'desc'},
    });

    return tasks;
  },

  async findAllByProcessId(processId: string, officeId: string, db: DbClient = defaultDb) {
    return db.task.findMany({
      where: {
        officeId,
        processId: processId,
      },
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
    });
  },
};

