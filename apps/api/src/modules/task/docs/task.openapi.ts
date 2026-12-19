
export const taskOpenApiSchemas = {
  CreateTask: {
    type: "object",
    required: ["title"],
    properties: {
      title: {
        type: "string",
        example: "Preparar contestação",
      },
      description: {
        type: "string",
        nullable: true,
        example: "Analisar documentos e elaborar a peça processual.",
      },
      priority: {
        type: "string",
        enum: ["LOW", "MEDIUM", "HIGH"],
        example: "MEDIUM",
      },
      dueDate: {
        type: "string",
        format: "date",
        nullable: true,
        example: "2026-12-20",
      },
      assignedToId: {
        type: "string",
        format: "uuid",
        description:
          "ID do usuário responsável. Se não informado, a tarefa será atribuída ao criador.",
        example: "b838ea95-e403-44a6-848f-c17d452928af",
      },
      deadlineId: {
        type: "string",
        format: "uuid",
        nullable: true,
        description: "ID do prazo associado à tarefa.",
        example: null,
      },
      processId: {
        type: "string",
        format: "uuid",
        nullable: true,
        description: "ID do processo associado à tarefa.",
        example: "39fe49ff-0c95-422c-a952-371a5c43111c",
      },
      clientId: {
        type: "string",
        format: "uuid",
        nullable: true,
        description: "ID do cliente associado à tarefa.",
        example: null,
      },
    },
  },

  TaskResponse: {
    type: "object",
    properties: {
      id: {
        type: "string",
        format: "uuid",
      },
      title: {
        type: "string",
        example: "Preparar contestação",
      },
      description: {
        type: "string",
        nullable: true,
      },
      status: {
        type: "string",
        enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELED"],
        example: "PENDING",
      },
      priority: {
        type: "string",
        enum: ["LOW", "MEDIUM", "HIGH"],
        example: "MEDIUM",
      },
      dueDate: {
        type: "string",
        format: "date",
        nullable: true,
      },
      completedAt: {
        type: "string",
        format: "date-time",
        nullable: true,
      },
      officeId: {
        type: "string",
        format: "uuid",
      },
      createdById: {
        type: "string",
        format: "uuid",
      },
      assignedToId: {
        type: "string",
        format: "uuid",
      },
      deadlineId: {
        type: "string",
        format: "uuid",
        nullable: true,
      },
      processId: {
        type: "string",
        format: "uuid",
        nullable: true,
      },
      clientId: {
        type: "string",
        format: "uuid",
        nullable: true,
      },
      createdAt: {
        type: "string",
        format: "date-time",
      },
      updatedAt: {
        type: "string",
        format: "date-time",
      },
    },
  },
  TasksResponse: {
    type: "object",
    properties: {
      results: {
        type: "integer",
        example: 2,
      },
      data: {
        type: "array",
        items: {
          $ref: "#/components/schemas/TaskResponse",
        },
      },
    },
  },
};


