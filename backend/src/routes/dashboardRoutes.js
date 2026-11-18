import express from "express";
import { visualizarDashboard,
         consultarInformacoesDashboard } from "../controllers/dashboardController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.use(verificarToken);

router.get("/", visualizarDashboard);
router.get("/informacoes", consultarInformacoesDashboard);

export default router;