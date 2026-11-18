import { Router } from "express";
import {
    criarCliente,
    listarClientes,
    buscarCliente,
    atualizarCliente,
    deletarCliente
} from "../controllers/clienteController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

// Todas as rotas de clientes passam pela "catraca" do token
router.use(verificarToken);

router.post("/", criarCliente);
router.get("/", listarClientes);
router.get("/:id", buscarCliente);
router.put("/:id", atualizarCliente);
router.delete("/:id", deletarCliente);

export default router;