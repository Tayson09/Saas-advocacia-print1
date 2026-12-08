ALTER TABLE "deadline"
ADD CONSTRAINT "deadline_status_completed_at_check"
CHECK (
  ( "status" = 'COMPLETED' AND "completed_at" IS NOT NULL )
  OR
  (  "status" IN ('PENDING', 'CANCELLED') AND "completed_at" IS NULL )
)