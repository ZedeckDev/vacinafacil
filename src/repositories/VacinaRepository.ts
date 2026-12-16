import { pool } from "../database/connection";
import { RegistroVacinacao } from "../models/RegistroVacinacao";

// Os apelidos convertem as colunas do banco (snake_case) para o JSON (camelCase).
// to_char devolve a data como texto, evitando mudança de dia por causa de fuso horário.
const COLUNAS = `
  id,
  paciente_nome AS "pacienteNome",
  paciente_documento AS "pacienteDocumento",
  vacina_nome AS "vacinaNome",
  dose,
  to_char(data_aplicacao, 'YYYY-MM-DD') AS "dataAplicacao"
`;

/** Única camada do sistema que executa SQL. Todos os valores vão como parâmetros. */
export class VacinaRepository {
  async listar(busca = "") {
    // Escapa % e _ para que sejam pesquisados como texto comum
    const termo = `%${busca.replace(/[\\%_]/g, "\\$&")}%`;
    const { rows } = await pool.query(
      `SELECT ${COLUNAS} FROM registros_vacinacao
       WHERE paciente_nome ILIKE $1 OR vacina_nome ILIKE $1
       ORDER BY data_aplicacao DESC, criado_em DESC, id DESC`,
      [termo]
    );
    return rows;
  }

  async criar(r: RegistroVacinacao) {
    const { rows } = await pool.query(
      `INSERT INTO registros_vacinacao
         (paciente_nome, paciente_documento, vacina_nome, dose, data_aplicacao)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${COLUNAS}`,
      [r.pacienteNome, r.pacienteDocumento, r.vacinaNome, r.dose, r.dataAplicacao]
    );
    return rows[0];
  }

  async atualizar(id: number, r: RegistroVacinacao) {
    const { rows } = await pool.query(
      `UPDATE registros_vacinacao
          SET paciente_nome = $1, paciente_documento = $2, vacina_nome = $3,
              dose = $4, data_aplicacao = $5
        WHERE id = $6
       RETURNING ${COLUNAS}`,
      [r.pacienteNome, r.pacienteDocumento, r.vacinaNome, r.dose, r.dataAplicacao, id]
    );
    return rows[0] ?? null;
  }

  async excluir(id: number): Promise<boolean> {
    const resultado = await pool.query("DELETE FROM registros_vacinacao WHERE id = $1", [id]);
    return (resultado.rowCount ?? 0) > 0;
  }
}
