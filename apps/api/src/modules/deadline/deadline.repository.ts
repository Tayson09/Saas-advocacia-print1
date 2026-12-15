import { DbClient, defaultDb } from "../../lib/db.js";
import { DeadlineInputCreate } from "./deadline.schema.js";

export const DeadlineRepository = {
  async findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.deadline.findFirst({
      where: {
        id,
        process: {
          officeId,
        },
      },
      include: {
        process: {
          select: {
            id: true,
            responsibleLawyerId: true,
            officeId: true,
          },
        },
      },
    });
  },

  async findAllByOffice(officeId: string, db: DbClient = defaultDb) {
    return db.deadline.findMany({
      where: {
        process: {
          officeId,
        },
      },
      include: {
        process: {
          select: {
            id: true,
            cnj: true,
            responsibleLawyerId: true,
          },
        },
      },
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
        process: {
          officeId,
          responsibleLawyerId: lawyerId,
        },
      },
      include: {
        process: {
          select: {
            id: true,
            cnj: true,
            responsibleLawyerId: true,
          },
        },
      },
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
        process: {
          officeId,
          responsibleLawyerId: { in: lawyerIds },
        },
      },
      include: {
        process: {
          select: {
            id: true,
            cnj: true,
            responsibleLawyerId: true,
          },
        },
      },
      orderBy: { dueDate: "asc" },
    });
  },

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
