CREATE UNIQUE INDEX "subjects_office_id_lower_name_key"
ON "subjects" ("office_id", LOWER("name"));