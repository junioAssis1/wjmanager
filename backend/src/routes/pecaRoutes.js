import { Router } from "express";
import { criarPeca, 
         atualizarPeca,
         listarPecas,
         registrarEntrada,
         registrarSaida,
         utilizarPecaEmOS } from "../controllers/pecaController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(verificarToken);

router.post("/", criarPeca);
router.put("/:id", atualizarPeca);
router.get("/", listarPecas);
router.patch("/:id/entrada", registrarEntrada);
router.patch("/:id/saida", registrarSaida);
router.post("/utilizar-os", utilizarPecaEmOS);

export default router;