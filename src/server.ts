import path from "node:path";
import express, { NextFunction, Request, Response } from "express";
import { config } from "./config";
import { ErroValidacao } from "./models/RegistroVacinacao";
import { vacinaRoutes } from "./routes/vacinaRoutes";

const app = express();

app.use(express.json());
app.use(express.static(path.resolve(__dirname, "../../frontend")));
app.use("/vacinas", vacinaRoutes);

// Tratamento central de erros
app.use((erro: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (erro instanceof ErroValidacao) return void res.status(400).json({ erros: erro.erros });
  if (erro.status && erro.status < 500) {
    return void res.status(erro.status).json({ erros: ["Requisição inválida."] });
  }
  console.error(erro);
  res.status(500).json({ erros: ["Erro no servidor. Verifique se o banco de dados está ligado."] });
});

app.listen(config.port, (erro?: Error) => {
  if (erro) {
    console.error(`Não foi possível iniciar na porta ${config.port}: ${erro.message}`);
    process.exit(1);
  }
  console.log(`VacinaFácil rodando em http://localhost:${config.port}`);
});
