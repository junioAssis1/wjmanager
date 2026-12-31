import * as osService from "../services/ordemServicoService.js";

export async function criarOrdemServico(req, res) {
    try {
        const { numero, clienteId, equipamentoId, problema } = req.body;

        const numeroNumero = Number(numero);
        if (!Number.isInteger(numeroNumero) || numeroNumero <= 0) {
            return res.status(400).json({ mensagem: "Número da ordem de serviço inválido" });
        }

        if (typeof clienteId !== "number" || !Number.isInteger(clienteId) || clienteId <= 0) {
            return res.status(400).json({ mensagem: "Cliente inválido" });
        }

        if (typeof equipamentoId !== "number" || !Number.isInteger(equipamentoId) || equipamentoId <= 0) {
            return res.status(400).json({ mensagem: "Equipamento inválido" });
        }

        if (!problema || !problema.trim()) {
            return res.status(400).json({ mensagem: "O problema é obrigatório" });
        }

        const ordemServico = await osService.cadastrarOrdemServico({
            numero: numeroNumero,
            clienteId,
            equipamentoId,
            problema
        });

        return res.status(201).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao cadastrar ordem de serviço" });
    }
}

export async function listarOrdensServico(req, res) {
    try {
        const ordensServico = await osService.listarOrdensServico();
        return res.status(200).json(ordensServico);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao buscar ordens de serviço" });
    }
}

export async function buscarOrdemServico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const ordemServico = await osService.obterOrdemServico(id);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao buscar ordem de serviço" });
    }
}

export async function atualizarOrdemServico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const { clienteId, equipamentoId, problema, diagnostico, servico } = req.body;

        if (typeof clienteId !== "number" || !Number.isInteger(clienteId) || clienteId <= 0) {
            return res.status(400).json({ mensagem: "Cliente inválido" });
        }

        if (typeof equipamentoId !== "number" || !Number.isInteger(equipamentoId) || equipamentoId <= 0) {
            return res.status(400).json({ mensagem: "Equipamento inválido" });
        }

        if (!problema || !problema.trim()) {
            return res.status(400).json({ mensagem: "O problema é obrigatório" });
        }

        const ordemServico = await osService.editarOrdemServico(id, {
            clienteId,
            equipamentoId,
            problema,
            diagnostico,
            servico
        });

        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao atualizar ordem de serviço" });
    }
}

export async function deletarOrdemServico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const ordemServico = await osService.desativarOrdemServico(id);
        return res.status(200).json({
            mensagem: "Ordem de serviço excluída com sucesso",
            ordemServico
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao excluir ordem de serviço" });
    }
}

export async function registrarDiagnostico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const { diagnostico } = req.body;
        if (!diagnostico || !diagnostico.trim()) {
            return res.status(400).json({ mensagem: "O diagnóstico é obrigatório" });
        }

        const ordemServicoAtualizada = await osService.atualizarDiagnostico(id, diagnostico);
        return res.status(200).json(ordemServicoAtualizada);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao registrar diagnóstico" });
    }
}

export async function registrarServico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const { servico } = req.body;
        if (!servico || !servico.trim()) {
            return res.status(400).json({ mensagem: "O serviço é obrigatório" });
        }

        const ordemServico = await osService.atualizarServico(id, servico);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao registrar serviço" });
    }
}

export async function alterarStatus(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const { status } = req.body;
        const statusPermitidos = [
            "ABERTA",
            "EM_ANALISE",
            "AGUARDANDO_APROVACAO",
            "APROVADA",
            "EM_MANUTENCAO",
            "CONCLUIDA",
            "ENTREGUE",
            "CANCELADA"
        ];

        if (!statusPermitidos.includes(status)) {
            return res.status(400).json({ mensagem: "Status inválido" });
        }

        const ordemServico = await osService.mudarStatus(id, status, req.usuario.id);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao alterar status da ordem de serviço" });
    }
}

export async function informarValor(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const { valorMaoObra } = req.body;
        if (
            valorMaoObra === undefined ||
            valorMaoObra === null ||
            (typeof valorMaoObra === "string" && valorMaoObra.trim() === "")
        ) {
            return res.status(400).json({ mensagem: "O valor da mão de obra é obrigatório" });
        }

        if (typeof valorMaoObra !== "number" || !Number.isFinite(valorMaoObra) || valorMaoObra < 0) {
            return res.status(400).json({ mensagem: "Valor da mão de obra inválido" });
        }

        const ordemServico = await osService.definirValores(id, valorMaoObra);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao informar valores da ordem de serviço" });
    }
}

export async function cancelarOrdemServico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const ordemServico = await osService.cancelar(id, req.usuario.id);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao cancelar ordem de serviço" });
    }
}

export async function finalizarOrdemServico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const ordemServico = await osService.finalizar(id, req.usuario.id);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao finalizar ordem de serviço" });
    }
}

export async function consultarHistorico(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const historico = await osService.obterHistorico(id);
        return res.status(200).json(historico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao consultar histórico da ordem de serviço" });
    }
}

export async function consultarValorOS(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const ordemServico = await osService.obterValores(id);
        return res.status(200).json(ordemServico);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao consultar valor da ordem de serviço" });
    }
}

export async function consultarComprovanteOS(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da ordem de serviço inválido" });
        }

        const comprovante = await osService.obterComprovanteOS(id);
        return res.status(200).json(comprovante);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao gerar comprovante da ordem de serviço" });
    }
}
