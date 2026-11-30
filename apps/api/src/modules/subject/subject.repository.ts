import { DbClient, defaultDb } from "../../lib/db.js";
import type { SubjectInput } from "./subject.schema.js";

export const SubjectRepository = {
  async findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.subject.findFirst({
      where: {
        id,
        officeId,
      },
    });
  },

  async findByName(name: string, officeId: string, db: DbClient = defaultDb) {
    return db.subject.findFirst({
      where: {
        officeId,
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  },

  async create(data: SubjectInput, officeId: string, db: DbClient = defaultDb) {
    return db.subject.create({
      data: {
        ...data,
        officeId,
      },
    });
  },

  async list(officeId: string, db: DbClient = defaultDb) {
    return db.subject.findMany({
      where: {
        officeId,
      },
      orderBy: {
        name: "asc",
      },
    });
  },
};
