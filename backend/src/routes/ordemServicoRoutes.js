import { Router } from "express";
import { criarOrdemServico,
    listarOrdensServico,
    buscarOrdemServico, 
    atualizarOrdemServico,
    deletarOrdemServico,
    registrarDiagnostico,
    registrarServico, 
    alterarStatus,
    informarValor,
    cancelarOrdemServico, 
    finalizarOrdemServico,
    consultarHistorico,
    consultarValorOS,
    consultarComprovanteOS} from "../controllers/ordemServicoController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(verificarToken);

router.post("/", criarOrdemServico);
router.get("/", listarOrdensServico);
router.get("/:id/valor", consultarValorOS);
router.get("/:id/comprovante", consultarComprovanteOS);
router.get("/:id",buscarOrdemServico);
router.put("/:id", atualizarOrdemServico);
router.delete("/:id", deletarOrdemServico);

router.patch("/:id/diagnostico", registrarDiagnostico);
router.patch("/:id/servico", registrarServico);
router.patch("/:id/status", alterarStatus);
router.patch("/:id/valor", informarValor);
router.patch("/:id/cancelar", cancelarOrdemServico);
router.patch("/:id/finalizar", finalizarOrdemServico);
router.get("/:id/historico", consultarHistorico);
export default router;