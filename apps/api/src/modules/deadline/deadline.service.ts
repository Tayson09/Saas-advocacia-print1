
import { AppError } from "../../helpers/errors/app-error.js";
import { StatusCodes } from "http-status-codes";

import { DeadlineRepository } from "./deadline.repository.js";
import { ProcessRepository } from "../process/process.repository.js";
import {ClientRepository} from "../clients/client.repository.js";

import type { DeadlineInputCreate } from "./deadline.schema.js";
import { UserRole } from "../../generated/prisma/enums.js";

import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import normalizeDate from "../lawyer-secretary-links/lawyer-secretary-links.service.js";
import { userRepository } from "../user/user.repositories.js";
import {hasProcessAccess} from "../task/task.service.js";

export const DeadlineService = {
  async create(
      data: DeadlineInputCreate,
      createdById: string,
      officeId: string,
      userRole: UserRole,
  ) {
    const today = normalizeDate();

    // Identifica o advogado responsável pelo contexto do prazo.
    let contextResponsibleLawyerId: string | null = null;

    // 1. Valida o processo, caso informado.
    if (data.processId) {
      const process = await ProcessRepository.findById(
          data.processId,
          officeId,
      );

      if (!process) {
        throw new AppError(
            "Processo não encontrado.",
            StatusCodes.NOT_FOUND,
            "PROCESS_NOT_FOUND",
        );
      }

      contextResponsibleLawyerId = process.responsibleLawyerId;
    }

    // 2. Valida o cliente, caso informado.
    if (data.clientId) {
      const client = await ClientRepository.findById(
          data.clientId,
          officeId,
      );

      if (!client) {
        throw new AppError(
            "Cliente não encontrado.",
            StatusCodes.NOT_FOUND,
            "CLIENT_NOT_FOUND",
        );
      }

      contextResponsibleLawyerId = client.responsibleLawyerId;
    }

    // 3. Verifica se o usuário pode cadastrar prazo
    // para o processo ou cliente informado.
    let hasContextAccess = true;

    if (contextResponsibleLawyerId) {
      if (userRole === "LAWYER") {
        hasContextAccess =
            contextResponsibleLawyerId === createdById;
      }

      if (userRole === "SECRETARY") {
        hasContextAccess = !!(await linkRepository.hasActiveLink(
            createdById,
            contextResponsibleLawyerId,
            today,
        ));
      }
    }

    if (!hasContextAccess) {
      throw new AppError(
          "Você não tem permissão para cadastrar prazo para este processo ou cliente.",
          StatusCodes.FORBIDDEN,
      );
    }

    // 4. Valida o usuário responsável pelo prazo.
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

      // Administrador pode atribuir a qualquer usuário ativo
      // do escritório.
      if (userRole === "ADMIN") {
        hasAssignmentPermission = true;
      }

      // Advogado pode atribuir a si mesmo ou a uma secretária
      // vinculada a ele.
      if (userRole === "LAWYER") {
        if (assignedUser.id === createdById) {
          hasAssignmentPermission = true;
        }

        if (assignedUser.role === "SECRETARY") {
          hasAssignmentPermission = !!(
              await linkRepository.hasActiveLink(
                  assignedUser.id,
                  createdById,
                  today,
              )
          );
        }
      }

      // Secretária pode atribuir ao advogado responsável pelo
      // contexto ou a um advogado ao qual esteja vinculada.
      if (userRole === "SECRETARY") {
        const isLawyer =
            assignedUser.role === "LAWYER" ||
            assignedUser.role === "ADMIN";

        const isContextLawyer =
            contextResponsibleLawyerId !== null &&
            assignedUser.id === contextResponsibleLawyerId;

        const hasActiveLink = isLawyer
            ? await linkRepository.hasActiveLink(
                createdById,
                assignedUser.id,
                today,
            )
            : false;

        hasAssignmentPermission =
            isLawyer && (isContextLawyer || !!hasActiveLink);
      }

      if (!hasAssignmentPermission) {
        throw new AppError(
            "Você não tem permissão para atribuir este prazo a este usuário.",
            StatusCodes.FORBIDDEN,
        );
      }
    }

    // 5. Valida a data de vencimento.
    if (data.dueDate < today) {
      throw new AppError(
          "A data de vencimento não pode ser anterior à data atual.",
          StatusCodes.BAD_REQUEST,
      );
    }

    // 6. Persiste o prazo.
    return DeadlineRepository.create(
        data,
        createdById,
        officeId,
    );
  },

  async listAccessible(
      officeId: string,
      userId: string,
      userRole: UserRole,
  ) {
    const today = normalizeDate();

    if (userRole === "ADMIN") {
      return DeadlineRepository.findAllByOffice(officeId);
    }

    if (userRole === "LAWYER") {
      return DeadlineRepository.findAllByLawyer(
          officeId,
          userId,
      );
    }

    if (userRole === "SECRETARY") {
      const lawyerIds = await linkRepository.findActiveLawyerIds(
          userId,
          today,
      );

      return DeadlineRepository.findAllByLawyerIds(
          officeId,
          [userId, ...lawyerIds],
      );
    }

    throw new AppError(
        "Você não tem permissão para visualizar estes prazos.",
        StatusCodes.FORBIDDEN,
    );
  },

  async listByProcessId(processId: string, officeId: string, userId: string, role: UserRole) {
    // verificar se o processo existe e se tem algum vinculo com o usuario autenticado
    const process= await ProcessRepository.findByIdAndOfficeId(processId, officeId);
    if (!process) {
      throw new AppError("Processo não encontrado.", StatusCodes.NOT_FOUND, "PROCESS_NOT_FOUND");
    }

  //verificar se o usuario tem autorização para acessar esse processo
    const hasAccess = await hasProcessAccess(process.responsibleLawyerId, userId, role);

    if (!hasAccess) {
      throw new AppError("Você não tem permissão para acessar este processo.", StatusCodes.FORBIDDEN);
    }

    return DeadlineRepository.findByProcessId(processId, officeId);
  }
};
