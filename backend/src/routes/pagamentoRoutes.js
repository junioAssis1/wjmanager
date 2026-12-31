import express from "express";
import {
    registrarPagamento,
    listarPagamentos,
    consultarPagamentos,
    consultarFaturamento,
    deletarPagamento
} from "../controllers/pagamentoController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(verificarToken);

router.post("/", registrarPagamento);
router.get("/", listarPagamentos);
router.get("/faturamento", consultarFaturamento);
router.get("/:ordemServicoId", consultarPagamentos);
router.delete("/:id", deletarPagamento);

export default router;
