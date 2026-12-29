import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
    criarUsuario,
    listarUsuarios,
    buscarUsuario,
    atualizarUsuario,
    deletarUsuario,
    login
} from "../controllers/usuarioController.js";
import { verificarToken, permitirCadastroUsuario } from "../middlewares/authMiddleware.js";

const router = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: process.env.NODE_ENV === "production" ? 10 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        mensagem: "Muitas tentativas de login. Tente novamente em 15 minutos."
    }
});

const cadastroLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === "production" ? 10 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        mensagem: "Muitas tentativas de cadastro. Tente novamente mais tarde."
    }
});

router.post("/", cadastroLimiter, permitirCadastroUsuario, criarUsuario);
router.post("/login", loginLimiter, login);

router.get("/", verificarToken, listarUsuarios);
router.get("/:id", verificarToken, buscarUsuario);
router.put("/:id", verificarToken, atualizarUsuario);
router.delete("/:id", verificarToken, deletarUsuario);

export default router;
