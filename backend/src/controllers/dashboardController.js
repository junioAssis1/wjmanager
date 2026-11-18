import * as dashboardService from "../services/dashboardService.js";

export async function visualizarDashboard(req, res) {
    try {
        const dados = await dashboardService.obterResumoDashboard();
        return res.status(200).json(dados);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao carregar dashboard"
        });
    }
}

export async function consultarInformacoesDashboard(req, res) {
    try {
        const dados = await dashboardService.obterInformacoesDetalhadas();
        return res.status(200).json(dados);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao consultar informações do dashboard"
        });
    }
}
