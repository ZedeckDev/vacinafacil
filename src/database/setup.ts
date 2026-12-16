import { readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { config } from "../config";

// Cria o banco (se não existir) e executa o schema.sql
async function prepararBanco(): Promise<void> {
  const admin = new Client({ ...config.db, database: "postgres" });
  await admin.connect();
  const existe = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [config.db.database]);
  if (existe.rowCount === 0) {
    // Nomes de banco não aceitam $1, por isso o identificador é escapado
    await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(config.db.database)} ENCODING 'UTF8' TEMPLATE template0`);
    console.log(`Banco "${config.db.database}" criado.`);
  }
  await admin.end();

  const banco = new Client(config.db);
  await banco.connect();
  await banco.query(readFileSync(path.resolve(__dirname, "../../../schema.sql"), "utf8"));
  await banco.end();
  console.log("Tabela registros_vacinacao pronta.");
}

prepararBanco().catch((erro) => {
  console.error("Não foi possível preparar o banco:", erro.message || erro.code);
  process.exit(1);
});
