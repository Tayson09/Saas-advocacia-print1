import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helpers/errors/app-error.js";
import { ProcessRepository } from "./process.repository.js";
import { ProcessInput } from "./process.schema.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import normalizeDate from "../lawyer-secretary-links/lawyer-secretary-links.service.js";

export const ProcessService = {
  async create(
    data: ProcessInput,
    officeId: string,
    userId: string,
    role: UserRole,
  ) {
    // 1. Verifica se o CNJ já está cadastrado no escritório
    const existingProcess = await ProcessRepository.findByCnj(
      data.cnj,
      officeId,
    );

    if (existingProcess) {
      throw new AppError(
        "Já existe um processo com esse número CNJ no escritório.",
        StatusCodes.CONFLICT,
        "PROCESS_ALREADY_EXISTS",
      );
    }

    // 2. Busca o cliente dentro do escritório
    const client = await ProcessRepository.findClientById(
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

    // 3. Verifica se o cliente possui advogado responsável
    if (!client.responsibleLawyerId) {
      throw new AppError(
        "O cliente não possui um advogado responsável.",
        StatusCodes.CONFLICT,
        "CLIENT_WITHOUT_RESPONSIBLE_LAWYER",
      );
    }

    const responsibleLawyerId = client.responsibleLawyerId;

    // 4. Verifica se o advogado responsável pertence ao escritório
    const lawyer = await ProcessRepository.findLawyerById(
      responsibleLawyerId,
      officeId,
    );

    if (!lawyer) {
      throw new AppError(
        "O advogado responsável pelo cliente não foi encontrado ou não possui uma função válida.",
        StatusCodes.CONFLICT,
        "INVALID_RESPONSIBLE_LAWYER",
      );
    }

    // 5. Verifica as permissões de quem está cadastrando
    if (role === "LAWYER" && userId !== responsibleLawyerId) {
      throw new AppError(
        "Você só pode cadastrar processos para seus próprios clientes.",
        StatusCodes.FORBIDDEN,
        "PROCESS_CREATE_FORBIDDEN",
      );
    }

    if (role === "SECRETARY") {
      const today = normalizeDate();

      const activeLink = await linkRepository.hasActiveLink(
        userId,
        responsibleLawyerId,
        today,
      );

      if (!activeLink) {
        throw new AppError(
          "Você não possui vínculo ativo com o advogado responsável por este cliente.",
          StatusCodes.FORBIDDEN,
          "SECRETARY_WITHOUT_ACTIVE_LINK",
        );
      }
    }

    // 6. Verifica se todos os assuntos pertencem ao escritório
    const subjects = await ProcessRepository.findSubjectsByIds(
      data.subjectIds,
      officeId,
    );

    if (subjects.length !== data.subjectIds.length) {
      throw new AppError(
        "Um ou mais assuntos informados não existem ou não pertencem ao escritório.",
        StatusCodes.BAD_REQUEST,
        "INVALID_PROCESS_SUBJECTS",
      );
    }

    // 7. Cria o processo
    return ProcessRepository.create(
      data,
      responsibleLawyerId,
      officeId,
      userId,
    );
  },

  async listAccessible(
    officeId: string,
    userId: string,
    role: UserRole,
  ) {
    if (role === "ADMIN") {
      return ProcessRepository.findAllByOffice(officeId);
    }

    if (role === "LAWYER") {
      return ProcessRepository.findAllByLawyer(officeId, userId);
    }

    if (role === "SECRETARY") {
      const today = normalizeDate();

      const lawyerIds = await linkRepository.findActiveLawyerIds(
        userId,
        today,
      );

      if (lawyerIds.length === 0) {
        return [];
      }

      return ProcessRepository.findAllByLawyerIds(
        officeId,
        lawyerIds,
      );
    }

    throw new AppError(
      "Usuário não autorizado a consultar processos.",
      StatusCodes.FORBIDDEN,
      "FORBIDDEN",
    );
  },

  async listByClient(
      clientId: string,
      officeId: string,
      userId: string,
      role: UserRole,
  ) {
    const client = await ProcessRepository.findClientById(
        clientId,
        officeId,
    );

    if (!client) {
      throw new AppError(
          "Cliente não encontrado.",
          StatusCodes.NOT_FOUND,
      );
    }

    if (role === "ADMIN") {
      return ProcessRepository.findAllByClient(clientId, officeId);
    }

    if (role === "LAWYER") {
      return ProcessRepository.findAllByClientAndLawyer(
          clientId,
          officeId,
          userId,
      );
    }

    if (role === "SECRETARY") {
      const today = normalizeDate();

      const lawyerIds = await linkRepository.findActiveLawyerIds(
          userId,
          today,
      );

      if (lawyerIds.length === 0) {
        return [];
      }

      return ProcessRepository.findAllByClientAndLawyerIds(
          clientId,
          officeId,
          lawyerIds,
      );
    }
    throw new AppError(
        "Você não tem permissão para acessar esses processos.",
        StatusCodes.FORBIDDEN,
    );
  }
};

