import { Pool } from "pg";
import { config } from "../config";

// Pool de conexões reaproveitado por toda a aplicação
export const pool = new Pool(config.db);

// Evita que o servidor caia se o PostgreSQL for reiniciado
pool.on("error", (erro) => console.error("Erro no PostgreSQL:", erro.message));
