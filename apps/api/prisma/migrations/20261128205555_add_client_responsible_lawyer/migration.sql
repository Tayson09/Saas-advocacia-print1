/*
  Warnings:

  - Added the required column `created_by_id` to the `clients` table without a default value. This is not possible if the table is not empty.
  - Added the required column `responsible_lawyer_id` to the `clients` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "created_by_id" UUID NOT NULL,
ADD COLUMN     "responsible_lawyer_id" UUID NOT NULL;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_responsible_lawyer_id_fkey" FOREIGN KEY ("responsible_lawyer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
