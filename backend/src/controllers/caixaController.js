import * as caixaService from "../services/caixaService.js";

const TIPOS_VALIDOS = ["ENTRADA", "SAIDA"];
const METODOS_VALIDOS = ["DINHEIRO", "PIX", "CARTAO", "OUTRO"];

export async function listarCaixa(req, res) {
    try {
        const resultado = await caixaService.listarMovimentacoes();
        return res.status(200).json(resultado);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao consultar movimentações do caixa" });
    }
}

export async function criarMovimentacao(req, res) {
    try {
        const { tipo, descricao, categoria, valor, metodo, data, observacao } = req.body;

        if (!TIPOS_VALIDOS.includes(tipo)) {
            return res.status(400).json({ mensagem: "Tipo inválido. Use ENTRADA ou SAIDA" });
        }

        if (typeof descricao !== "string" || !descricao.trim()) {
            return res.status(400).json({ mensagem: "A descrição é obrigatória" });
        }

        if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) {
            return res.status(400).json({ mensagem: "O valor deve ser um número maior que zero" });
        }

        if (!METODOS_VALIDOS.includes(metodo)) {
            return res.status(400).json({ mensagem: "Método inválido" });
        }

        if (data !== undefined && data !== null && data !== "") {
            const parsed = new Date(data);
            if (Number.isNaN(parsed.getTime())) {
                return res.status(400).json({ mensagem: "Data inválida" });
            }
        }

        const movimentacao = await caixaService.registrarMovimentacao({
            tipo,
            descricao,
            categoria: typeof categoria === "string" ? categoria : null,
            valor,
            metodo,
            data: data || null,
            observacao: typeof observacao === "string" ? observacao : null
        });

        return res.status(201).json(movimentacao);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao registrar movimentação no caixa" });
    }
}

export async function deletarMovimentacao(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensagem: "ID da movimentação inválido" });
        }

        await caixaService.excluirMovimentacao(id);
        return res.status(200).json({ mensagem: "Movimentação excluída com sucesso" });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ mensagem: error.message });
        }
        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao excluir movimentação do caixa" });
    }
}
