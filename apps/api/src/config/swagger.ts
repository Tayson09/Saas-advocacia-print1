import swaggerJSDoc from "swagger-jsdoc";
import { clientOpenApiSchemas } from "../modules/clients/docs/client.openapi.js";
import { deadlineOpenApiSchemas } from "../modules/deadline/docs/deadline.openapi.js";
import { taskOpenApiSchemas } from "../modules/task/docs/task.openapi.js";
import { userOpenApiSchemas } from "../modules/user/docs/user.openapi.js";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.3",

    info: {
      title: "VERUM API",
      version: "1.0.0",
      description: "Documentação da API do sistema VERUM",
    },

    servers: [
      {
        url: "http://localhost:3000/api",
        description: "Servidor de desenvolvimento",
      },
    ],

    components: {
      schemas: {
        ...clientOpenApiSchemas,
        ...deadlineOpenApiSchemas,
        ...taskOpenApiSchemas,
        ...userOpenApiSchemas,
      },
    },
  },

  apis: ["./src/modules/**/*.routes.ts"],
};

export const swaggerSpec = swaggerJSDoc(options);
