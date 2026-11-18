import { Router } from "express";

import {
    criarUsuario,
    listarUsuarios,
    buscarUsuario,
    atualizarUsuario,
    deletarUsuario,
    login
} from "../controllers/usuarioController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/", criarUsuario);
router.post("/login", login);

router.get("/", verificarToken, listarUsuarios);
router.get("/:id", verificarToken, buscarUsuario);
router.put("/:id", verificarToken, atualizarUsuario);
router.delete("/:id", verificarToken, deletarUsuario);
 

export default router;

