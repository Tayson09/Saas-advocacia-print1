export const userOpenApiSchemas = {
  AvailableAssigneesResponse: {
    type: "object",
    properties: {
      users: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "9f37b6f9-0a5c-4d0a-9f44-4f35aced0dab",
            },
            name: {
              type: "string",
              example: "Advogado 1 - ALFA",
            },
            email: {
              type: "string",
              format: "email",
              example: "advogado1@alfa.verum.test",
            },
            role: {
              type: "string",
              enum: ["ADMIN", "LAWYER", "SECRETARY"],
              example: "LAWYER",
            },
          },
        },
      },
    },
    example: {
      users: [
        {
          id: "9f37b6f9-0a5c-4d0a-9f44-4f35aced0dab",
          name: "Advogado 1 - ALFA",
          email: "advogado1@alfa.verum.test",
          role: "LAWYER",
        },
        {
          id: "bca3007c-b4ef-4f06-9804-05d0a9094957",
          name: "Advogado 2 - ALFA",
          email: "advogado2@alfa.verum.test",
          role: "LAWYER",
        },
        {
          id: "a46b34cc-572a-4615-acb1-30d85e2ae01e",
          name: "Secretário 2 - ALFA",
          email: "secretario2@alfa.verum.test",
          role: "SECRETARY",
        },
      ],
    },
  },
};