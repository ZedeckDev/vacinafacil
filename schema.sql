-- VacinaFácil: criação da tabela única do sistema
CREATE TABLE IF NOT EXISTS registros_vacinacao (
    id SERIAL PRIMARY KEY,
    paciente_nome VARCHAR(120) NOT NULL,
    paciente_documento VARCHAR(20) NOT NULL,
    vacina_nome VARCHAR(80) NOT NULL,
    dose VARCHAR(20) NOT NULL,
    data_aplicacao DATE NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
