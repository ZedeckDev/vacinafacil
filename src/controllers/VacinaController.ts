import { Request, Response } from "express";
import { RegistroVacinacao } from "../models/RegistroVacinacao";
import { VacinaRepository } from "../repositories/VacinaRepository";

const NAO_ENCONTRADO = { erros: ["Registro não encontrado."] };

/** Recebe a requisição HTTP, chama o modelo e o repositório e devolve a resposta. */
export class VacinaController {
  constructor(private readonly repositorio: VacinaRepository) {}

  listar = async (req: Request, res: Response) => {
    const busca = typeof req.query.busca === "string" ? req.query.busca.normalize("NFC").trim() : "";
    res.json(await this.repositorio.listar(busca));
  };

  criar = async (req: Request, res: Response) => {
    const registro = RegistroVacinacao.criar(req.body);
    res.status(201).json(await this.repositorio.criar(registro));
  };

  atualizar = async (req: Request, res: Response) => {
    const id = this.lerId(req);
    if (id === null) return void res.status(400).json({ erros: ["ID inválido."] });

    const atualizado = await this.repositorio.atualizar(id, RegistroVacinacao.criar(req.body));
    if (!atualizado) return void res.status(404).json(NAO_ENCONTRADO);
    res.json(atualizado);
  };

  excluir = async (req: Request, res: Response) => {
    const id = this.lerId(req);
    if (id === null) return void res.status(400).json({ erros: ["ID inválido."] });

    if (!(await this.repositorio.excluir(id))) return void res.status(404).json(NAO_ENCONTRADO);
    res.status(204).end();
  };

  private lerId(req: Request): number | null {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
  }
}
