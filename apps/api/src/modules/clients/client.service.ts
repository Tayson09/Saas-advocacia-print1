import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helpers/errors/app-error.js";
import { userRepository } from "../user/user.repositories.js";
import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import { ClientRepository } from "./client.repository.js";
import { CreateClientInput } from "./client.schema.js";
import type { UserRole } from "../../generated/prisma/enums.js";
import normalizeDate from "../lawyer-secretary-links/lawyer-secretary-links.service.js";

export const ClientService = {
  // Lista os clientes respeitando o perfil:
  // - ADMIN: todos os clientes do escritório.
  // - LAWYER: apenas os clientes sob sua responsabilidade.
  // - SECRETARY: apenas os clientes dos advogados com quem possui vínculo ativo.
  async list(officeId: string, userId: string, role: UserRole) {
    if (role === "ADMIN") {
      return ClientRepository.list(officeId);
    }

    if (role === "LAWYER") {
      return ClientRepository.list(officeId, [userId]);
    }

    if (role === "SECRETARY") {
      const today = normalizeDate();

      const lawyerIds = await linkRepository.findActiveLawyerIds(userId, today);

      if (lawyerIds.length === 0) {
        return [];
      }

      return ClientRepository.list(officeId, lawyerIds);
    }

    throw new AppError(
      "Você não tem permissão para visualizar estes clientes.",
      StatusCodes.FORBIDDEN,
    );
  },

  async create(
    input: CreateClientInput,
    officeId: string,
    createdById: string,
  ) {
    // 1. Verifica se já existe um cliente com o mesmo CPF/CNPJ.
    const existingClient = await ClientRepository.findByDocument(
      input.document,
      officeId,
    );

    if (existingClient) {
      throw new AppError(
        "Já existe um cliente cadastrado com este CPF/CNPJ.",
        StatusCodes.CONFLICT,
        "CLIENT_ALREADY_EXISTS",
      );
    }

    // 2. Verifica se quem está cadastrando é um usuário ativo
    // pertencente ao escritório.
    const creator = await userRepository.findActiveById(createdById, officeId);

    if (!creator) {
      throw new AppError(
        "Usuário não encontrado ou inativo.",
        StatusCodes.FORBIDDEN,
        "INVALID_CLIENT_CREATOR",
      );
    }

    // 3. Verifica se o advogado responsável é válido.
    const responsibleLawyer = await userRepository.findActiveLawyerById(
      input.responsibleLawyerId,
      officeId,
    );

    if (!responsibleLawyer) {
      throw new AppError(
        "Advogado responsável inválido ou inativo.",
        StatusCodes.BAD_REQUEST,
        "INVALID_RESPONSIBLE_LAWYER",
      );
    }

    // 4. Se quem cadastra for uma secretária,
    // verifica se existe vínculo ativo com o advogado escolhido.
    if (creator.role === "SECRETARY") {
      const today = normalizeDate();

      const activeLink = await linkRepository.hasActiveLink(
        creator.id,
        responsibleLawyer.id,
        today,
      );

      if (!activeLink) {
        throw new AppError(
          "Você não possui um vínculo ativo com o advogado selecionado.",
          StatusCodes.FORBIDDEN,
          "LAWYER_LINK_REQUIRED",
        );
      }
    }

    // 5. Persiste o cliente após validar todas as regras.
    return ClientRepository.create(input, officeId, createdById);
  },
};
