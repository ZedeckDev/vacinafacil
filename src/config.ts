import path from "node:path";
import dotenv from "dotenv";

// Lê o arquivo backend/.env, independentemente da pasta em que o comando foi executado
dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

export const config = {
  port: Number(process.env.PORT ?? 3000),
  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "vacinafacil",
  },
};
