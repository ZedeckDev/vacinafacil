import { Router } from "express";
import { VacinaController } from "../controllers/VacinaController";
import { VacinaRepository } from "../repositories/VacinaRepository";

const controller = new VacinaController(new VacinaRepository());

export const vacinaRoutes = Router();
vacinaRoutes.get("/", controller.listar);
vacinaRoutes.post("/", controller.criar);
vacinaRoutes.put("/:id", controller.atualizar);
vacinaRoutes.delete("/:id", controller.excluir);
