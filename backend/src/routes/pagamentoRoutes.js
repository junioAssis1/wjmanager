import express from "express";
import { registrarPagamento,
         consultarPagamentos,
         consultarFaturamento } from "../controllers/pagamentoController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(verificarToken);

router.post("/", registrarPagamento);
router.get("/faturamento", consultarFaturamento);
router.get("/:ordemServicoId", consultarPagamentos);


export default router;