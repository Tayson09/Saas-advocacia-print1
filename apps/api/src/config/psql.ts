import { env } from "./env.js";
import { spawnSync } from "node:child_process";

const databaseUrl = env.DATABASE_URL;

const url = new URL(databaseUrl);
const user = url.username;
const dbName = url.pathname.replace("/", "");
const containerName = process.env.POSTGRES_CONTAINER_NAME || "infrastructure-postgres-1";

// Executa o docker exec conectando o teclado ao terminal interativo (stdio: "inherit")
spawnSync("docker", ["exec", "-it", containerName, "psql", "-U", user, "-d", dbName], {
  stdio: "inherit",
});