import * as equipamentoService from "../services/equipamentoService.js";

export async function criarEquipamento(req, res) {
    try {
        const {
            clienteId,
            tipo,
            marca,
            modelo,
            numeroSerie,
            descricao
        } = req.body;

        if (
            typeof clienteId !== "number" ||
            !Number.isInteger(clienteId) ||
            clienteId <= 0
        ) {
            return res.status(400).json({
                mensagem: "Cliente inválido"
            });
        }

        if (
            typeof tipo !== "string" ||
            !tipo.trim() ||
            typeof marca !== "string" ||
            !marca.trim() ||
            typeof modelo !== "string" ||
            !modelo.trim()
        ) {
            return res.status(400).json({
                mensagem: "Tipo, marca e modelo são obrigatórios"
            });
        }

        const equipamento = await equipamentoService.cadastrarEquipamento({
            clienteId,
            tipo,
            marca,
            modelo,
            numeroSerie,
            descricao
        });

        return res.status(201).json(equipamento);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao cadastrar equipamento"
        });
    }
}

export async function listarEquipamentos(req, res) {
    try {
        const equipamentos = await equipamentoService.listarEquipamentosAtivos();
        return res.status(200).json(equipamentos);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao buscar equipamentos"
        });
    }
}

export async function buscarEquipamento(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do equipamento inválido"
            });
        }

        const equipamento = await equipamentoService.buscarEquipamentoAtivoPorId(id);
        return res.status(200).json(equipamento);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao buscar equipamento"
        });
    }
}

export async function atualizarEquipamento(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do equipamento inválido"
            });
        }

        const {
            clienteId,
            tipo,
            marca,
            modelo,
            numeroSerie,
            descricao
        } = req.body;

        if (
            typeof clienteId !== "number" ||
            !Number.isInteger(clienteId) ||
            clienteId <= 0
        ) {
            return res.status(400).json({
                mensagem: "Cliente inválido"
            });
        }

        if (
            typeof tipo !== "string" ||
            !tipo.trim() ||
            typeof marca !== "string" ||
            !marca.trim() ||
            typeof modelo !== "string" ||
            !modelo.trim()
        ) {
            return res.status(400).json({
                mensagem: "Tipo, marca e modelo são obrigatórios"
            });
        }

        const equipamento = await equipamentoService.atualizarEquipamento(id, {
            clienteId,
            tipo,
            marca,
            modelo,
            numeroSerie,
            descricao
        });

        return res.status(200).json(equipamento);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao atualizar equipamento"
        });
    }
}

export async function deletarEquipamento(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do equipamento inválido"
            });
        }

        await equipamentoService.desativarEquipamento(id);
        return res.status(200).json({
            mensagem: "Equipamento desativado com sucesso"
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                mensagem: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            mensagem: "Erro ao desativar equipamento"
        });
    }
}
