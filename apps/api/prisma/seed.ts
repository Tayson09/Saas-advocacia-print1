import argon2 from "argon2";
import { defaultDb } from "../src/lib/db.js";

const PASSWORD = "Verum@123456";

const officeConfigs = [
  {
    slug: "alfa",
    name: "Escritório Alfa de Advocacia",
    tradeName: "Alfa Advocacia",
    cnpj: "11111111000191",
    tribunal: "06",
  },
  {
    slug: "beta",
    name: "Escritório Beta de Advocacia",
    tradeName: "Beta Advocacia",
    cnpj: "22222222000172",
    tribunal: "07",
  },
] as const;

const subjectNames = [
  "Direito Civil",
  "Direito Penal",
  "Direito Trabalhista",
  "Direito Empresarial",
  "Direito Tributário",
  "Direito Constitucional",
  "Direito Administrativo",
  "Direito do Consumidor",
  "Direito Previdenciário",
  "Direito de Família",
];

const processStatuses = ["ACTIVE", "SUSPENDED", "ARCHIVED"] as const;

async function main() {
  const passwordHash = await argon2.hash(PASSWORD);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  await defaultDb.$transaction(
    async (tx) => {
      for (const [officeIndex, officeConfig] of officeConfigs.entries()) {
        // 1. Escritório
        const office = await tx.office.upsert({
          where: {
            cnpj: officeConfig.cnpj,
          },
          create: {
            cnpj: officeConfig.cnpj,
            name: officeConfig.name,
            tradeName: officeConfig.tradeName,
          },
          update: {
            name: officeConfig.name,
            tradeName: officeConfig.tradeName,
          },
        });

        // 2. Administrador
        const admin = await tx.user.upsert({
          where: {
            email: `admin@${officeConfig.slug}.verum.test`,
          },
          create: {
            officeId: office.id,
            name: `Administrador ${officeConfig.slug.toUpperCase()}`,
            email: `admin@${officeConfig.slug}.verum.test`,
            passwordHash,
            role: "ADMIN",
            isActive: true,
            passwordSetupCompletedAt: new Date(),
          },
          update: {
            officeId: office.id,
            name: `Administrador ${officeConfig.slug.toUpperCase()}`,
            passwordHash,
            role: "ADMIN",
            isActive: true,
            passwordSetupCompletedAt: new Date(),
          },
        });

        // 3. Advogados
        const lawyers = [];

        for (let i = 0; i < 3; i++) {
          const lawyer = await tx.user.upsert({
            where: {
              email: `advogado${i + 1}@${officeConfig.slug}.verum.test`,
            },
            create: {
              officeId: office.id,
              name: `Advogado ${i + 1} - ${officeConfig.slug.toUpperCase()}`,
              email: `advogado${i + 1}@${officeConfig.slug}.verum.test`,
              passwordHash,
              role: "LAWYER",
              isActive: true,
              passwordSetupCompletedAt: new Date(),
            },
            update: {
              officeId: office.id,
              name: `Advogado ${i + 1} - ${officeConfig.slug.toUpperCase()}`,
              passwordHash,
              role: "LAWYER",
              isActive: true,
              passwordSetupCompletedAt: new Date(),
            },
          });

          lawyers.push(lawyer);
        }

        // 4. Secretários
        const secretaries = [];

        for (let i = 0; i < 3; i++) {
          const secretary = await tx.user.upsert({
            where: {
              email: `secretario${i + 1}@${officeConfig.slug}.verum.test`,
            },
            create: {
              officeId: office.id,
              name: `Secretário ${i + 1} - ${officeConfig.slug.toUpperCase()}`,
              email: `secretario${i + 1}@${officeConfig.slug}.verum.test`,
              passwordHash,
              role: "SECRETARY",
              isActive: true,
              passwordSetupCompletedAt: new Date(),
            },
            update: {
              officeId: office.id,
              name: `Secretário ${i + 1} - ${officeConfig.slug.toUpperCase()}`,
              passwordHash,
              role: "SECRETARY",
              isActive: true,
              passwordSetupCompletedAt: new Date(),
            },
          });

          secretaries.push(secretary);
        }

        // 5. Vínculos entre advogados e secretários
        // Cada secretário fica vinculado a um advogado.
        for (let i = 0; i < 3; i++) {
          const existingLink = await tx.lawyerSecretaryLink.findFirst({
            where: {
              lawyerId: lawyers[i].id,
              secretaryId: secretaries[i].id,
            },
          });

          if (!existingLink) {
            await tx.lawyerSecretaryLink.create({
              data: {
                lawyerId: lawyers[i].id,
                secretaryId: secretaries[i].id,
                startDate: today,
                endDate: null,
                canceledAt: null,
              },
            });
          }
        }

        // 6. Clientes
        const clients = [];

        for (let i = 0; i < 3; i++) {
          const document = `${officeIndex + 1}${String(i + 1).padStart(10, "0")}`;

          const client = await tx.client.upsert({
            where: {
              officeId_document: {
                officeId: office.id,
                document,
              },
            },
            create: {
              officeId: office.id,
              type: "INDIVIDUAL",
              name: `Cliente ${i + 1} - ${officeConfig.slug.toUpperCase()}`,
              document,
              email: `cliente${i + 1}@${officeConfig.slug}.verum.test`,
              phone: `8899000000${officeIndex}${i}`,
              createdById: admin.id,
              responsibleLawyerId: lawyers[i].id,
            },
            update: {
              name: `Cliente ${i + 1} - ${officeConfig.slug.toUpperCase()}`,
              createdById: admin.id,
              responsibleLawyerId: lawyers[i].id,
            },
          });

          clients.push(client);
        }

        // 7. Assuntos
        const subjects = await Promise.all(
          subjectNames.map((name) =>
            tx.subject.upsert({
              where: {
                officeId_name: {
                  officeId: office.id,
                  name,
                },
              },
              create: {
                officeId: office.id,
                name,
              },
              update: {},
            }),
          ),
        );

        // 8. Processos
        for (let clientIndex = 0; clientIndex < clients.length; clientIndex++) {
          const client = clients[clientIndex];

          // Cada cliente terá três processos.
          for (let processIndex = 0; processIndex < 3; processIndex++) {
            const sequence =
              officeIndex * 100 + clientIndex * 3 + processIndex + 1;

            const sequence7 = String(sequence).padStart(7, "0");
            const origin = String(sequence).padStart(4, "0");

            // CNJ armazenado sem pontuação, com 20 dígitos.
            const cnj = `${sequence7}0020268${officeConfig.tribunal}${origin}`;

            const process = await tx.process.upsert({
              where: {
                officeId_cnj: {
                  officeId: office.id,
                  cnj,
                },
              },
              create: {
                cnj,
                status: processStatuses[processIndex],
                class: "Procedimento Comum Cível",
                court: `${processIndex + 1}ª Vara Cível`,
                district: officeIndex === 0 ? "Cedro" : "Juazeiro do Norte",
                officeId: office.id,
                clientId: client.id,
                responsibleLawyerId: client.responsibleLawyerId,
                createdById: admin.id,
              },
              update: {
                status: processStatuses[processIndex],
                clientId: client.id,
                responsibleLawyerId: client.responsibleLawyerId,
                createdById: admin.id,
              },
            });

            // 9. Associação de cinco assuntos ao processo.
            // Primeiro removemos as associações antigas para que
            // uma nova execução do seed não acumule associações.
            await tx.processSubject.deleteMany({
              where: {
                processId: process.id,
              },
            });

            const selectedSubjects = Array.from(
              { length: 5 },
              (_, index) =>
                subjects[(clientIndex * 3 + processIndex * 2 + index) % 10],
            );

            await tx.processSubject.createMany({
              data: selectedSubjects.map((subject) => ({
                processId: process.id,
                subjectId: subject.id,
              })),
            });
          }
        }
      }
    },
    {
      timeout: 30000,
    },
  );

  console.log("Seed executado com sucesso!");
  console.log("Senha de desenvolvimento:", PASSWORD);
}

main()
  .catch((error) => {
    console.error("Erro ao executar o seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await defaultDb.$disconnect();
  });
