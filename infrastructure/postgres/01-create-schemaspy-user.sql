\getenv database_name POSTGRES_DB
\getenv schemaspy_user SCHEMASPY_USER
\getenv schemaspy_password SCHEMASPY_PASSWORD
\getenv user_migration POSTGRES_USER

CREATE ROLE :"schemaspy_user"
WITH LOGIN PASSWORD :'schemaspy_password';

GRANT CONNECT ON DATABASE :"database_name"
TO :"schemaspy_user";

GRANT USAGE ON SCHEMA public 
TO :"schemaspy_user";

GRANT SELECT ON ALL TABLES 
IN SCHEMA public
TO :"schemaspy_user";

ALTER DEFAULT PRIVILEGES FOR ROLE :"user_migration"
IN SCHEMA public
GRANT SELECT ON TABLES
TO :"schemaspy_user";
