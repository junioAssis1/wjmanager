import * as pagamentoService from "../services/pagamentoService.js";

export async function registrarPagamento(req, res) {
    try {
        const {
            ordemServicoId,
            valor,
            metodo,
            status,
            dataPagamento
        } = req.body;

        if (
            ordemServicoId === undefined ||
            valor === undefined ||
            metodo === undefined
        ) {
            return res.status(400).json({
                mensagem: "Ordem de serviço, valor e método são obrigatórios"
            });
        }

        const ordemServicoIdNumero = Number(ordemServicoId);
        if (!Number.isInteger(ordemServicoIdNumero) || ordemServicoIdNumero <= 0) {
            return res.status(400).json({
                mensagem: "Ordem de serviço inválida"
            });
        }

        const metodosValidos = ["DINHEIRO", "PIX", "CARTAO", "OUTRO"];
        if (!metodosValidos.includes(metodo)) {
            return res.status(400).json({
                mensagem: "Método de pagamento inválido"
            });
        }

        const statusValidos = ["PENDENTE", "PAGO", "CANCELADO"];
        if (status !== undefined && !statusValidos.includes(status)) {
            return res.status(400).json({
                mensagem: "Status de pagamento inválido"
            });
        }

        if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) {
            return res.status(400).json({
                mensagem: "O valor do pagamento deve ser um número maior que zero"
            });
        }

        if (dataPagamento !== undefined && dataPagamento !== null) {
            const data = new Date(dataPagamento);
            if (Number.isNaN(data.getTime())) {
                return res.status(400).json({
                    mensagem: "Data de pagamento inválida"
                });
            }
        }

        const pagamento = await pagamentoService.cadastrarPagamento({
            ordemServicoId: ordemServicoIdNumero,
            valor,
            metodo,
            status,
            dataPagamento
        });

        return res.status(201).json(pagamento);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao registrar pagamento"
        });
    }
}

export async function consultarPagamentos(req, res) {
    try {
        const ordemServicoId = Number(req.params.ordemServicoId);
        if (!Number.isInteger(ordemServicoId) || ordemServicoId <= 0) {
            return res.status(400).json({
                mensagem: "Ordem de serviço inválida"
            });
        }

        const dadosPagamento = await pagamentoService.obterPagamentosPorOS(ordemServicoId);
        return res.status(200).json(dadosPagamento);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao consultar pagamentos"
        });
    }
}

export async function consultarFaturamento(req, res) {
    try {
        const faturamento = await pagamentoService.calcularFaturamentoGeral();
        return res.status(200).json(faturamento);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao consultar faturamento"
        });
    }
}

export async function listarPagamentos(req, res) {
    try {
        const pagamentos = await pagamentoService.listarTodosPagamentos();
        return res.status(200).json(pagamentos);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao listar pagamentos"
        });
    }
}

export async function deletarPagamento(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do pagamento inválido"
            });
        }

        await pagamentoService.excluirPagamento(id);
        return res.status(200).json({
            mensagem: "Pagamento excluído com sucesso"
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao excluir pagamento"
        });
    }
}
