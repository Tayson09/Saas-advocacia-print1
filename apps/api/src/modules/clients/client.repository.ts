import { DbClient, defaultDb } from "../../lib/db.js";
import { CreateClientInput } from "./client.schema.js";

export const ClientRepository = {
  async create(
    input: CreateClientInput,
    officeId: string,
    createdById: string,
    db: DbClient = defaultDb,
  ) {
    const commonData = {
      officeId,
      createdById,

      responsibleLawyerId: input.responsibleLawyerId,

      type: input.type,
      name: input.name,
      document: input.document,
      email: input.email,
      phone: input.phone,

      addresses: input.addresses
        ? {
            create: input.addresses.map((address) => ({
              type: address.type,
              zipCode: address.zipCode,
              street: address.street,
              number: address.number,
              complement: address.complement,
              neighborhood: address.neighborhood,
              city: address.city,
              state: address.state,
              isPrimary: address.isPrimary,
            })),
          }
        : undefined,
    };

    if (input.type === "INDIVIDUAL") {
      return db.client.create({
        data: {
          ...commonData,

          individualData: {
            create: input.individualData ?? {},
          },
        },
        include: {
          individualData: true,
          addresses: true,
        },
      });
    }

    return db.client.create({
      data: {
        ...commonData,

        companyData: {
          create: input.companyData ?? {},
        },
      },
      include: {
        companyData: true,
        addresses: true,
      },
    });
  },

  // lista os clientes do escritório, opcionalmente restringindo aos advogados
  // responsáveis informados (usado para aplicar as regras de acesso por perfil)
  async list(
    officeId: string,
    responsibleLawyerIds?: string[],
    db: DbClient = defaultDb,
  ) {
    return db.client.findMany({
      where: {
        officeId,
        ...(responsibleLawyerIds
          ? { responsibleLawyerId: { in: responsibleLawyerIds } }
          : {}),
      },
      select: {
        id: true,
        type: true,
        name: true,
        document: true,
        email: true,
        phone: true,
        createdAt: true,
        responsibleLawyer: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { name: "asc" },
    });
  },

  async findByDocument(
    document: string,
    officeId: string,
    db: DbClient = defaultDb,
  ) {
    return db.client.findUnique({
      where: {
        officeId_document: {
          officeId,
          document,
        },
      },
    });
  },

  async findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.client.findFirst({
      where: {
        id,
        officeId,
      },
    });
  },
};
