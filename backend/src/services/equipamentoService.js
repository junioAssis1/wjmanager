import prisma from "../database.js";

/**
 * Cadastrar novo equipamento
 */
export async function cadastrarEquipamento(dados) {
    const { clienteId, tipo, marca, modelo, numeroSerie, descricao } = dados;

    const clienteExistente = await prisma.cliente.findUnique({
        where: { id: clienteId }
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.equipamento.create({
        data: {
            clienteId,
            tipo,
            marca,
            modelo,
            numeroSerie,
            descricao
        }
    });
}

/**
 * Listar equipamentos ativos
 */
export async function listarEquipamentosAtivos() {
    return await prisma.equipamento.findMany({
        where: { ativo: true }
    });
}

/**
 * Buscar equipamento ativo por ID
 */
export async function buscarEquipamentoAtivoPorId(id) {
    const equipamento = await prisma.equipamento.findUnique({
        where: { id }
    });

    if (!equipamento || !equipamento.ativo) {
        const erro = new Error("Equipamento não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return equipamento;
}

/**
 * Atualizar equipamento
 */
export async function atualizarEquipamento(id, dados) {
    const equipamentoExistente = await prisma.equipamento.findUnique({
        where: { id }
    });

    if (!equipamentoExistente) {
        const erro = new Error("Equipamento não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    const { clienteId, tipo, marca, modelo, numeroSerie, descricao } = dados;

    const clienteExistente = await prisma.cliente.findUnique({
        where: { id: clienteId }
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        const erro = new Error("Cliente não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.equipamento.update({
        where: { id },
        data: {
            clienteId,
            tipo,
            marca,
            modelo,
            numeroSerie,
            descricao
        }
    });
}

/**
 * Soft delete de equipamento
 */
export async function desativarEquipamento(id) {
    const equipamentoExistente = await prisma.equipamento.findUnique({
        where: { id }
    });

    if (!equipamentoExistente || !equipamentoExistente.ativo) {
        const erro = new Error("Equipamento não encontrado");
        erro.statusCode = 404;
        throw erro;
    }

    return await prisma.equipamento.update({
        where: { id },
        data: { ativo: false }
    });
}
