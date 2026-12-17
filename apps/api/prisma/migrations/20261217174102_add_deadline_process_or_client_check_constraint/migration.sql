ALTER TABLE "deadline"
ADD CONSTRAINT "deadline_process_or_client_check"
CHECK (
  NOT (
    "process_id" IS NOT NULL
    AND 
    "client_id" IS NOT NULL
  )
);