export const deadlineOpenApiSchemas = {
  CreateDeadline: {
    type: "object",
    required: ["title", "dueDate", "type"],
    properties: {
      title: {
        type: "string",
        example: "Entregar contestação",
      },
      description: {
        type: "string",
        nullable: true,
        example: "Preparar e protocolar a contestação do processo.",
      },
      processId: {
        type: "string",
        format: "uuid",
        nullable: true,
        example: "550e8400-e29b-41d4-a716-446655440000",
      },
      clientId: {
        type: "string",
        format: "uuid",
        nullable: true,
        example: "550e8400-e29b-41d4-a716-446655440002",
      },
      dueDate: {
        type: "string",
        format: "date",
        example: "2026-12-15",
      },
      type: {
        type: "string",
        enum: ["FATAL", "AUDIENCE", "DILIGENCE"],
        example: "FATAL",
      },
      observation: {
        type: "string",
        nullable: true,
        example: "Verificar documentos enviados pelo cliente.",
      },
      assignedToId: {
        type: "string",
        format: "uuid",
        nullable: true,
        example: "550e8400-e29b-41d4-a716-446655440001",
      },
    },
  },

  DeadlineResponse: {
    type: "object",
    properties: {
      id: {
        type: "string",
        format: "uuid",
      },
      title: {
        type: "string",
        example: "Entregar contestação",
      },
      description: {
        type: "string",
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
      officeId: {
        type: "string",
        format: "uuid",
      },
      dueDate: {
        type: "string",
        format: "date-time",
      },
      type: {
        type: "string",
        enum: ["FATAL", "AUDIENCE", "DILIGENCE"],
      },
      status: {
        type: "string",
        enum: ["PENDING", "COMPLETED", "CANCELLED"],
      },
      observation: {
        type: "string",
        nullable: true,
      },
      createdById: {
        type: "string",
        format: "uuid",
      },
      assignedToId: {
        type: "string",
        format: "uuid",
        nullable: true,
      },
      completedAt: {
        type: "string",
        format: "date-time",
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

  AccessibleDeadlinesResponse: {
    type: "object",
    properties: {
      status: {
        type: "string",
        example: "success",
      },
      results: {
        type: "integer",
        example: 2,
      },
      data: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            title: {
              type: "string",
              example: "Entregar contestação",
            },
            description: {
              type: "string",
              nullable: true,
            },
            process: {
              type: "object",
              nullable: true,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                },
                cnj: {
                  type: "string",
                  example: "0000000-00.0000.0.00.0000",
                },
                responsibleLawyerId: {
                  type: "string",
                  format: "uuid",
                },
              },
            },
            client: {
              type: "object",
              nullable: true,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                },
                name: {
                  type: "string",
                  example: "João da Silva",
                },
              },
            },
            dueDate: {
              type: "string",
              format: "date-time",
            },
            type: {
              type: "string",
              enum: ["FATAL", "AUDIENCE", "DILIGENCE"],
            },
            status: {
              type: "string",
              enum: ["PENDING", "COMPLETED", "CANCELLED"],
            },
            observation: {
              type: "string",
              nullable: true,
            },
            assignedTo: {
              type: "object",
              nullable: true,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                },
                name: {
                  type: "string",
                },
                email: {
                  type: "string",
                  format: "email",
                },
                role: {
                  type: "string",
                  enum: ["ADMIN", "LAWYER", "SECRETARY"],
                },
              },
            },
          },
        },
      },
    },
  },
  DeadlinesByProcessResponse: {
    type: "object",
    properties: {
      results: {
        type: "integer",
        example: 2,
      },
      data: {
        type: "array",
        items: {
          $ref: "#/components/schemas/DeadlineResponse",
        },
      },
    },
  },
};
