import { DbClient, defaultDb } from "../../lib/db.js";
import type { ProcessInput } from "./process.schema.js";

const processInclude = {
  client: true,
  responsibleLawyer: true,
  subjects: {
    include: {
      subject: true,
    },
  },
};

export const ProcessRepository = {
  async findByCnj(cnj: string, officeId: string, db: DbClient = defaultDb) {
    return db.process.findUnique({
      where: {
        officeId_cnj: {
          officeId,
          cnj,
        },
      },
      select: {
        id: true,
      },
    });
  },

  async findClientById(
    clientId: string,
    officeId: string,
    db: DbClient = defaultDb,
  ) {
    return db.client.findFirst({
      where: {
        id: clientId,
        officeId,
      },
      select: {
        id: true,
        responsibleLawyerId: true,
      },
    });
  },

  async findLawyerById(
    lawyerId: string,
    officeId: string,
    db: DbClient = defaultDb,
  ) {
    return db.user.findFirst({
      where: {
        id: lawyerId,
        officeId,
        role: {
          in: ["LAWYER", "ADMIN"],
        },
      },
      select: {
        id: true,
        role: true,
      },
    });
  },

  async findSubjectsByIds(
    subjectIds: string[],
    officeId: string,
    db: DbClient = defaultDb,
  ) {
    return db.subject.findMany({
      where: {
        id: {
          in: subjectIds,
        },
        officeId,
      },
      select: {
        id: true,
      },
    });
  },

  async create(
    data: ProcessInput,
    responsibleLawyerId: string,
    officeId: string,
    createdById: string,
    db: DbClient = defaultDb,
  ) {
    const { clientId, subjectIds, ...processData } = data;

    return db.process.create({
      data: {
        ...processData,

        client: {
          connect: {
            id: clientId,
          },
        },

        responsibleLawyer: {
          connect: {
            id: responsibleLawyerId,
          },
        },

        office: {
          connect: {
            id: officeId,
          },
        },

        createdBy: {
          connect: {
            id: createdById,
          },
        },

        subjects: {
          create: subjectIds.map((subjectId) => ({
            subject: {
              connect: {
                id: subjectId,
              },
            },
          })),
        },
      },

      include: {
        subjects: {
          include: {
            subject: true,
          },
        },
      },
    });
  },

  async findAllByOffice(officeId: string, db: DbClient = defaultDb) {
    return db.process.findMany({
      where: { officeId },
      include: {
        client: true,
        responsibleLawyer: true,
        subjects: { include: { subject: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findAllByLawyer(
    officeId: string,
    lawyerId: string,
    db: DbClient = defaultDb,
  ) {
    return db.process.findMany({
      where: { officeId, responsibleLawyerId: lawyerId },
      include: {
        client: true,
        responsibleLawyer: true,
        subjects: { include: { subject: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findAllByLawyerIds(
    officeId: string,
    lawyerIds: string[],
    db: DbClient = defaultDb,
  ) {
    return db.process.findMany({
      where: { officeId, responsibleLawyerId: { in: lawyerIds } },
      include: {
        client: true,
        responsibleLawyer: true,
        subjects: { include: { subject: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(
    processId: string,
    officeId: string,
    db: DbClient = defaultDb,
  ) {
    return db.process.findFirst({
      where: {
        id: processId,
        officeId,
      },
      select: {
        id: true,
        responsibleLawyerId: true,
      },
    });
  },

  async findByIdAndOfficeId(processId: string, officeId: string, db: DbClient = defaultDb)  {
    return db.process.findFirst({
      where: { id: processId, officeId },
    });
  },

  async findAllByClient(clientId: string, officeId: string, db: DbClient = defaultDb) {
    return db.process.findMany({
      where: {
        clientId,
        officeId,
      },
      include: processInclude,
      orderBy: {
        createdAt: "desc",
      },
    })
  },

  async findAllByClientAndLawyer(
      clientId: string,
      officeId: string,
      lawyerId: string,
      db: DbClient = defaultDb,
  ) {
    return db.process.findMany({
      where: {
        clientId,
        officeId,
        responsibleLawyerId: lawyerId,
      },
      include: processInclude,
      orderBy: { createdAt: "desc" },
    });
  },

  async findAllByClientAndLawyerIds(
      clientId: string,
      officeId: string,
      lawyerIds: string[],
      db: DbClient = defaultDb,
  ) {
    return db.process.findMany({
      where: {
        clientId,
        officeId,
        responsibleLawyerId: { in: lawyerIds },
      },
      include: processInclude,
      orderBy: { createdAt: "desc" },
    });
  }
};
