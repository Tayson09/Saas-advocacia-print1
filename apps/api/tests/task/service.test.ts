import { TaskService } from "../../src/modules/task/task.service.js";
import { UserRole } from "../../src/generated/prisma/enums.js";

const mocks = vi.hoisted(() => ({
  findActiveUserById: vi.fn(),
  hasActiveLink: vi.fn(),
  findDeadlineById: vi.fn(),
  findProcessById: vi.fn(),
  findClientById: vi.fn(),
  createTask: vi.fn(),
}));

vi.mock("../../src/modules/user/user.repositories.js", () => ({
  userRepository: { findActiveById: mocks.findActiveUserById },
}));

vi.mock(
  "../../src/modules/lawyer-secretary-links/lawyer-secretary-links.repository.js",
  () => ({
    linkRepository: { hasActiveLink: mocks.hasActiveLink },
  }),
);

vi.mock("../../src/modules/deadline/deadline.repository.js", () => ({
  DeadlineRepository: { findById: mocks.findDeadlineById },
}));

vi.mock("../../src/modules/process/process.repository.js", () => ({
  ProcessRepository: { findById: mocks.findProcessById },
}));

vi.mock("../../src/modules/clients/client.repository.js", () => ({
  ClientRepository: { findById: mocks.findClientById },
}));

vi.mock("../../src/modules/task/task.repository.js", () => ({
  taskRepository: { create: mocks.createTask },
}));

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(0, 0, 0, 0);

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
yesterday.setHours(0, 0, 0, 0);

const baseInput = {
  title: "Preparar contestação",
  priority: "HIGH" as const,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.createTask.mockResolvedValue({ id: "task-1" });
});

describe("TaskService", () => {
  describe("create", () => {
    it("lança BAD_REQUEST quando data de vencimento é anterior à data atual", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });

      await expect(
        TaskService.create(
          { ...baseInput, dueDate: yesterday },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("lança BAD_REQUEST quando tarefa tem cliente e processo simultaneamente (RN12)", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });

      await expect(
        TaskService.create(
          { ...baseInput, clientId: "client-1", processId: "process-1" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("usa o criador como responsável quando assignedToId não é informado (RN08)", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });

      await TaskService.create(baseInput, "lawyer-1", "office-1", UserRole.LAWYER);

      expect(mocks.createTask).toHaveBeenCalledWith(
        expect.objectContaining({ assignedToId: "lawyer-1" }),
      );
    });

    it("lança BAD_REQUEST quando responsável informado não existe", async () => {
      mocks.findActiveUserById.mockResolvedValue(null);

      await expect(
        TaskService.create(
          { ...baseInput, assignedToId: "ghost-user" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("ADMIN pode atribuir tarefa a qualquer usuário do escritório", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });

      await TaskService.create(
        { ...baseInput, assignedToId: "lawyer-1" },
        "admin-1",
        "office-1",
        UserRole.ADMIN,
      );

      expect(mocks.createTask).toHaveBeenCalled();
    });

    it("LAWYER pode atribuir tarefa a secretária com vínculo ativo", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "secretary-1",
        role: UserRole.SECRETARY,
      });
      mocks.hasActiveLink.mockResolvedValue(true);

      await TaskService.create(
        { ...baseInput, assignedToId: "secretary-1" },
        "lawyer-1",
        "office-1",
        UserRole.LAWYER,
      );

      expect(mocks.hasActiveLink).toHaveBeenCalledWith("secretary-1", "lawyer-1", expect.any(Date));
      expect(mocks.createTask).toHaveBeenCalled();
    });

    it("LAWYER não pode atribuir tarefa a secretária sem vínculo", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "secretary-1",
        role: UserRole.SECRETARY,
      });
      mocks.hasActiveLink.mockResolvedValue(false);

      await expect(
        TaskService.create(
          { ...baseInput, assignedToId: "secretary-1" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("SECRETARY pode atribuir tarefa a advogado com vínculo ativo", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });
      mocks.hasActiveLink.mockResolvedValue(true);

      await TaskService.create(
        { ...baseInput, assignedToId: "lawyer-1" },
        "secretary-1",
        "office-1",
        UserRole.SECRETARY,
      );

      expect(mocks.hasActiveLink).toHaveBeenCalledWith("secretary-1", "lawyer-1", expect.any(Date));
      expect(mocks.createTask).toHaveBeenCalled();
    });

    it("lança NOT_FOUND quando prazo vinculado não existe (RN09)", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });
      mocks.findDeadlineById.mockResolvedValue(null);

      await expect(
        TaskService.create(
          { ...baseInput, deadlineId: "dead-prazo" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 404, code: "DEADLINE_NOT_FOUND" });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("lança BAD_REQUEST quando prazo não pertence ao processo da tarefa", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });
      mocks.findDeadlineById.mockResolvedValue({
        id: "deadline-1",
        processId: "process-X",
        process: { responsibleLawyerId: "lawyer-1" },
      });

      await expect(
        TaskService.create(
          { ...baseInput, deadlineId: "deadline-1", processId: "process-1" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("lança NOT_FOUND quando processo vinculado não existe (RN10)", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });
      mocks.findProcessById.mockResolvedValue(null);

      await expect(
        TaskService.create(
          { ...baseInput, processId: "ghost-process" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 404, code: "PROCESS_NOT_FOUND" });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("LAWYER não pode vincular tarefa a processo de outro advogado (RN10)", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });
      mocks.findProcessById.mockResolvedValue({
        id: "process-1",
        responsibleLawyerId: "outro-lawyer",
      });

      await expect(
        TaskService.create(
          { ...baseInput, processId: "process-1" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("lança NOT_FOUND quando cliente vinculado não existe (RN11)", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });
      mocks.findClientById.mockResolvedValue(null);

      await expect(
        TaskService.create(
          { ...baseInput, clientId: "ghost-client" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 404, code: "CLIENT_NOT_FOUND" });

      expect(mocks.createTask).not.toHaveBeenCalled();
    });

    it("cria tarefa simples sem vínculos com sucesso", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });

      const result = await TaskService.create(
        baseInput,
        "lawyer-1",
        "office-1",
        UserRole.LAWYER,
      );

      expect(mocks.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Preparar contestação",
          officeId: "office-1",
          createdById: "lawyer-1",
          assignedToId: "lawyer-1",
        }),
      );
      expect(result).toMatchObject({ id: "task-1" });
    });

    it("cria tarefa com data de vencimento futura com sucesso", async () => {
      mocks.findActiveUserById.mockResolvedValue({
        id: "lawyer-1",
        role: UserRole.LAWYER,
      });

      await TaskService.create(
        { ...baseInput, dueDate: tomorrow },
        "lawyer-1",
        "office-1",
        UserRole.LAWYER,
      );

      expect(mocks.createTask).toHaveBeenCalled();
    });
  });
});
