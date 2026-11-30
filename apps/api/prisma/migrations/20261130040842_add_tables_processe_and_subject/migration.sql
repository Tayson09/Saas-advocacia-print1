/*
  Warnings:

  - Changed the type of `type` on the `documents` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `role` on the `users` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('ADMIN', 'LAWYER', 'SECRETARY');

-- CreateEnum
CREATE TYPE "document_type" AS ENUM ('CONTRACT', 'POWER_OF_ATTORNEY', 'IDENTITY_DOCUMENT', 'PROOF_OF_ADDRESS', 'PROOF_OF_INCOME', 'EVIDENCE', 'PETITION', 'LEGAL_OPINION', 'COURT_DECISION', 'OTHER');

-- CreateEnum
CREATE TYPE "process_status" AS ENUM ('ACTIVE', 'SUSPENDED', 'ARCHIVED', 'CLOSED_SUCCESS', 'CLOSED_LOSS');

-- AlterTable
ALTER TABLE "documents" DROP COLUMN "type",
ADD COLUMN     "type" "document_type" NOT NULL;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "role",
ADD COLUMN     "role" "user_role" NOT NULL;

-- DropEnum
DROP TYPE "DocumentType";

-- DropEnum
DROP TYPE "UserRole";

-- CreateTable
CREATE TABLE "processes" (
    "id" UUID NOT NULL,
    "cnj" TEXT NOT NULL,
    "status" "process_status" NOT NULL,
    "class" TEXT,
    "court" TEXT,
    "district" TEXT,
    "client_id" UUID NOT NULL,
    "responsible_lawyer_id" UUID NOT NULL,
    "office_id" UUID NOT NULL,
    "created_by_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "processes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "office_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "process_subjects" (
    "process_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,

    CONSTRAINT "process_subjects_pkey" PRIMARY KEY ("process_id","subject_id")
);

-- CreateIndex
CREATE INDEX "processes_client_id_idx" ON "processes"("client_id");

-- CreateIndex
CREATE INDEX "processes_responsible_lawyer_id_idx" ON "processes"("responsible_lawyer_id");

-- CreateIndex
CREATE INDEX "processes_office_id_idx" ON "processes"("office_id");

-- CreateIndex
CREATE UNIQUE INDEX "processes_office_id_cnj_key" ON "processes"("office_id", "cnj");

-- CreateIndex
CREATE INDEX "subjects_office_id_idx" ON "subjects"("office_id");

-- CreateIndex
CREATE UNIQUE INDEX "subjects_office_id_name_key" ON "subjects"("office_id", "name");

-- AddForeignKey
ALTER TABLE "processes" ADD CONSTRAINT "processes_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "processes" ADD CONSTRAINT "processes_responsible_lawyer_id_fkey" FOREIGN KEY ("responsible_lawyer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "processes" ADD CONSTRAINT "processes_office_id_fkey" FOREIGN KEY ("office_id") REFERENCES "offices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "processes" ADD CONSTRAINT "processes_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_office_id_fkey" FOREIGN KEY ("office_id") REFERENCES "offices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_subjects" ADD CONSTRAINT "process_subjects_process_id_fkey" FOREIGN KEY ("process_id") REFERENCES "processes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "process_subjects" ADD CONSTRAINT "process_subjects_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
