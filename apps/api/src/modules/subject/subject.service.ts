import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helpers/errors/app-error.js";
import { SubjectRepository } from "./subject.repository.js";
import type { SubjectInput } from "./subject.schema.js";
import { UserRole } from "../../generated/prisma/enums.js";

export const SubjectService = {
  async create(data: SubjectInput, officeId: string, role: UserRole) {
    if (role === "SECRETARY") {
      throw new AppError(
        "Você não tem permissão para cadastrar assuntos.",
        StatusCodes.FORBIDDEN,
        "SUBJECT_CREATE_FORBIDDEN",
      );
    }

    const existingSubject = await SubjectRepository.findByName(
      data.name,
      officeId,
    );

    if (existingSubject) {
      throw new AppError(
        "Já existe um assunto com esse nome no escritório.",
        StatusCodes.CONFLICT,
        "SUBJECT_ALREADY_EXISTS",
      );
    }

    return SubjectRepository.create(data, officeId);
  },

  async list(officeId: string) {
    return SubjectRepository.list(officeId);
  }
  
};
