import { DeadlineService } from "../../src/modules/deadline/deadline.service.js";
import { UserRole } from "../../src/generated/prisma/enums.js";

const mocks = vi.hoisted(() => ({
  findProcessById: vi.fn(),
  hasActiveLink: vi.fn(),
  findActiveLawyerIds: vi.fn(),
  findActiveUserById: vi.fn(),
  createDeadline: vi.fn(),
  findAllByOffice: vi.fn(),
  findAllByLawyer: vi.fn(),
  findAllByLawyerIds: vi.fn(),
}));

vi.mock("../../src/modules/process/process.repository.js", () => ({
  ProcessRepository: { findById: mocks.findProcessById },
}));

vi.mock(
  "../../src/modules/lawyer-secretary-links/lawyer-secretary-links.repository.js",
  () => ({
    linkRepository: {
      hasActiveLink: mocks.hasActiveLink,
      findActiveLawyerIds: mocks.findActiveLawyerIds,
    },
  }),
);

vi.mock("../../src/modules/user/user.repositories.js", () => ({
  userRepository: { findActiveById: mocks.findActiveUserById },
}));

vi.mock("../../src/modules/deadline/deadline.repository.js", () => ({
  DeadlineRepository: {
    create: mocks.createDeadline,
    findAllByOffice: mocks.findAllByOffice,
    findAllByLawyer: mocks.findAllByLawyer,
    findAllByLawyerIds: mocks.findAllByLawyerIds,
  },
}));

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(0, 0, 0, 0);

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
yesterday.setHours(0, 0, 0, 0);

const baseInput = {
  processId: "process-1",
  title: "Contestação",
  dueDate: tomorrow,
  type: "FATAL" as const,
};

const fakeProcess = {
  id: "process-1",
  responsibleLawyerId: "lawyer-1",
  officeId: "office-1",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("DeadlineService", () => {
  describe("create", () => {
    it("lança NOT_FOUND quando processo não existe", async () => {
      mocks.findProcessById.mockResolvedValue(null);

      await expect(
        DeadlineService.create(baseInput, "lawyer-1", "office-1", UserRole.LAWYER),
      ).rejects.toMatchObject({ statusCode: 404, code: "PROCESS_NOT_FOUND" });

      expect(mocks.createDeadline).not.toHaveBeenCalled();
    });

    it("ADMIN sempre tem acesso ao processo", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.createDeadline.mockResolvedValue({ id: "deadline-1" });

      await DeadlineService.create(baseInput, "any-admin", "office-1", UserRole.ADMIN);

      expect(mocks.createDeadline).toHaveBeenCalled();
    });

    it("LAWYER só tem acesso ao próprio processo", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);

      await expect(
        DeadlineService.create(baseInput, "outro-lawyer", "office-1", UserRole.LAWYER),
      ).rejects.toMatchObject({ statusCode: 403 });

      expect(mocks.createDeadline).not.toHaveBeenCalled();
    });

    it("LAWYER responsável cria prazo com sucesso", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.createDeadline.mockResolvedValue({ id: "deadline-1" });

      await DeadlineService.create(baseInput, "lawyer-1", "office-1", UserRole.LAWYER);

      expect(mocks.createDeadline).toHaveBeenCalled();
    });

    it("SECRETARY com vínculo ativo tem acesso", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.hasActiveLink.mockResolvedValue(true);
      mocks.createDeadline.mockResolvedValue({ id: "deadline-1" });

      await DeadlineService.create(baseInput, "secretary-1", "office-1", UserRole.SECRETARY);

      expect(mocks.hasActiveLink).toHaveBeenCalledWith("secretary-1", "lawyer-1", expect.any(Date));
      expect(mocks.createDeadline).toHaveBeenCalled();
    });

    it("SECRETARY sem vínculo ativo é rejeitada", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.hasActiveLink.mockResolvedValue(false);

      await expect(
        DeadlineService.create(baseInput, "secretary-1", "office-1", UserRole.SECRETARY),
      ).rejects.toMatchObject({ statusCode: 403 });

      expect(mocks.createDeadline).not.toHaveBeenCalled();
    });

    it("lança BAD_REQUEST quando data de vencimento é anterior à data atual", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);

      await expect(
        DeadlineService.create(
          { ...baseInput, dueDate: yesterday },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.createDeadline).not.toHaveBeenCalled();
    });

    it("lança BAD_REQUEST quando responsável não é encontrado", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.findActiveUserById.mockResolvedValue(null);

      await expect(
        DeadlineService.create(
          { ...baseInput, assignedToId: "ghost-user" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mocks.createDeadline).not.toHaveBeenCalled();
    });

    it("LAWYER não pode atribuir prazo a secretária sem vínculo", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.findActiveUserById.mockResolvedValue({
        id: "secretary-1",
        role: UserRole.SECRETARY,
      });
      mocks.hasActiveLink.mockResolvedValue(false);

      await expect(
        DeadlineService.create(
          { ...baseInput, assignedToId: "secretary-1" },
          "lawyer-1",
          "office-1",
          UserRole.LAWYER,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });

      expect(mocks.createDeadline).not.toHaveBeenCalled();
    });

    it("LAWYER pode atribuir prazo a secretária com vínculo ativo", async () => {
      mocks.findProcessById.mockResolvedValue(fakeProcess);
      mocks.findActiveUserById.mockResolvedValue({
        id: "secretary-1",
        role: UserRole.SECRETARY,
      });
      mocks.hasActiveLink.mockResolvedValue(true);
      mocks.createDeadline.mockResolvedValue({ id: "deadline-1" });

      await DeadlineService.create(
        { ...baseInput, assignedToId: "secretary-1" },
        "lawyer-1",
        "office-1",
        UserRole.LAWYER,
      );

      expect(mocks.createDeadline).toHaveBeenCalled();
    });
  });

  describe("listAccessible", () => {
    it("ADMIN lista todos os prazos do escritório", async () => {
      mocks.findAllByOffice.mockResolvedValue([]);

      await DeadlineService.listAccessible("office-1", "admin-1", UserRole.ADMIN);

      expect(mocks.findAllByOffice).toHaveBeenCalledWith("office-1");
    });

    it("LAWYER lista apenas seus próprios prazos", async () => {
      mocks.findAllByLawyer.mockResolvedValue([]);

      await DeadlineService.listAccessible("office-1", "lawyer-1", UserRole.LAWYER);

      expect(mocks.findAllByLawyer).toHaveBeenCalledWith("office-1", "lawyer-1");
    });

    it("SECRETARY lista prazos dos advogados vinculados", async () => {
      mocks.findActiveLawyerIds.mockResolvedValue(["lawyer-1", "lawyer-2"]);
      mocks.findAllByLawyerIds.mockResolvedValue([]);

      await DeadlineService.listAccessible("office-1", "secretary-1", UserRole.SECRETARY);

      expect(mocks.findActiveLawyerIds).toHaveBeenCalledWith("secretary-1", expect.any(Date));
      expect(mocks.findAllByLawyerIds).toHaveBeenCalledWith("office-1", ["lawyer-1", "lawyer-2"]);
    });
  });
});
