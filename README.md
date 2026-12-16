# VacinaFácil: Controle de Vacinação em Campanha

**Tecnologias:** Node.js, Express, TypeScript, PostgreSQL (driver `pg`, sem ORM), HTML, CSS e JavaScript.

## Pré-requisitos
- [Node.js](https://nodejs.org) 20 ou superior
- [PostgreSQL](https://www.postgresql.org/download/) instalado e ligado

## Como executar

1. Entre na pasta do back-end e instale as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Crie o arquivo `.env` a partir do exemplo:
   ```bash
   cp .env.example .env        # Linux/Mac
   copy .env.example .env      # Windows
   ```
   Abra o `.env` e coloque em `DB_PASSWORD` a senha do seu PostgreSQL.

| Variável | Significado | Padrão |
|---|---|---|
| `PORT` | Porta da aplicação | 3000 |
| `DB_HOST` | Endereço do PostgreSQL | localhost |
| `DB_PORT` | Porta do PostgreSQL | 5432 |
| `DB_USER` | Usuário do banco | postgres |
| `DB_PASSWORD` | Senha do usuário | (vazia) |
| `DB_NAME` | Nome do banco | vacinafacil |

3. Crie o banco e a tabela:
   ```bash
   npm run db:setup
   ```
   Alternativa manual, a partir da raiz do projeto:
   ```bash
   psql -U postgres -c "CREATE DATABASE vacinafacil;"
   psql -U postgres -d vacinafacil -f schema.sql
   ```
4. Inicie a aplicação:
   ```bash
   npm run dev
   ```
5. Abra **http://localhost:3000**. Não abra o `index.html` com duplo clique.

Para a versão compilada: `npm run build` e depois `npm start`.

## API

| Método | Rota | Ação | Respostas |
|---|---|---|---|
| GET | `/vacinas` | Lista, da aplicação mais recente para a mais antiga | 200 |
| GET | `/vacinas?busca=texto` | Filtra por paciente ou vacina | 200 |
| POST | `/vacinas` | Cadastra | 201, 400 |
| PUT | `/vacinas/:id` | Atualiza | 200, 400, 404 |
| DELETE | `/vacinas/:id` | Exclui | 204, 400, 404 |

Corpo do POST e do PUT:
```json
{
  "pacienteNome": "Maria da Silva",
  "pacienteDocumento": "123.456.789-00",
  "vacinaNome": "Gripe",
  "dose": "1ª dose",
  "dataAplicacao": "2026-12-10"
}
```

## Regras de negócio (classe `RegistroVacinacao`)
- Todos os campos são obrigatórios.
- A data deve existir no calendário e não pode ser futura.
- A dose deve ser `1ª dose`, `2ª dose` ou `Reforço`.
- O documento deve ter 11 dígitos (CPF) ou 15 (Cartão SUS). Os dígitos verificadores não são conferidos.

## Estrutura
```
schema.sql
backend/src/
  models/        classe RegistroVacinacao (POO e validações)
  repositories/  comandos SQL parametrizados
  controllers/   tratamento das requisições
  routes/        endpoints REST
  database/      conexão e criação do banco
  server.ts      inicialização e tratamento de erros
frontend/        index.html, style.css, app.js
```

## Roteiro da demonstração
1. Mostrar a lista vazia.
2. Cadastrar uma aplicação e ver o contador mudar.
3. Tentar cadastrar com a data de amanhã (bloqueado).
4. Buscar por nome do paciente e por vacina.
5. Editar um registro.
6. Excluir um registro, confirmando.
7. Desligar o servidor e digitar na busca para mostrar o estado de erro.

## Problemas comuns

| O que aparece | Causa | Como resolver |
|---|---|---|
| `password authentication failed` | Senha errada no `.env` | Corrija `DB_PASSWORD` |
| `client password must be a string` | `.env` não existe ou está sem senha | Crie `backend/.env` (passo 2) |
| `ECONNREFUSED ... 5432` | PostgreSQL desligado | Windows: abra "Serviços" e inicie o postgresql. Linux: `sudo service postgresql start` |
| `database "vacinafacil" does not exist` | Banco não criado | `npm run db:setup` |
| `relation "registros_vacinacao" does not exist` | Tabela não criada | `npm run db:setup` |
| `EADDRINUSE` | Porta 3000 ocupada | Feche o outro terminal ou mude `PORT` no `.env` |
| `npm` não é reconhecido | Node.js não instalado | Instale o Node.js e reabra o terminal |
| `a execução de scripts foi desabilitada` | Bloqueio do PowerShell | Use o "Prompt de Comando" (cmd) |
| `Could not read package.json` | Terminal na pasta errada | `cd backend` |
| `psql` não é reconhecido | `psql` fora do PATH | Use `npm run db:setup` |
| Tela sem estilo ou "Sem conexão" | `index.html` aberto direto, ou servidor parado | Rode `npm run dev` e abra http://localhost:3000 |
