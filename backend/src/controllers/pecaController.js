import * as pecaService from "../services/pecaService.js";

export async function criarPeca(req, res) {
    try {
        const {
            codigo,
            nome,
            descricao,
            quantidade,
            estoqueMinimo,
            precoCusto,
            precoVenda
        } = req.body;

        if (!codigo || !codigo.trim()) {
            return res.status(400).json({ mensagem: "O código da peça é obrigatório" });
        }

        if (!nome || !nome.trim()) {
            return res.status(400).json({ mensagem: "O nome da peça é obrigatório" });
        }

        if (quantidade !== undefined && (typeof quantidade !== "number" || !Number.isInteger(quantidade) || quantidade < 0)) {
            return res.status(400).json({ mensagem: "A quantidade deve ser um número inteiro maior ou igual a zero" });
        }

        if (estoqueMinimo !== undefined && (typeof estoqueMinimo !== "number" || !Number.isInteger(estoqueMinimo) || estoqueMinimo < 0)) {
            return res.status(400).json({ mensagem: "O estoque mínimo deve ser um número inteiro maior ou igual a zero" });
        }

        if (typeof precoCusto !== "number" || !Number.isFinite(precoCusto) || precoCusto < 0) {
            return res.status(400).json({ mensagem: "O preço de custo é inválido" });
        }

        if (typeof precoVenda !== "number" || !Number.isFinite(precoVenda) || precoVenda < 0) {
            return res.status(400).json({ mensagem: "O preço de venda é inválido" });
        }

        const peca = await pecaService.cadastrarPeca({
            codigo,
            nome,
            descricao,
            quantidade,
            estoqueMinimo,
            precoCusto,
            precoVenda
        });

        return res.status(201).json(peca);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao cadastrar peça" });
    }
}

export async function atualizarPeca(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da peça inválido" });
        }

        const {
            codigo,
            nome,
            descricao,
            estoqueMinimo,
            precoCusto,
            precoVenda
        } = req.body;

        if (codigo !== undefined && !codigo.trim()) {
            return res.status(400).json({ mensagem: "O código da peça não pode ficar vazio" });
        }

        if (nome !== undefined && !nome.trim()) {
            return res.status(400).json({ mensagem: "O nome da peça não pode ficar vazio" });
        }

        if (estoqueMinimo !== undefined && (typeof estoqueMinimo !== "number" || !Number.isInteger(estoqueMinimo) || estoqueMinimo < 0)) {
            return res.status(400).json({ mensagem: "O estoque mínimo deve ser um número inteiro maior ou igual a zero" });
        }

        if (precoCusto !== undefined && (typeof precoCusto !== "number" || !Number.isFinite(precoCusto) || precoCusto < 0)) {
            return res.status(400).json({ mensagem: "O preço de custo é inválido" });
        }

        if (precoVenda !== undefined && (typeof precoVenda !== "number" || !Number.isFinite(precoVenda) || precoVenda < 0)) {
            return res.status(400).json({ mensagem: "O preço de venda é inválido" });
        }

        const peca = await pecaService.editarPeca(id, {
            codigo,
            nome,
            descricao,
            estoqueMinimo,
            precoCusto,
            precoVenda
        });

        return res.status(200).json(peca);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao atualizar peça" });
    }
}

export async function listarPecas(req, res) {
    try {
        const pecas = await pecaService.obterEstoque();
        return res.status(200).json(pecas);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao consultar estoque" });
    }
}

export async function registrarEntrada(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da peça inválido" });
        }

        const { quantidade } = req.body;
        if (quantidade === undefined) {
            return res.status(400).json({ mensagem: "A quantidade de entrada é obrigatória" });
        }

        if (typeof quantidade !== "number" || !Number.isInteger(quantidade) || quantidade <= 0) {
            return res.status(400).json({ mensagem: "A quantidade de entrada deve ser um número inteiro maior que zero" });
        }

        const peca = await pecaService.adicionarEstoque(id, quantidade);
        return res.status(200).json(peca);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao registrar entrada de estoque" });
    }
}

export async function registrarSaida(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da peça inválido" });
        }

        const { quantidade } = req.body;
        if (quantidade === undefined) {
            return res.status(400).json({ mensagem: "A quantidade de saída é obrigatória" });
        }

        if (typeof quantidade !== "number" || !Number.isInteger(quantidade) || quantidade <= 0) {
            return res.status(400).json({ mensagem: "A quantidade de saída deve ser um número inteiro maior que zero" });
        }

        const peca = await pecaService.subtrairEstoque(id, quantidade);
        return res.status(200).json(peca);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao registrar saída de estoque" });
    }
}

export async function utilizarPecaEmOS(req, res) {
    try {
        const { ordemServicoId, pecaId, quantidade } = req.body;

        if (ordemServicoId === undefined || pecaId === undefined || quantidade === undefined) {
            return res.status(400).json({
                mensagem: "Ordem de serviço, peça e quantidade são obrigatórios"
            });
        }

        const ordemServicoIdNumero = Number(ordemServicoId);
        const pecaIdNumero = Number(pecaId);

        if (!Number.isInteger(ordemServicoIdNumero) || ordemServicoIdNumero <= 0) {
            return res.status(400).json({ mensagem: "Ordem de serviço inválida" });
        }

        if (!Number.isInteger(pecaIdNumero) || pecaIdNumero <= 0) {
            return res.status(400).json({ mensagem: "Peça inválida" });
        }

        if (typeof quantidade !== "number" || !Number.isInteger(quantidade) || quantidade <= 0) {
            return res.status(400).json({
                mensagem: "A quantidade utilizada deve ser um número inteiro maior que zero"
            });
        }

        const resultado = await pecaService.aplicarPecaEmOS(ordemServicoIdNumero, pecaIdNumero, quantidade);
        return res.status(201).json(resultado);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao utilizar peça na ordem de serviço" });
    }
}
