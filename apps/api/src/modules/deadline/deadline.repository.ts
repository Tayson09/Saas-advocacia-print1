import { DbClient, defaultDb } from "../../lib/db.js";
import { DeadlineInputCreate, DeadlineInputList } from "./deadline.schema.js";

const deadlineInclude = {
  process: {
    select: {
      id: true,
      cnj: true,
      responsibleLawyerId: true,
    },
  },
  client: {
    select: {
      id: true,
      name: true,
      responsibleLawyerId: true,
    },
  },
} as const;

export const DeadlineRepository = {
  async findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.deadline.findFirst({
      where: {
        id,
        officeId,
      },
      include: deadlineInclude,
    });
  },

  async findAllByOffice(officeId: string, db: DbClient = defaultDb) {
    return db.deadline.findMany({
      where: {
       officeId,
      },
      include: deadlineInclude,
      orderBy: { dueDate: "asc" },
    });
  },

  async findAllByLawyer(
    officeId: string,
    lawyerId: string,
    db: DbClient = defaultDb,
  ) {
    return db.deadline.findMany({
      where: {
        officeId,
        OR: [
          { assignedToId: lawyerId },
          {
            process: {
              responsibleLawyerId: lawyerId,
            },
          },
          {
            client: {
              responsibleLawyerId: lawyerId,
            }
          }
        ],
      },
      include:deadlineInclude,
      orderBy: { dueDate: "asc" },
    });
  },

  async findAllByLawyerIds(
    officeId: string,
    lawyerIds: string[],
    db: DbClient = defaultDb,
  ) {
    return db.deadline.findMany({
      where: {
        officeId,
        OR: [
          {
            assignedToId: {
              in: lawyerIds,
            },
          },
          {
            process: {
              responsibleLawyerId: {
                in: lawyerIds,
              },
            },
          },
          {
            client: {
              responsibleLawyerId: {
                in: lawyerIds,
              }
            }
          }
        ],
      },
      include: deadlineInclude,
      orderBy: { dueDate: "asc" },
    });
  },

 async findByProcessId(processId: string, officeId: string, db: DbClient = defaultDb) {
    return db.deadline.findMany({
      where: {
        processId,
        officeId,
      },
      orderBy: { dueDate: 'asc' },
    });
 },

  async create(
    data: DeadlineInputCreate,
    createdById: string,
    officeId: string,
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
      include: deadlineInclude,
    });
  },
};
