import { AppError } from "../../helpers/errors/app-error.js";
import { StatusCodes } from "http-status-codes";
import { UserRole } from "../../generated/prisma/enums.js";

import { taskRepository, TaskCreateData } from "./task.repository.js";

import type { TaskInputCreate } from "./task.schema.js";

import { ProcessRepository } from "../process/process.repository.js";
import { DeadlineRepository } from "../deadline/deadline.repository.js";
import { ClientRepository } from "../clients/client.repository.js";
import { userRepository } from "../user/user.repositories.js";

import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import normalizeDate from "../lawyer-secretary-links/lawyer-secretary-links.service.js";

interface FindAccessibleTaskParams  {
  officeId: string;
  userId: string;
  role: UserRole;
}

export const TaskService = {
  async create(
    data: TaskInputCreate,
    createdById: string,
    officeId: string,
    userRole: UserRole,
  ) {
    const now = new Date();

    const today = normalizeDate();

    // RN13: a data de vencimento não pode ser anterior à data atual.
    if (data.dueDate && data.dueDate < today) {
      throw new AppError(
        "A data de vencimento não pode ser anterior à data atual.",
        StatusCodes.BAD_REQUEST,
      );
    }

    // RN12: uma tarefa não pode possuir cliente e processo simultaneamente.
    if (data.clientId && data.processId) {
      throw new AppError(
        "A tarefa não pode estar vinculada simultaneamente a um cliente e a um processo.",
        StatusCodes.BAD_REQUEST,
      );
    }

    // RN08: se não houver responsável informado, o criador será o responsável.
    const assignedToId = data.assignedToId ?? createdById;

    const assignedUser = await userRepository.findActiveById(
      assignedToId,
      officeId,
    );

    if (!assignedUser) {
      throw new AppError(
        "Usuário responsável não encontrado ou inativo.",
        StatusCodes.BAD_REQUEST,
      );
    }

    // Verifica se o usuário pode atribuir a tarefa ao responsável informado.
    let hasAssignmentPermission = false;

    if (userRole === "ADMIN") {
      // ADMIN pode atribuir tarefas a qualquer usuário do escritório.
      hasAssignmentPermission = true;
    }

    if (userRole === "LAWYER") {
      // LAWYER pode atribuir tarefas a si próprio.
      if (assignedUser.id === createdById) {
        hasAssignmentPermission = true;
      }
      // Ou a secretários com vínculo ativo.
      else if (assignedUser.role === "SECRETARY") {
        hasAssignmentPermission = !!(await linkRepository.hasActiveLink(
          assignedUser.id,
          createdById,
          today,
        ));
      }
    }

    if (userRole === "SECRETARY") {
      // SECRETARY pode atribuir tarefas a si própria.
      if (assignedUser.id === createdById) {
        hasAssignmentPermission = true;
      }
      // Ou a advogados com quem possui vínculo ativo.
      else if (
        assignedUser.role === "LAWYER" ||
        assignedUser.role === "ADMIN"
      ) {
        hasAssignmentPermission = !!(await linkRepository.hasActiveLink(
          createdById,
          assignedUser.id,
          today,
        ));
      }
    }

    if (!hasAssignmentPermission) {
      throw new AppError(
        "Você não tem permissão para atribuir esta tarefa a este usuário.",
        StatusCodes.FORBIDDEN,
      );
    }

    // RN09: valida associação com prazo.
    // RN09: valida associação com prazo.
    if (data.deadlineId) {
      const deadline = await DeadlineRepository.findById(
          data.deadlineId,
          officeId,
      );

      if (!deadline) {
        throw new AppError(
            "Prazo não encontrado.",
            StatusCodes.NOT_FOUND,
            "DEADLINE_NOT_FOUND",
        );
      }

      // O processo da tarefa deve corresponder ao processo do prazo.
      if (deadline.processId && deadline.processId !== data.processId) {
        throw new AppError(
            "O prazo informado não pertence ao processo associado à tarefa.",
            StatusCodes.BAD_REQUEST,
        );
      }

      // O cliente da tarefa deve corresponder ao cliente do prazo.
      if (deadline.clientId && deadline.clientId !== data.clientId) {
        throw new AppError(
            "O prazo informado não pertence ao cliente associado à tarefa.",
            StatusCodes.BAD_REQUEST,
        );
      }

      // Verifica o acesso conforme o vínculo do prazo.
      const responsibleLawyerId =
          deadline.process?.responsibleLawyerId ??
          deadline.client?.responsibleLawyerId;

      if (responsibleLawyerId) {
        const hasAccess = await hasProcessAccess(
            responsibleLawyerId,
            createdById,
            userRole,
        );

        if (!hasAccess) {
          throw new AppError(
              "Você não tem permissão para associar esta tarefa a este prazo.",
              StatusCodes.FORBIDDEN,
          );
        }
      } else {
        // Prazo interno: sem processo ou cliente.
        // Somente o criador, o responsável atribuído ou ADMIN
        // podem associar tarefas a ele.
        if (
            userRole !== "ADMIN" &&
            deadline.createdById !== createdById &&
            deadline.assignedToId !== createdById
        ) {
          throw new AppError(
              "Você não tem permissão para associar esta tarefa a este prazo.",
              StatusCodes.FORBIDDEN,
          );
        }
      }
    }

    // RN10: valida associação com processo.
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

      const hasAccess = await hasProcessAccess(
        process.responsibleLawyerId,
        createdById,
        userRole,
      );

      if (!hasAccess) {
        throw new AppError(
          "Você não tem permissão para associar esta tarefa a este processo.",
          StatusCodes.FORBIDDEN,
        );
      }
    }

    // RN11: valida associação com cliente.
    if (data.clientId) {
      const client = await ClientRepository.findById(data.clientId, officeId);

      if (!client) {
        throw new AppError(
          "Cliente não encontrado.",
          StatusCodes.NOT_FOUND,
          "CLIENT_NOT_FOUND",
        );
      }

      const hasAccess = await hasProcessAccess(
        client.responsibleLawyerId,
        createdById,
        userRole,
      );

      if (!hasAccess) {
        throw new AppError(
          "Você não tem permissão para associar esta tarefa a este cliente.",
          StatusCodes.FORBIDDEN,
        );
      }
    }

    // RN02 e RN03: dados definidos pelo backend.
    const taskData: TaskCreateData = {
      ...data,
      officeId,
      createdById,
      assignedToId,
    };

    return taskRepository.create(taskData);
  },

  async findAccessibleTasks({ officeId, userId, role }: FindAccessibleTaskParams) {
    if (role === "ADMIN") {
      return taskRepository.findAllByOffice(officeId);
    }

    if (role === "LAWYER") {
      return taskRepository.findAllByLawyer(officeId, userId);
    }

    if (role === "SECRETARY") {
      const today = normalizeDate();
      const lawyerIds = await linkRepository.findActiveLawyerIds(userId, today);

      return taskRepository.findAllByLawyerIds(officeId, userId, lawyerIds);
    }

    throw new AppError("Usuário sem permissão para visualizar tarefas", StatusCodes.FORBIDDEN, "TASK_ACCESS_FORBIDDEN");
  },

  async findAllByProcess(processId: string, officeId: string, userId: string, role: UserRole) {
    //verificar se o processo existe no escritorio do usuario autenticado
    const process = await ProcessRepository.findByIdAndOfficeId(processId, officeId);
    if (!process) {
      throw new AppError("Processo não encontrado.", StatusCodes.NOT_FOUND, "PROCESS_NOT_FOUND");
    }

    const hasAccess = await hasProcessAccess(process.responsibleLawyerId, userId, role);
    if (!hasAccess) {
      throw new AppError("Você não tem permissão para acessar este processo.", StatusCodes.FORBIDDEN);
    }

    return taskRepository.findAllByProcessId(processId, officeId);
  }
};


// Verifica se o usuário pode acessar uma entidade
// vinculada a determinado advogado.
export async function hasProcessAccess(
    responsibleLawyerId: string,
    userId: string,
    userRole: UserRole,
) {
  if (userRole === "ADMIN") {
    return true;
  }

  if (userRole === "LAWYER") {
    return responsibleLawyerId === userId;
  }

  if (userRole === "SECRETARY") {
    const today = normalizeDate();
    return !!(await linkRepository.hasActiveLink(
        userId,
        responsibleLawyerId,
        today,
    ));
  }

  return false;
}
