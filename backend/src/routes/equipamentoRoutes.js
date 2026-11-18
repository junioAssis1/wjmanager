import { Router } from "express";
import { criarEquipamento,  
        listarEquipamentos,
         buscarEquipamento,
         atualizarEquipamento, 
          deletarEquipamento
        } from "../controllers/equipamentoController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(verificarToken);

router.post("/", criarEquipamento);
router.get("/", listarEquipamentos);
router.get("/:id", buscarEquipamento);
router.put("/:id", atualizarEquipamento);
router.delete("/:id", deletarEquipamento);
export default router;