-- AlterTable
ALTER TABLE "deadline" ADD COLUMN     "client_id" UUID,
ALTER COLUMN "process_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "deadline" ADD CONSTRAINT "deadline_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;
