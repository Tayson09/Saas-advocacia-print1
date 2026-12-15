import { AppError } from "../../helpers/errors/app-error.js";
import { StatusCodes } from "http-status-codes";
import { DeadlineRepository } from "./deadline.repository.js";
import { ProcessRepository } from "../process/process.repository.js";
import { DeadlineInputCreate } from "./deadline.schema.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import normalizeDate from "../lawyer-secretary-links/lawyer-secretary-links.service.js";
import { userRepository } from "../user/user.repositories.js";

export const DeadlineService = {
  async create(
    data: DeadlineInputCreate,
    createdById: string,
    officeId: string,
    userRole: UserRole,
  ) {
    const process = await ProcessRepository.findById(data.processId, officeId);

    if (!process) {
      throw new AppError(
        "Processo não encontrado.",
        StatusCodes.NOT_FOUND,
        "PROCESS_NOT_FOUND",
      );
    }

    let hasAccess = false;

    if (userRole === "ADMIN") {
      hasAccess = true;
    }

    if (userRole === "LAWYER") {
      hasAccess = process.responsibleLawyerId === createdById;
    }

    if (userRole === "SECRETARY") {
      hasAccess = !!(await linkRepository.hasActiveLink(
        createdById,
        process.responsibleLawyerId,
        normalizeDate(),
      ));
    }

    if (!hasAccess) {
      throw new AppError(
        "Você não tem permissão para cadastrar prazo deste processo.",
        StatusCodes.FORBIDDEN,
      );
    }

    // Valida o usuário responsável pelo prazo.
    if (data.assignedToId) {
      const assignedUser = await userRepository.findActiveById(
        data.assignedToId,
        officeId,
      );

      if (!assignedUser) {
        throw new AppError(
          "Usuário responsável não encontrado ou inativo.",
          StatusCodes.BAD_REQUEST,
        );
      }

      let hasAssignmentPermission = false;

      if (userRole === "SECRETARY") {
        hasAssignmentPermission =
          (assignedUser.role === "LAWYER" || assignedUser.role === "ADMIN") &&
          assignedUser.id === process.responsibleLawyerId;
      }

      if (userRole === "ADMIN") {
        if (assignedUser.role === "LAWYER" || assignedUser.role === "ADMIN") {
          hasAssignmentPermission = true;
        }

        if (assignedUser.role === "SECRETARY") {
          hasAssignmentPermission = !!(await linkRepository.hasActiveLink(
            assignedUser.id,
            process.responsibleLawyerId,
            normalizeDate(),
          ));
        }
      }

      if (userRole === "LAWYER") {
        hasAssignmentPermission =
          assignedUser.role === "SECRETARY" &&
          !!(await linkRepository.hasActiveLink(
            assignedUser.id,
            createdById,
            normalizeDate(),
          ));
      }

      if (!hasAssignmentPermission) {
        throw new AppError(
          "Você não tem permissão para atribuir este prazo a este usuário.",
          StatusCodes.FORBIDDEN,
        );
      }
    }

    // Valida a data de vencimento.
    const today = normalizeDate();

    if (data.dueDate < today) {
      throw new AppError(
        "A data de vencimento não pode ser anterior à data atual.",
        StatusCodes.BAD_REQUEST,
      );
    }

    return await DeadlineRepository.create(data, createdById);
  },

  async listAccessible(officeId: string, userId: string, userRole: UserRole) {
    const today = normalizeDate();

    if (userRole === "ADMIN") {
      return DeadlineRepository.findAllByOffice(officeId);
    }

    if (userRole === "LAWYER") {
      return DeadlineRepository.findAllByLawyer(officeId, userId);
    }

    if (userRole === "SECRETARY") {
      const lawyerIds = await linkRepository.findActiveLawyerIds(userId, today);

      return DeadlineRepository.findAllByLawyerIds(officeId, lawyerIds);
    }

    throw new AppError(
      "Você não tem permissão para visualizar estes prazos.",
      StatusCodes.FORBIDDEN,
    );
  },
};
