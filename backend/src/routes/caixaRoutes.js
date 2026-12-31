import { Router } from "express";
import {
    listarCaixa,
    criarMovimentacao,
    deletarMovimentacao
} from "../controllers/caixaController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(verificarToken);

router.get("/", listarCaixa);
router.post("/", criarMovimentacao);
router.delete("/:id", deletarMovimentacao);

export default router;
