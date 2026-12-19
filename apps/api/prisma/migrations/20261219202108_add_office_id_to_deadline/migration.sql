/*
  Warnings:

  - Added the required column `office_id` to the `deadline` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "deadline" ADD COLUMN     "office_id" UUID NOT NULL;

-- AddForeignKey
ALTER TABLE "deadline" ADD CONSTRAINT "deadline_office_id_fkey" FOREIGN KEY ("office_id") REFERENCES "offices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
